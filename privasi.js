// Ganti bahasa halaman privasi (ikut pilihan bahasa web / ?l=)
(() => {
  const JUDUL = {
    id: 'Kebijakan Privasi & Ketentuan · Reign 9 International',
    en: 'Privacy Policy & Terms · Reign 9 International',
    zh: '隐私政策与服务条款 · Reign 9 International',
  };
  const pasang = (l) => {
    const lang = ['id', 'en', 'zh'].includes(l) ? l : 'id';
    for (const s of document.querySelectorAll('main > section')) s.hidden = s.lang !== (lang === 'zh' ? 'zh-CN' : lang);
    for (const b of document.querySelectorAll('[data-l]')) b.setAttribute('aria-pressed', String(b.dataset.l === lang));
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = JUDUL[lang] || JUDUL.id;
    try { localStorage.setItem('bahasa', lang); } catch (e) {}
  };
  let awal = new URLSearchParams(location.search).get('l');
  try { awal ||= localStorage.getItem('bahasa'); } catch (e) {}
  awal ||= (navigator.language || '').startsWith('zh') ? 'zh' : (navigator.language || '').startsWith('id') ? 'id' : 'en';
  pasang(awal);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (b) pasang(b.dataset.l); });
})();
