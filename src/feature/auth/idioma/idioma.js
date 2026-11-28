// src/feature/auth/idioma/idioma.js
// Traducciones bundleadas en build time — t() es síncrono, 0ms de costo
import es from './es.json';
import en from './en.json';
import pt from './pt.json';

const _detectarLang = () => {
  if (typeof window === 'undefined') return 'es';
  const path = window.location.pathname;
  if (path.startsWith('/pt')) return 'pt';
  if (path.startsWith('/en')) return 'en';
  return 'es';
};

const _lang = _detectarLang();
const _traducciones = { es, en, pt };

export const getLang = () => _lang;
export const t = () => _traducciones[_lang] || es;
