/* ============================================================================
   LANGUE ET DIRECTION (FR / AR — RTL)
   Le texte français est écrit en dur dans index.html. Chaque élément traduisible
   porte data-fr / data-ar (texte) ou data-fr-aria / data-ar-aria, data-fr-alt,
   data-fr-ph, data-fr-title (attributs). Ce module applique la langue active.
   Seule la langue est gardée dans localStorage (« nour-lang »). Aucune photo.
   ========================================================================== */

import { STR } from './data.js';

const KEY = 'nour-lang';

export function getLang() {
  return document.documentElement.lang === 'ar' ? 'ar' : 'fr';
}

export function setLang(lang) {
  const next = lang === 'ar' ? 'ar' : 'fr';
  try {
    localStorage.setItem(KEY, next);
  } catch (e) {
    /* stockage indisponible : la langue reste appliquée pour cette page */
  }
  applyLang(next);
}

const ATTRS = [
  ['aria', 'aria-label'],
  ['alt', 'alt'],
  ['ph', 'placeholder'],
  ['title', 'title'],
];

export function applyLang(forced) {
  const lang = forced || getLang();
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-fr]').forEach((el) => {
    const v = lang === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-fr');
    if (v != null) el.textContent = v;
  });

  ATTRS.forEach(([suffix, attr]) => {
    document.querySelectorAll(`[data-fr-${suffix}]`).forEach((el) => {
      const v = lang === 'ar' ? el.getAttribute(`data-ar-${suffix}`) : el.getAttribute(`data-fr-${suffix}`);
      if (v != null) el.setAttribute(attr, v);
    });
  });

  document.title = STR.meta.title[lang];
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', STR.meta.desc[lang]);

  document.querySelectorAll('button[data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });

  document.dispatchEvent(new CustomEvent('nour:lang', { detail: { lang } }));
}
