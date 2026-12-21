// Bagian tambahan reign9.site (T-63): tombol akun, Management + jobdesc, berita turnamen otomatis (News),
// total hadiah, prestasi di kartu roster, Content Creator Hub (TikTok dimuat saat diklik), galeri, jersey, sponsor.
// Jalan setelah app.js: tiap gambarData() selesai, bagian di sini ikut digambar ulang.
(() => {
  const semuaPemain = (d) => [...(d.pemain?.aktif || []), ...(d.pemain?.nonaktif || [])];
  const ganti = (s, v) => String(s ?? '').replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  const juaraTeks = (t) => R9.teks(t.peringkat);
  // turnamen yang ada hasilnya otomatis jadi berita
  const beritaTurnamen = (d) => (d.prestasi || []).filter((t) => t.juara > 0).map((t) => ({
    id: `t${t.id}`, tanggal: t.tanggal, gambar: t.gambar, turnamen: t,
    judul: ganti(R9.t('turnamen.judulBerita'), { peringkat: juaraTeks(t), nama: R9.teks(t.turnamen) }),
    ringkas: ganti(R9.t('turnamen.ringkas'), { tim: t.tim || 'Reign 9', peringkat: juaraTeks(t), nama: R9.teks(t.turnamen) }),
  }));
  const kartuBeritaTurnamen = (n) => `<a id="berita-${esc(n.id)}" class="berita berita--turnamen" href="news.html?id=${esc(n.id)}">
    ${n.gambar ? `<img src="${esc(urlMedia(n.gambar))}" alt="${esc(n.judul)}" loading="lazy" width="800" height="450">` : ''}
    <span class="berita__isi">
      <span class="berita__meta">
        <time datetime="${esc(n.tanggal)}">${esc(R9.tanggal(n.tanggal))}</time>
        ${htmlTagBerita('turnamen')}
      </span>
      <h3>${esc(n.judul)}</h3><p>${esc(n.ringkas)}</p><span class="berita__baca">${esc(R9.t('news.baca'))}</span></span></a>`;
  const inisialPemain = (nama) => {
    const bersih = String(nama || '').replace(/^r9[.\s_-]*/i, '').trim() || String(nama || '?').trim();
    return bersih.slice(0, 2).toUpperCase() || 'R9';
  };
  const daftarJuara = (d, ids) => {
    const peta = new Map(semuaPemain(d).map((p) => [p.id, p]));
    return ids.map((i) => peta.get(i)).filter(Boolean).map((p) => {
      const init = inisialPemain(p.nickname);
      return `<li class="juara-pemain">
        ${p.foto ? `<img src="${esc(urlMedia(p.foto))}" alt="${esc(p.nickname)}" loading="lazy" width="160" height="200" data-init="${esc(init)}">` : `<span class="juara-pemain__kosong" aria-hidden="true">${esc(init)}</span>`}
        <span>${esc(p.nickname)}</span></li>`;
    }).join('');
  };
  const pasangFallbackJuara = (wadah) => {
    if (!wadah) return;
    wadah.querySelectorAll('.juara-pemain img').forEach((img) => {
      img.addEventListener('error', () => {
        const sp = document.createElement('span');
        sp.className = 'juara-pemain__kosong';
        sp.setAttribute('aria-hidden', 'true');
        sp.textContent = img.dataset.init || 'R9';
        img.replaceWith(sp);
      }, { once: true });
    });
  };

  // alamat portal member
  const PORTAL = 'https://user.reign9.site/';
  function akunLink() {
    for (const a of $$('[data-akun-link]')) {
      const href = a.getAttribute('href'); if (!href) continue;
      const u = new URL(href.replace('https://user.reign9.site/', PORTAL), location.href); u.searchParams.set('l', R9.bahasa); a.href = u.href;
    }
  }
  // Management: nama & foto pengurus per divisi (jobdesc cuma di admin)
  const DIVISI_MIRIP = /^(media and publication|media & publication|hr & community|hr and community|secretariat|bizdev|business development|competitive( division)?|community leader)$/i;
  const DIVISI_WEB = [['Community Leader', 1], ['Competitive', 2], ['Media and Publication', 3], ['HR & Community', 4], ['Secretariat', 5], ['BizDev', 6]];
  const labelJumlahAnggota = (jml) => `${jml} ${esc(jml === 1 ? R9.t('roster.pemainTunggal') : R9.t('roster.pemain'))}`;
  let mgmtMemoHtml = '';
  function tampilkanDivisiTerlihat(wadah) {
    if (!wadah) return;
    for (const sec of $$('.mgmt__divisi', wadah)) {
      const r = sec.getBoundingClientRect();
      if (r.top < innerHeight) sec.classList.add('tampil');
    }
  }
  function management(d) {
    const w = $('[data-management]'); if (!w) return;
    const orang = (d.pemain?.aktif || []).filter((p) => apakahManagement(p) || /community leader/i.test(`${p.kelompok} ${p.role}`));
    const grup = new Map();
    for (const p of orang) {
      const k = /community leader/i.test(`${p.kelompok} ${p.role}`) ? 'Community Leader' : namaTimPemain(p, 'management');
      if (!grup.has(k)) grup.set(k, []); grup.get(k).push(p);
    }
    // 6 divisi resmi selalu tampil sesuai struktur (Community Leader paling atas); yang belum ada orangnya ditandai 'segera diumumkan'
    const urut = [...DIVISI_WEB.map(([k]) => k), ...[...grup.keys()].filter((k) => !DIVISI_WEB.some(([x]) => x === k))];
    w.closest('section').hidden = !urut.length;
    let n = 0;
    const html = urut.map((k, i) => {
      const no = DIVISI_WEB.find(([x]) => x === k)?.[1], nama = no ? R9.t(`mgmt.${no}.nama`) : (R9.t(`kelompok.${k}`) !== `kelompok.${k}` ? R9.t(`kelompok.${k}`) : k);
      const daftar = grup.get(k) || [];
      return `<section class="mgmt__divisi"><div class="mgmt__kepala"><span class="mgmt__no">${String(i + 1).padStart(2, '0')}</span><h3 class="mgmt__nama">${esc(nama)}</h3>
        <span class="mgmt__jumlah">${daftar.length ? labelJumlahAnggota(daftar.length) : esc(R9.t('mgmt.segera'))}</span></div>
        <ul class="mgmt__orang">${daftar.length ? '' : `<li class="orang orang--kosong" style="--i:${n++}"><div class="orang__bingkai"><div class="orang__ixar"><span data-ixar="diam" data-ixar-interaktif aria-hidden="true"></span></div></div><span class="orang__nama">${esc(R9.t('mgmt.segera'))}</span></li>`}${daftar.map((p) => `<li class="orang" style="--i:${n++}">
          <div class="orang__bingkai">${p.foto ? `<img src="${esc(urlMedia(p.foto))}" alt="${esc(p.nickname)}" loading="lazy" width="400" height="500">`
            : `<div class="orang__ixar"><span data-ixar="manajer" data-ixar-interaktif aria-hidden="true"></span></div>`}</div>
          <span class="orang__nama">${esc(p.nickname)}</span>${p.role && !DIVISI_MIRIP.test(p.role) ? `<span class="orang__peran">${esc(R9.t(`role.${p.role}`) !== `role.${p.role}` ? R9.t(`role.${p.role}`) : p.role)}</span>` : ''}</li>`).join('')}</ul></section>`;
    }).join('');
    if (html === mgmtMemoHtml) {
      tampilkanDivisiTerlihat(w);
      return;
    }
    mgmtMemoHtml = html;
    w.innerHTML = html;
    // foto gagal dimuat → IXAR (rasio tetap 4:5)
    $$('.orang__bingkai img', w).forEach((img) => img.addEventListener('error', () => { img.outerHTML = '<div class="orang__ixar"><span data-ixar="manajer" data-ixar-interaktif aria-hidden="true"></span></div>'; }, { once: true }));
    $$('[data-ixar]', w).forEach((el) => window.IXAR?.pasang(el));
    tampilkanDivisiTerlihat(w);
  }
  let newsFilter = 'semua';
  let newsFilterTerpasang = false;
  function news(d) {
    const w = $('[data-news]'); if (!w || $('[data-artikel-berita]')) return;
    const semua = [
      ...(d.news || []).map((n) => ({ ...n, biasa: true, kat: kategoriBerita(n) })),
      ...beritaTurnamen(d).map((n) => ({ ...n, kat: 'turnamen' })),
    ].sort((a, b) => (b.tanggal > a.tanggal ? 1 : b.tanggal < a.tanggal ? -1 : 0));

    const wadahSaring = $('[data-news-saring]');
    if (wadahSaring) {
      if (!newsFilterTerpasang) {
        newsFilterTerpasang = true;
        wadahSaring.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-news-pilih]');
          if (!btn) return;
          newsFilter = btn.dataset.newsPilih || 'semua';
          if (typeof newsTampil === 'number') newsTampil = 6;
          if (DATA) news(DATA);
        });
      }
      const hitung = new Map();
      for (const item of semua) hitung.set(item.kat, (hitung.get(item.kat) || 0) + 1);
      if (newsFilter !== 'semua' && !hitung.get(newsFilter)) newsFilter = 'semua';
      const tombolKat = [['semua', R9.t('news.filterSemua'), semua.length]];
      for (const k of URUTAN_KAT_NEWS) {
        const jml = hitung.get(k) || 0;
        if (jml > 0) tombolKat.push([k, R9.t(`news.tag.${k}`), jml]);
      }
      wadahSaring.hidden = tombolKat.length <= 2;
      wadahSaring.innerHTML = tombolKat.map(([k, lbl, jml]) =>
        `<button type="button" class="news-saring__btn${newsFilter === k ? ' aktif' : ''}" data-news-pilih="${esc(k)}" aria-pressed="${newsFilter === k ? 'true' : 'false'}">${esc(lbl)} <span class="news-saring__n">${jml}</span></button>`
      ).join('');
    }

    const terfilter = newsFilter === 'semua' ? semua : semua.filter((x) => x.kat === newsFilter);
    const n = typeof newsTampil === 'number' ? newsTampil : 6;
    w.innerHTML = terfilter.slice(0, n).map((x) => (x.biasa ? renderKartuBerita(x) : kartuBeritaTurnamen(x))).join('');
    const kosong = $('[data-news-kosong]'); if (kosong) kosong.hidden = terfilter.length > 0;
    const lebih = $('[data-news-lebih]'); if (lebih) lebih.hidden = terfilter.length <= n;
  }
  function artikelTurnamen(d) {
    const w = $('[data-artikel-berita]'), id = new URLSearchParams(location.search).get('id') || '';
    if (!w || !/^t\d+$/.test(id)) return;
    const n = beritaTurnamen(d).find((x) => x.id === id); if (!n) return;
    const t = n.turnamen;
    const ketTeks = String(R9.teks(t.keterangan) || '');
    if (typeof perbaruiSeoArtikel === 'function') {
      perbaruiSeoArtikel({
        id: n.id,
        judul: n.judul,
        deskripsi: n.ringkas || ketTeks.slice(0, 160),
        gambar: t.gambar,
        tanggal: t.tanggal,
        kat: 'turnamen',
        kataKunci: ['Reign 9', 'R9 HOK', 'Honor of Kings', t.tim, R9.teks(t.turnamen), juaraTeks(t)].filter(Boolean),
      });
    } else {
      document.title = `${n.judul} · Reign 9 International News`;
    }
    const topLencana = $('.nav-berita-atas .artikel-berita__lencana');
    if (topLencana) {
      topLencana.className = 'artikel-berita__lencana artikel-berita__lencana--turnamen';
      topLencana.innerHTML = `${TROFI_SVG} ${esc(R9.t('news.tag.turnamen'))}`;
    }
    w.innerHTML = `${t.gambar ? `<figure class="artikel-berita__figur"><img class="artikel-berita__gambar" src="${esc(urlMedia(t.gambar))}" alt="${esc(n.judul)}" width="1200" height="675"><figcaption>${esc(n.judul)} · ${esc(R9.t('news.kreditFoto'))}</figcaption></figure>` : `<div class="artikel-berita__visual"><svg viewBox="0 0 188.61 237.24" aria-hidden="true"><use href="#tegak"/></svg></div>`}
      <div class="artikel-berita__badan">
        ${typeof htmlJejakBerita === 'function' ? htmlJejakBerita('turnamen') : ''}
        <div class="artikel-berita__meta">${htmlTagBerita('turnamen', 'artikel-berita__lencana')}
          <time class="artikel-berita__tanggal" datetime="${esc(t.tanggal)}">${esc(R9.tanggal(t.tanggal))}</time></div>
        <h1 id="judul-halaman-berita" class="artikel-berita__judul">${esc(n.judul)}</h1>
        ${typeof htmlBylineBerita === 'function' ? htmlBylineBerita(t.tanggal, `${n.ringkas} ${ketTeks}`) : ''}
        ${n.ringkas ? `<p class="artikel-berita__ringkas">${esc(n.ringkas)}</p>` : ''}
        <dl class="turnamen-fakta">
          <div><dt>${esc(R9.t('turnamen.peringkat'))}</dt><dd>${esc(juaraTeks(t))}</dd></div>
          ${t.tim ? `<div><dt>${esc(R9.t('turnamen.tim'))}</dt><dd>${esc(t.tim)}</dd></div>` : ''}
          ${t.hadiah ? `<div><dt>${esc(R9.t('turnamen.hadiah'))}</dt><dd>${esc(R9.rupiah(t.hadiah))}</dd></div>` : ''}
        </dl>
        ${t.pemain?.length ? `<h2 class="turnamen-sub">${esc(R9.t('turnamen.pemain'))}</h2><ul class="juara-daftar">${daftarJuara(d, t.pemain)}</ul>` : ''}
        ${ketTeks ? `<div class="artikel-berita__isi">${ketTeks.split(/\n\s*\n/).map((p) => `<p>${esc(p.trim())}</p>`).join('')}</div>` : ''}
        ${typeof htmlTagBawahBerita === 'function' ? htmlTagBawahBerita(['Reign9', 'R9HOK', 'HonorOfKings', t.tim, R9.t('news.tag.turnamen')]) : ''}
        <div class="artikel-berita__aksi">
          <a class="tombol tombol--garis tombol--kecil" href="index.html#news">${esc(R9.t('news.kembali'))}</a>
          <button type="button" class="tombol tombol--utama tombol--kecil" data-salin-berita>${esc(R9.t('news.bagikan'))}</button>
        </div>
      </div>`;
    pasangFallbackJuara(w);
    if (typeof pasangAksiBagikanBerita === 'function') {
      pasangAksiBagikanBerita($('[data-salin-berita]', w), n);
    }
  }
  function beritaLainnyaTerpadu(d) {
    const lain = $('[data-news-lainnya]');
    if (!lain) return;
    const idParam = new URLSearchParams(location.search).get('id') || '';
    const newsSorted = (d.news || []).toSorted((a, b) => (b.tanggal > a.tanggal ? 1 : -1));
    const idAktif = idParam || String(newsSorted[0]?.id || '');
    const semuaLain = [
      ...(d.news || []).map((b) => ({ ...b, biasa: true })),
      ...beritaTurnamen(d),
    ].filter((x) => String(x.id) !== String(idAktif))
      .sort((a, b) => (b.tanggal > a.tanggal ? 1 : b.tanggal < a.tanggal ? -1 : 0))
      .slice(0, 6);
    lain.innerHTML = semuaLain.map((x) => (x.biasa ? renderKartuBerita(x) : kartuBeritaTurnamen(x))).join('');
    lain.closest('section').hidden = !semuaLain.length;
  }
  // bracket turnamen internal (diacak pengurus Competitive)
  function bracketWeb(d) {
    const w = $('[data-bracket]'); if (!w) return;
    const daftar = (d.kompetisi || []).filter((k) => k.bracket?.ronde?.length);
    w.hidden = !daftar.length;
    w.innerHTML = daftar.map((k) => {
      const nama = new Map(k.tim.map((t) => [t.id, t.nama])), logo = new Map(k.tim.map((t) => [t.id, urlMedia(t.logo)])), n = k.bracket.ronde.length;
      const gbrLogo = (id, kelas = '') => logo.get(id) ? `<img class="br-logo${kelas}" src="${esc(logo.get(id))}" alt="" loading="lazy">` : `<i class="br-logo br-logo--kosong${kelas}" aria-hidden="true">${esc(String(nama.get(id) || '?').trim().charAt(0).toUpperCase())}</i>`;
      const judulRonde = (r) => R9.t(r === n - 1 ? 'bracket.final' : r === n - 2 ? 'bracket.semi' : r === n - 3 ? 'bracket.perempat' : 'bracket.ronde').replace('{n}', r + 1);
      const slot = (l, sisi, r) => { const id = l[sisi], menang = l.menang != null && l.menang === id, kalah = l.menang != null && id != null && !menang;
        return `<div class="br-tim${menang ? ' br-tim--menang' : ''}${kalah ? ' br-tim--kalah' : ''}${id == null ? ' br-tim--kosong' : ''}">${id == null ? '' : gbrLogo(id)}<span>${id == null ? (r ? 'TBD' : 'BYE') : esc(nama.get(id) || '?')}</span>${menang ? '<b>✓</b>' : ''}</div>`; };
      const juara = k.bracket.ronde.at(-1)?.[0]?.menang;
      return `<article class="bracket-web"><header><h3 class="sub-judul">${esc(R9.teks(k.nama))}</h3><span>${k.format === 'solo' ? '1 vs 1 · ' : ''}${esc(R9.tanggal(k.tanggal))}${k.hadiah ? ' · ' + esc(R9.rupiah(k.hadiah)) : ''}</span></header>
        <div class="bracket" style="--ronde:${n}">${k.bracket.ronde.map((ronde, r) => `<div class="br-ronde"><h4>${esc(judulRonde(r))}</h4><div class="br-laga-daftar">${ronde.map((l) => `<div class="br-laga">${slot(l, 'a', r)}${slot(l, 'b', r)}</div>`).join('')}${r === n - 1 && k.bracket.juara3 ? `<div class="br-juara3"><h5>🥉 ${esc(R9.t('bracket.juara3') || 'Juara 3')}</h5><div class="br-laga">${slot(k.bracket.juara3, 'a', r)}${slot(k.bracket.juara3, 'b', r)}</div></div>` : ''}</div></div>`).join('')}
        ${juara != null ? `<div class="br-ronde br-juara"><h4>${esc(R9.t('bracket.juara'))}</h4><div class="br-laga-daftar"><div class="br-trofi">${gbrLogo(juara, ' br-logo--juara')}<span>${TROFI_SVG} ${esc(nama.get(juara) || '')}</span></div></div></div>` : ''}</div></article>`;
    }).join('');
  }
  function prestasiTotal() {
    const w = $('[data-prestasi-total]');
    if (w) w.hidden = true;
  }
  function rosterJuara(d) {
    const prestasi = new Map((d.prestasi || []).map((t) => [t.id, t]));
    for (const p of semuaPemain(d)) {
      const li = document.getElementById(`pemain-${p.id}`), info = li?.querySelector('.kartu-pemain__info');
      if (!info || info.querySelector('.kartu-pemain__juara') || !p.turnamen?.length) continue;
      const daftar = p.turnamen.map((i) => prestasi.get(i)).filter((t) => t && t.juara > 0);
      if (!daftar.length) continue;
      info.insertAdjacentHTML('beforeend', `<div class="kartu-pemain__juara"><span>${esc(R9.t('roster.juara'))}</span>${daftar.slice(0, 4).map((t) =>
        `<a href="news.html?id=t${t.id}">${TROFI_SVG} ${esc(juaraTeks(t))} · ${esc(R9.teks(t.turnamen))}</a>`).join('')}</div>`);
    }
  }
  // TikTok: pemutar resmi (sampul & isi asli, putar di tempat) dipasang pas kartu mendekati layar. YouTube: sampul dulu, pemutar saat diklik.
  const TT_PLAYER = (id) => `https://www.tiktok.com/player/v1/${id}?music_info=1&description=1&rel=0&native_context_menu=0&closed_caption=0`;
  const pasangTT = (wadah) => {
    if (wadah.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.src = TT_PLAYER(wadah.dataset.tt); f.title = wadah.getAttribute('aria-label') || 'TikTok';
    f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture; accelerometer; gyroscope'; f.allowFullscreen = true; f.className = 'creator-kartu__video creator-kartu__video--tiktok';
    f.onload = () => wadah.classList.add('creator-kartu__tt--siap');
    wadah.append(f);
  };
  const amatiTT = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { pasangTT(e.target); amatiTT.unobserve(e.target); } }), { rootMargin: '250px 0px' }) : null;
  const AWAL_CREATOR = 12;
  function creator(d, semua) {
    const w = $('[data-creator]'); if (!w) return;
    const v = d.creator || [], kunci = (semua ? 'S' : '') + R9.bahasa + v.map((c) => c.vid).join(',');
    if (w.dataset.kunci === kunci) return; // data live sama: jangan muat ulang video yang lagi ditonton
    w.dataset.kunci = kunci;
    const tampil = semua ? v : v.slice(0, AWAL_CREATOR);
    $('[data-creator-kosong]').hidden = v.length > 0;
    w.innerHTML = tampil.map((c) => { const tt = c.jenis !== 'youtube' && /^\d{8,25}$/.test(c.vid), label = esc(ganti(R9.t('creator.putar'), { ign: c.ign }));
      return `<div class="creator-kartu">${tt ? `<button type="button" class="creator-kartu__putar creator-kartu__putar--tt" data-video="tiktok:${esc(c.vid)}" aria-label="${label}"><span class="creator-kartu__label">TikTok</span><span class="creator-kartu__tt-ikon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="creator-kartu__tt-sub">${esc(c.ign)}</span></button>`
        : `<button type="button" class="creator-kartu__putar creator-kartu__putar--yt" data-video="youtube:${esc(c.vid)}" aria-label="${label}">
        ${/^[\w-]{11}$/.test(c.vid) ? `<img src="https://i.ytimg.com/vi/${c.vid}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">` : ''}
        <span class="creator-kartu__label">YouTube</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></button>`}
      <span class="creator-kartu__nama">${esc(c.ign)}</span>${tt ? `<a class="creator-kartu__buka" href="${esc(/^https:\/\/(www\.|m\.)?tiktok\.com\//.test(c.url || '') ? c.url : `https://www.tiktok.com/@reign9/video/${c.vid}`)}" target="_blank" rel="noopener">${esc(R9.t('creator.buka'))} ↗</a>` : ''}</div>`; }).join('')
      + (!semua && v.length > AWAL_CREATOR ? `<button type="button" class="tombol tombol--garis creator__lagi" data-creator-lagi>${esc(R9.t('creator.lagi'))}</button>` : '');
    const lagi = w.querySelector('[data-creator-lagi]'); if (lagi) lagi.onclick = () => creator(d, true);
  }
  // satu video jalan, yang lain berhenti (biar mulus & gak tabrakan suara)
  const hentikanLain = (kecuali) => { for (const f of document.querySelectorAll('.creator-kartu__video')) if (f.contentWindow !== kecuali) {
    if (f.src.includes('tiktok.com')) f.contentWindow?.postMessage({ 'x-tiktok-player': true, type: 'pause' }, '*');
    else f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*'); } };
  addEventListener('message', (e) => { if (e.origin === 'https://www.tiktok.com' && e.data?.type === 'onStateChange' && e.data.value === 1) hentikanLain(e.source); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-video]'); if (!b) return;
    const [jenis, id] = String(b.dataset.video || '').split(':'); if (!id || !/^[\w-]{8,25}$/.test(id)) return;
    const f = document.createElement('iframe');
    f.src = jenis === 'youtube' ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&enablejsapi=1` : TT_PLAYER(id);
    f.title = b.getAttribute('aria-label') || 'Video'; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture; accelerometer; gyroscope'; f.allowFullscreen = true;
    f.className = `creator-kartu__video creator-kartu__video--${jenis}`;
    hentikanLain(null); b.replaceWith(f);
  });
  function galeri(d) {
    const w = $('[data-galeri]'); if (!w) return;
    const g = d.galeri || [];
    w.closest('section').hidden = !g.length;
    w.innerHTML = g.map((x) => `<figure><img src="${esc(urlMedia(x.foto))}" alt="${esc(R9.teks(x.judul))}" loading="lazy" decoding="async">${R9.teks(x.judul) ? `<figcaption>${esc(R9.teks(x.judul))}</figcaption>` : ''}</figure>`).join('');
  }
  function jersey(d) {
    const w = $('[data-jersey]'); if (!w) return;
    const j = d.jersey; w.hidden = !j; if (!j) return;
    const img = $('[data-jersey-foto]'); img.hidden = !j.foto; if (j.foto) img.src = urlMedia(j.foto);
    $('[data-jersey-nama]').textContent = j.nama || '';
    $('[data-jersey-harga]').textContent = j.harga ? R9.rupiah(j.harga) : '';
    $('[data-jersey-catatan]').textContent = j.catatan || '';
    const a = $('[data-jersey-link]'); const link = tautanAman(j.link); a.hidden = !link; if (link) a.href = link;
  }
  // produk toko (diatur BizDev) → checkout di portal member
  function produkWeb(d) {
    const w = $('[data-produk-web]'); if (!w) return;
    const x = d.produk || []; w.hidden = !x.length; if (!x.length) return;
    w.innerHTML = `<div class="produk-web__grid">${x.map((p) => { const fotoProduk = (p.foto === 'gambar/banner/banner-5.jpg' && d.jersey?.foto) ? d.jersey.foto : p.foto; return `<a class="produk-web__kartu" href="${PORTAL}#toko" data-akun-link>
      <span class="produk-web__foto">${fotoProduk ? `<img src="${esc(urlMedia(fotoProduk))}" alt="${esc(R9.teks(p.nama))}" loading="lazy">` : ''}</span><b>${esc(R9.teks(p.nama))}</b>
      <span class="produk-web__harga">${esc(R9.rupiah(p.harga))}${p.harga_member ? ` <small>${esc(R9.t('toko.member').replace('{h}', R9.rupiah(p.harga_member)))}</small>` : ''}</span>
      ${p.habis ? `<span class="produk-web__habis">${esc(R9.t('toko.habis'))}</span>` : ''}</a>`; }).join('')}</div>
      <a class="tombol tombol--utama" href="${PORTAL}#toko" data-akun-link>${esc(R9.t('toko.beli'))}</a>`;
    akunLink();
  }
  function sponsor(d) {
    const s = (d.sponsor || []).filter((x) => (x.logo || x.nama) && (x.lingkup || 'semua') === 'semua');
    const top = $('[data-sponsor-top]');
    if (top) {
      const utama = s.filter((x) => ['title_sponsor', 'official_sponsor'].includes(x.tier || 'official_sponsor'));
      top.hidden = !utama.length;
      if (utama.length) {
        top.innerHTML = `<span class="sponsor-top__lbl">${esc(R9.t('sponsor.resmi') || 'Supported by')}</span>${utama.map((x) => {
          const isi = x.logo ? `<img src="${esc(urlMedia(x.logo))}" alt="${esc(x.nama)}" loading="lazy" height="28">` : `<span>${esc(x.nama)}</span>`;
          const link = tautanAman(x.link);
          return link ? `<a href="${esc(link)}" target="_blank" rel="noopener sponsored">${isi}</a>` : `<span class="sponsor-top__item">${isi}</span>`;
        }).join('')}`;
      }
    }
    const w = $('[data-sponsor]'), slots = $('[data-sponsor-slots]');
    const TIERS = [
      ['title_sponsor', 'TITLE SPONSOR', R9.t('sponsor.slot.title')],
      ['official_sponsor', 'OFFICIAL SPONSOR', R9.t('sponsor.slot.official')],
      ['media_partner', 'MEDIA PARTNER', R9.t('sponsor.slot.media')],
      ['community_partner', 'COMMUNITY PARTNER', R9.t('sponsor.slot.community')],
    ];
    if (w) {
      w.hidden = !s.length;
      $('[data-sponsor-baris]').innerHTML = TIERS.map(([key, label]) => {
        const grup = s.filter((x) => (x.tier || 'official_sponsor') === key);
        if (!grup.length) return '';
        return `<div class="sponsor-tier"><h4>${esc(label)}</h4><div class="sponsor-tier__list">${grup.map((x) => {
          const isi = x.logo ? `<img src="${esc(urlMedia(x.logo))}" alt="${esc(x.nama)}" loading="lazy" height="52">` : `<span>${esc(x.nama)}</span>`;
          const link = tautanAman(x.link);
          return (link ? `<a href="${esc(link)}" target="_blank" rel="noopener sponsored">${isi}</a>` : `<span class="sponsor-logo__item">${isi}</span>`)
            + (x.tagline ? `<small class="sponsor-tagline">${esc(x.tagline)}</small>` : '');
        }).join('')}</div></div>`;
      }).join('');
    }
    if (slots) {
      const kosong = TIERS.filter(([key]) => !s.some((x) => (x.tier || 'official_sponsor') === key));
      slots.hidden = !kosong.length;
      slots.innerHTML = kosong.map(([, label, desc]) => `<div class="sponsor-slot"><strong>${esc(label)}</strong><span>${esc(desc)}</span><a class="tombol tombol--kecil" href="#contact">${esc(R9.t('sponsor.cta') || 'Ajukan Kerja Sama')}</a></div>`).join('');
    }
  }
  // detail prestasi (dialog dari app.js): tampilkan foto & nickname pemain yang ikut
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-buka-prestasi]'); if (!b) return;
    setTimeout(() => {
      const dlg = $('[data-baca]');
      dlg?.querySelectorAll('.juara-daftar--dialog').forEach((x) => x.remove());
      const p = (DATA?.prestasi || []).find((x) => String(x.id) === b.dataset.bukaPrestasi), meta = $('[data-baca-meta]');
      if (!p || !meta) return;
      if (p.pemain?.length) {
        meta.insertAdjacentHTML('afterend', `<ul class="juara-daftar juara-daftar--dialog">${daftarJuara(DATA, p.pemain)}</ul>`);
        pasangFallbackJuara(dlg);
      }
    });
  });
  $('[data-baca]')?.addEventListener('close', () => $$('.juara-daftar--dialog').forEach((x) => x.remove()));

  // strip event berjalan di atas Schedule (quiz 80 token live, turnamen internal buka, atau pemenang terbaru)
  let liveTimer = null;
  function formatSisaMs(ms) {
    const tot = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(tot / 86400);
    const j = Math.floor((tot % 86400) / 3600);
    const m = Math.floor((tot % 3600) / 60);
    const d = tot % 60;
    const p = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}d ${p(j)}:${p(m)}:${p(d)}` : `${p(j)}:${p(m)}:${p(d)}`;
  }
  function liveStrip(d) {
    const w = $('[data-live-strip]'); if (!w) return;
    clearInterval(liveTimer);
    const ev = d.eventToken80;
    const allEvs = Array.isArray(ev?.events) && ev.events.length ? ev.events : (ev ? [ev] : []);
    const activeEvs = allEvs.filter((x) => {
      const ms = x?.eventAkhir ? new Date(x.eventAkhir).getTime() : 0;
      return Boolean(x?.eventAktif && (!ms || ms > Date.now()));
    });
    const evAktif = activeEvs.length > 0;
    const buka = (d.kompetisi || []).find((k) => k.status === 'buka');
    const pemenang = ev?.pemenangTerbaru || (d.pemenangQuiz || [])[0] || null;

    if (evAktif) {
      const ikonMap = { token: 'gambar/hok-token.png', epic: 'gambar/hok-epic.png', legend: 'gambar/hok-legend.png', flawless: 'gambar/hok-flawless.png' };
      w.hidden = false;
      w.innerHTML = activeEvs.map((item, idx) => {
        const tok = item.rewardToken || 80;
        const lbl = item.rewardLabel || `${tok} Token`;
        const ikonSrc = ikonMap[item.rewardJenis] || 'gambar/hok-token.png';
        const ms = item.eventAkhir ? new Date(item.eventAkhir).getTime() : 0;
        const judul = item.judul || (item.rewardJenis && item.rewardJenis !== 'token'
          ? `Academy Quiz · ${lbl} Honor of Kings`
          : ganti(R9.t('live.judul80'), { tok }));
        return `<div class="live-strip__isi"${idx > 0 ? ' style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,.12)"' : ''}>
        <div class="live-strip__kiri">
          <span class="live-strip__lencana"><i aria-hidden="true"></i> ${esc(R9.t('live.tagEvent'))}</span>
          <img src="${esc(ikonSrc)}" alt="" width="24" height="24" style="object-fit:contain;flex:none">
          <strong class="live-strip__judul">${esc(judul)}</strong>
        </div>
        <div class="live-strip__kanan">
          ${ms > Date.now() ? `<span class="live-strip__timer" role="timer" aria-live="off">${esc(R9.t('live.sisaWaktu'))} <b data-live-detik="${ms}">${esc(formatSisaMs(ms - Date.now()))}</b></span>` : ''}
          <a class="tombol tombol--utama tombol--kecil live-strip__cta" href="${PORTAL}#akademi/quiz" data-akun-link>${esc(R9.t('live.ctaQuiz'))}</a>
        </div>
      </div>`;
      }).join('');
      liveTimer = setInterval(() => {
        let anyLeft = false;
        w.querySelectorAll('[data-live-detik]').forEach((el) => {
          const sisa = Number(el.dataset.liveDetik) - Date.now();
          if (sisa > 0) { el.textContent = formatSisaMs(sisa); anyLeft = true; }
          else el.textContent = '00:00:00';
        });
        if (!anyLeft) clearInterval(liveTimer);
      }, 1000);
      return;
    }

    if (buka) {
      w.hidden = false;
      w.innerHTML = `<div class="live-strip__isi">
        <div class="live-strip__kiri">
          <span class="live-strip__lencana live-strip__lencana--turnamen"><i aria-hidden="true"></i> ${esc(R9.t('live.tagTurnamen'))}</span>
          <strong class="live-strip__judul">${esc(ganti(R9.t('live.judulTurnamen'), { nama: R9.teks(buka.nama), terisi: buka.terisi ?? 0, slot: buka.slot ?? 0 }))}</strong>
        </div>
        <div class="live-strip__kanan">
          <span class="live-strip__meta">${esc(R9.tanggal(buka.tanggal))}${buka.hadiah ? ` · ${esc(R9.rupiah(buka.hadiah))}` : ''}</span>
          <a class="tombol tombol--utama tombol--kecil live-strip__cta" href="${PORTAL}#turnamen/${idAman(buka.id) || buka.id}" data-akun-link>${esc(R9.t('live.ctaDaftar'))}</a>
        </div>
      </div>`;
      return;
    }

    const drop = d.liveDrop;
    if (drop && (drop.redeemAktif > 0 || drop.doorprize)) {
      w.hidden = false;
      const judulDrop = drop.doorprize ? `Spin Wheel Prize: ${drop.doorprize.judul}${drop.doorprize.hadiah ? ` (${drop.doorprize.hadiah})` : ''}` : `${drop.redeemAktif} Kode Redeem Aktif di Portal`;
      w.innerHTML = `<div class="live-strip__isi">
        <div class="live-strip__kiri">
          <span class="live-strip__lencana live-strip__lencana--drop">🎁 LIVE DROP</span>
          <strong class="live-strip__judul">${esc(judulDrop)}</strong>
        </div>
        <div class="live-strip__kanan">
          <a class="tombol tombol--utama tombol--kecil live-strip__cta" href="${PORTAL}#doorprize" data-akun-link>${esc(R9.t('live.ctaPortal') || 'Klaim di Portal')}</a>
        </div>
      </div>`;
      return;
    }

    if (pemenang) {
      w.hidden = false;
      w.innerHTML = `<div class="live-strip__isi">
        <div class="live-strip__kiri">
          <span class="live-strip__lencana live-strip__lencana--pemenang">${TROFI_SVG} ${esc(R9.t('live.tagPemenang'))}</span>
          <strong class="live-strip__judul">${esc(ganti(R9.t('live.judulPemenang'), { ign: pemenang.ign || 'Player', hadiah: pemenang.hadiah || '80 Token HoK', skor: pemenang.skor ?? 100 }))}</strong>
        </div>
        <div class="live-strip__kanan">
          <a class="tombol tombol--garis tombol--kecil live-strip__cta" href="${PORTAL}#akademi/quiz" data-akun-link>${esc(R9.t('live.ctaPortal'))}</a>
        </div>
      </div>`;
      return;
    }

    w.hidden = true;
    w.replaceChildren();
  }

  // turnamen internal dengan pendaftaran terbuka ikut tampil di kolom Upcoming & Live (#schedule)
  function kompetisiTerbuka(d) {
    const w = $('[data-event-akan]'); if (!w) return;
    $$('.event--kompetisi', w).forEach((el) => el.remove());
    const buka = (d.kompetisi || []).filter((k) => k.status === 'buka');
    if (buka.length) {
      const html = buka.map((k) => {
        const dt = k.tanggal ? new Date(`${String(k.tanggal).slice(0, 10)}T00:00:00`) : new Date();
        const tglAngka = Number.isNaN(dt.getTime()) ? '!' : dt.getDate();
        const tglBln = k.tanggal ? R9.tanggal(k.tanggal, { month: 'short', year: '2-digit' }) : R9.t('jadwal.segera');
        const fmt = k.format === 'solo' ? R9.t('jadwal.formatSolo') : R9.t('jadwal.formatTim');
        const slotTxt = ganti(R9.t('jadwal.slotTerisi'), { terisi: k.terisi ?? 0, slot: k.slot ?? 0 });
        const ket = R9.teks(k.keterangan);
        return `<li class="event event--kompetisi">
          <div class="event__tgl"><b>${esc(tglAngka)}</b><span>${esc(tglBln)}</span></div>
          <div>
            <p class="event__nama">${esc(R9.teks(k.nama))} <span class="event__skor event__skor--buka">${esc(R9.t('live.tagTurnamen'))}</span></p>
            <p class="event__meta">${esc([R9.t('jadwal.kompetisiBuka'), fmt, slotTxt].filter(Boolean).join(' · '))}</p>
            ${ket ? `<p>${esc(ket)}</p>` : ''}
            ${k.hadiah ? `<p class="event__meta">${esc(R9.t('jadwal.hadiah'))}: <strong>${esc(R9.rupiah(k.hadiah))}</strong></p>` : ''}
            <div class="event__aksi"><a href="${PORTAL}#turnamen/${idAman(k.id) || k.id}" data-akun-link>${esc(R9.t('live.ctaDaftar'))}</a></div>
          </div>
        </li>`;
      }).join('');
      w.insertAdjacentHTML('afterbegin', html);
    }
    const kosong = $('[data-event-kosong]');
    if (kosong) kosong.hidden = w.children.length > 0;
  }

  function gambarBaru() {
    const d = DATA || {};
    liveStrip(d); kompetisiTerbuka(d); akunLink(); management(d); news(d); artikelTurnamen(d); beritaLainnyaTerpadu(d); prestasiTotal(d); bracketWeb(d); rosterJuara(d); creator(d); galeri(d); jersey(d); produkWeb(d); sponsor(d);
  }
  // ---------- gerak: muncul saat di-scroll, garis judul memanjang, menu nandain bagian yang lagi dibaca ----------
  const GERAK = '.produk-web__kartu, .bracket-web, .kepala-bagian, .kartu-pemain, .berita, .daftar-prestasi > li, .daftar-event > li, .mgmt__divisi, .creator-kartu, .galeri__grid figure, .sponsor-slot, .jersey, .shop, .ethos__pilar li, .fakta > *, .podium, .kartu-champion, .wilayah, .roster__kategori, .roster__tim-daftar, .kontak__isi > *, .kenal__isi > *, .banner__isi > *, .pfp__isi > *, .artikel-berita__badan > *';
  const gerakBolehWeb = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = gerakBolehWeb && 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('tampil'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  function pasangGerak() {
    for (const el of $$(GERAK)) {
      if (el.dataset.gerak) {
        if (!el.classList.contains('tampil') && el.getBoundingClientRect().top < innerHeight) {
          el.classList.add('tampil');
          io?.unobserve(el);
        }
        continue;
      }
      el.dataset.gerak = '1';
      const saudara = [...el.parentElement.children].filter((x) => x.matches(GERAK));
      el.style.setProperty('--urut', String(Math.min(saudara.indexOf(el), 7)));
      const r = el.getBoundingClientRect();
      if (!io || r.top < innerHeight) { el.classList.add('tampil'); continue; } // yang terlihat atau di atas viewport langsung tampil
      io.observe(el);
    }
  }
  const tautanMenu = () => $$('.atas__bilah a, .atas__menu > a');
  const pengintai = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    for (const a of tautanMenu()) a.classList.toggle('aktif', a.getAttribute('href').endsWith('#' + e.target.id));
    const kini = $(`.atas__bilah a.aktif`); if (kini) kini.parentElement.scrollTo({ left: kini.offsetLeft - 40, behavior: gerakBolehWeb ? 'smooth' : 'auto' });
  }), { rootMargin: '-45% 0px -50% 0px' }) : null;
  if (pengintai) $$('main > section[id]').forEach((sec) => pengintai.observe(sec));
  const atas = $('.atas'); let tadiTurun = false;
  addEventListener('scroll', () => {
    const turun = scrollY > 24;
    if (turun !== tadiTurun) { atas?.classList.toggle('atas--turun', turun); tadiTurun = turun; }
    for (const divisi of $$('.mgmt__divisi:not(.tampil)')) {
      if (divisi.getBoundingClientRect().top < innerHeight) { divisi.classList.add('tampil'); io?.unobserve(divisi); }
    }
  }, { passive: true });

  const asli = gambarData;
  gambarData = function () { asli(); try { gambarBaru(); pasangGerak(); } catch (e) { console.error(e); } };
  document.addEventListener('r9:bahasa', () => { try { gambarBaru(); pasangGerak(); } catch (e) { console.error(e); } });
  gambarBaru(); pasangGerak();
  setInterval(() => {
    if (document.hidden || !DATA?.kompetisi?.some((k) => k.status === 'bracket')) return;
    fetch(`${API_LIVE}/api/publik`).then((r) => (r.ok ? r.json() : null)).then((live) => {
      if (live && DATA) { Object.assign(DATA, live); bracketWeb(DATA); liveStrip(DATA); }
    }).catch(() => {});
  }, 25000);
})();
