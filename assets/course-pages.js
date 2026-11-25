const LANGUAGE_STORAGE_KEY = 'bluewater-language';

function updateLanguageLinks(lang) {
  document.querySelectorAll('a[href]').forEach(anchor => {
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const url = new URL(href, window.location.href);
    if (!url.pathname.endsWith('.html')) return;
    url.searchParams.set('lang', lang);
    anchor.href = url.href;
  });
}

function toggleLanguage(lang, persist = true) {
  const selected = lang === 'en' ? 'en' : 'de';
  const english = selected === 'en';
  document.documentElement.lang = selected;
  document.querySelectorAll('.de').forEach(element => element.classList.toggle('hidden', english));
  document.querySelectorAll('.en').forEach(element => element.classList.toggle('hidden', !english));
  document.querySelectorAll('.language button').forEach((button, index) => button.setAttribute('aria-pressed', String(index === (english ? 1 : 0))));
  updateLanguageLinks(selected);
  if (persist) {
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, selected); } catch (_) { /* URL links still preserve the choice. */ }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const parameter = new URLSearchParams(window.location.search).get('lang');
  let stored = null;
  try { stored = localStorage.getItem(LANGUAGE_STORAGE_KEY); } catch (_) { /* Use URL or default language. */ }
  toggleLanguage(parameter === 'en' || parameter === 'de' ? parameter : stored || 'de', false);
});
