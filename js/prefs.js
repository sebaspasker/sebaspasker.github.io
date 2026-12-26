'use strict';

/* Runs in <head>, before the first paint: theme, language and reading mode. */
(() => {
  const langs = ['en', 'es', 'ca', 'fr', 'de', 'it', 'pt', 'nl'];
  const themes = ['dragon', 'noche', 'neon', 'papel', 'dia', 'arena'];

  const get = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const set = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Private mode: the choice lasts for this visit only. */
    }
  };

  const pick = (value, allowed) => (allowed.includes(value) ? value : null);
  const spoken = (navigator.languages || [navigator.language || 'en']).map((tag) => tag.slice(0, 2).toLowerCase());
  const PREFS = (window.PREFS = {
    langs,
    themes,
    words: {},
    get,
    set,
    lang: pick(get('pref-lang'), langs) || spoken.find((tag) => langs.includes(tag)) || 'en',
    theme: pick(get('pref-theme'), themes) || 'dragon',
    mode: pick(get('pref-mode'), ['tech', 'easy']) || 'tech'
  });

  /* Language files are plain scripts, so the page also works from disk. */
  const version = new URL(document.currentScript.src).search;
  PREFS.file = (lang) => `js/words/${lang}.js${version}`;
  PREFS.load = (lang, done) => {
    if (PREFS.words[lang]) return done();
    const script = document.createElement('script');
    script.src = PREFS.file(lang);
    script.onload = done;
    document.head.append(script);
  };

  const root = document.documentElement;
  root.classList.add('js');
  root.dataset.theme = PREFS.theme;
  root.lang = PREFS.lang;
  for (const lang of new Set(['en', PREFS.lang])) document.write(`<script src="${PREFS.file(lang)}"><\/script>`);
})();
