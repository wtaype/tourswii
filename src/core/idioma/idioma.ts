// src/core/idioma/idioma.ts
// 🌐 Motor Central i18n — tourswii-web (10 idiomas sin ternarios, escalable a N idiomas)

export interface IdiomaMeta {
  code: Idioma;
  label: string;
  nombre: string;
  ogLocale: string;
  banderaSvg: string;
}

export const IDIOMAS = {
  es: {
    code: 'es',
    label: 'ES',
    nombre: 'Español',
    ogLocale: 'es_PE',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#c60b1e" d="M0 0h640v480H0z"/><path fill="#ffc400" d="M0 120h640v240H0z"/></svg>'
  },
  en: {
    code: 'en',
    label: 'EN',
    nombre: 'English',
    ogLocale: 'en_US',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#bd3d44" d="M0 0h640v480H0z"/><path stroke="#fff" stroke-width="37" d="M0 55.4h640M0 129.2h640M0 203h640M0 277h640M0 350.8h640M0 424.6h640"/><path fill="#192f5d" d="M0 0h260v221.5H0z"/></svg>'
  },
  pt: {
    code: 'pt',
    label: 'PT',
    nombre: 'Português',
    ogLocale: 'pt_BR',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#009c3b" d="M0 0h640v480H0z"/><path fill="#ffdf00" d="m320 54 274 186-274 186L46 240z"/><circle fill="#002776" cx="320" cy="240" r="110"/></svg>'
  },
  fr: {
    code: 'fr',
    label: 'FR',
    nombre: 'Français',
    ogLocale: 'fr_FR',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#002395" d="M0 0h213.3v480H0z"/><path fill="#fff" d="M213.3 0h213.4v480H213.3z"/><path fill="#ed2939" d="M426.7 0H640v480H426.7z"/></svg>'
  },
  de: {
    code: 'de',
    label: 'DE',
    nombre: 'Deutsch',
    ogLocale: 'de_DE',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#000" d="M0 0h640v160H0z"/><path fill="#dd0000" d="M0 160h640v160H0z"/><path fill="#ffce00" d="M0 320h640v160H0z"/></svg>'
  },
  nl: {
    code: 'nl',
    label: 'NL',
    nombre: 'Nederlands',
    ogLocale: 'nl_NL',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#ae1c28" d="M0 0h640v160H0z"/><path fill="#fff" d="M0 160h640v160H0z"/><path fill="#21468b" d="M0 320h640v160H0z"/></svg>'
  },
  it: {
    code: 'it',
    label: 'IT',
    nombre: 'Italiano',
    ogLocale: 'it_IT',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#009246" d="M0 0h213.3v480H0z"/><path fill="#fff" d="M213.3 0h213.4v480H213.3z"/><path fill="#ce2b37" d="M426.7 0H640v480H426.7z"/></svg>'
  },
  ja: {
    code: 'ja',
    label: 'JA',
    nombre: '日本語',
    ogLocale: 'ja_JP',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#fff" d="M0 0h640v480H0z"/><circle fill="#bc002d" cx="320" cy="240" r="144"/></svg>'
  },
  zh: {
    code: 'zh',
    label: 'ZH',
    nombre: '中文',
    ogLocale: 'zh_CN',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#de2910" d="M0 0h640v480H0z"/><path fill="#ffde00" d="m140 60 18 54h57l-46 33 18 55-47-34-47 34 18-55-46-33h57z"/></svg>'
  },
  ko: {
    code: 'ko',
    label: 'KO',
    nombre: '한국어',
    ogLocale: 'ko_KR',
    banderaSvg: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#fff" d="M0 0h640v480H0z"/><path fill="#cd2e3a" d="M200 240a120 120 0 0 1 240 0 60 60 0 0 1-120 0 60 60 0 0 0-120 0z"/><path fill="#0047a0" d="M440 240a120 120 0 0 1-240 0 60 60 0 0 1 120 0 60 60 0 0 0 120 0z"/><g fill="#111"><g transform="translate(116 92) rotate(-34)"><rect x="-48" y="-34" width="96" height="18"/><rect x="-48" y="-8" width="96" height="18"/><rect x="-48" y="18" width="96" height="18"/></g><g transform="translate(524 92) rotate(34)"><rect x="-48" y="-34" width="42" height="18"/><rect x="6" y="-34" width="42" height="18"/><rect x="-48" y="-8" width="96" height="18"/><rect x="-48" y="18" width="42" height="18"/><rect x="6" y="18" width="42" height="18"/></g><g transform="translate(116 388) rotate(34)"><rect x="-48" y="-34" width="96" height="18"/><rect x="-48" y="-8" width="42" height="18"/><rect x="6" y="-8" width="42" height="18"/><rect x="-48" y="18" width="96" height="18"/></g><g transform="translate(524 388) rotate(-34)"><rect x="-48" y="-34" width="42" height="18"/><rect x="6" y="-34" width="42" height="18"/><rect x="-48" y="-8" width="42" height="18"/><rect x="6" y="-8" width="42" height="18"/><rect x="-48" y="18" width="42" height="18"/><rect x="6" y="18" width="42" height="18"/></g></g></svg>'
  }
} as const;

export type Idioma = keyof typeof IDIOMAS;
export const langPrincipal: Idioma = 'es';
export const LISTA_IDIOMAS = Object.values(IDIOMAS) as IdiomaMeta[];

const LANG_CODES = Object.keys(IDIOMAS).filter((k) => k !== langPrincipal);
const PREFIX_RE = LANG_CODES.length
  ? new RegExp(`^\\/(${LANG_CODES.join('|')})(?=\\/|$)`, 'i')
  : null;

export function getIdioma(pathname = '/'): Idioma {
  if (!PREFIX_RE) return langPrincipal;
  const match = String(pathname || '/').match(PREFIX_RE);
  const code = match?.[1]?.toLowerCase() as Idioma | undefined;
  return code && code in IDIOMAS ? code : langPrincipal;
}

export function limpiarPrefijoIdioma(pathname = '/'): string {
  const clean = String(pathname || '/').startsWith('/') ? String(pathname || '/') : `/${pathname}`;
  const stripped = PREFIX_RE ? clean.replace(PREFIX_RE, '') : clean;
  const normalized = stripped.replace(/\/+$/, '');
  return normalized || '/';
}

export function buildRuta(ruta = '/', lang: string = langPrincipal): string {
  const clean = limpiarPrefijoIdioma(ruta);
  const base = !lang || lang === langPrincipal || !(lang in IDIOMAS)
    ? clean
    : (clean === '/' ? `/${lang}` : `/${lang}${clean}`);
  return base === '/' ? '/' : `${base}/`;
}

export function resolverRutaIdioma(pathname = '/', targetLang: string = langPrincipal): string {
  return buildRuta(limpiarPrefijoIdioma(pathname), targetLang);
}

export function getNextIdioma(lang: string = langPrincipal): Idioma {
  const keys = Object.keys(IDIOMAS) as Idioma[];
  const idx = keys.indexOf(lang as Idioma);
  return keys[(idx + 1) % keys.length];
}

const coreLocales = import.meta.glob<Record<string, any>>('./*.json', {
  eager: true,
  import: 'default'
});

export function getCoreLang(lang: string = langPrincipal): Record<string, any> {
  const l = lang in IDIOMAS ? lang : langPrincipal;
  return coreLocales[`./${l}.json`] || coreLocales[`./${langPrincipal}.json`] || {};
}

export function getFeatureLang<T = Record<string, any>>(
  locales: Record<string, T>,
  lang: string = langPrincipal
): T {
  const l = lang in IDIOMAS ? lang : langPrincipal;
  const match = Object.keys(locales).find((k) => k.endsWith(`/${l}.json`));
  const fallback = Object.keys(locales).find((k) => k.endsWith(`/${langPrincipal}.json`));
  return (match ? locales[match] : fallback ? locales[fallback] : {}) as T;
}
