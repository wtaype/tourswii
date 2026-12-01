// src/core/widev/flags.js
// 🏳️ wiflags v1.0 — Resolvedor agnóstico de banderas por país/ISO (SVG inline top + imgwii lazy fallback)

import { IDIOMAS } from '@idioma';

const BANDERAS_TOP = {
  es: IDIOMAS.es.banderaSvg,
  us: IDIOMAS.en.banderaSvg,
  br: IDIOMAS.pt.banderaSvg,
  fr: IDIOMAS.fr.banderaSvg,
  de: IDIOMAS.de.banderaSvg,
  nl: IDIOMAS.nl.banderaSvg,
  it: IDIOMAS.it.banderaSvg,
  jp: IDIOMAS.ja.banderaSvg,
  cn: IDIOMAS.zh.banderaSvg,
  kr: IDIOMAS.ko.banderaSvg,
  pe: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#d91023" d="M0 0h213.3v480H0zm426.7 0H640v480H426.7z"/><path fill="#fff" d="M213.3 0h213.4v480H213.3z"/></svg>',
  dk: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#c8102e" d="M0 0h640v480H0z"/><path fill="#fff" d="M205 0h68v480h-68zM0 206h640v68H0z"/></svg>',
  au: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#00008b" d="M0 0h640v480H0z"/><path fill="#fff" d="M0 0h280v210H0z" opacity=".2"/><circle fill="#fff" cx="480" cy="140" r="24"/><circle fill="#fff" cx="530" cy="230" r="20"/><circle fill="#fff" cx="460" cy="310" r="22"/><circle fill="#fff" cx="160" cy="340" r="36"/></svg>',
  gb: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#012169" d="M0 0h640v480H0z"/><path stroke="#fff" stroke-width="80" d="m0 0 640 480M640 0 0 480"/><path stroke="#c8102e" stroke-width="46" d="m0 0 640 480M640 0 0 480"/><path stroke="#fff" stroke-width="120" d="M320 0v480M0 240h640"/><path stroke="#c8102e" stroke-width="72" d="M320 0v480M0 240h640"/></svg>',
  cl: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#fff" d="M0 0h640v240H0z"/><path fill="#d52b1e" d="M0 240h640v240H0z"/><path fill="#0039a6" d="M0 0h240v240H0z"/><path fill="#fff" d="m120 55 18 55h58l-47 34 18 55-47-34-47 34 18-55-47-34h58z"/></svg>',
  ar: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#74acdf" d="M0 0h640v160H0zm0 320h640v160H0z"/><path fill="#fff" d="M0 160h640v160H0z"/><circle fill="#f6b40e" cx="320" cy="240" r="42"/></svg>',
  co: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#fcd116" d="M0 0h640v240H0z"/><path fill="#003893" d="M0 240h640v120H0z"/><path fill="#ce1126" d="M0 360h640v120H0z"/></svg>',
  mx: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#006847" d="M0 0h213.3v480H0z"/><path fill="#fff" d="M213.3 0h213.4v480H213.3z"/><path fill="#ce1126" d="M426.7 0H640v480H426.7z"/><circle fill="#8c6239" cx="320" cy="240" r="36"/></svg>',
  ca: '<svg width="18" height="13" viewBox="0 0 640 480" aria-hidden="true"><path fill="#f00" d="M0 0h160v480H0zm480 0h160v480H480z"/><path fill="#fff" d="M160 0h320v480H160z"/><path fill="#f00" d="m320 115 28 65 55-18-24 58 46 30-58 18 10 42-57-14-57 14 10-42-58-18 46-30-24-58 55 18z"/></svg>'
};

const ALIAS_ISO = {
  eeuu: 'us', usa: 'us', 'estados unidos': 'us', 'united states': 'us', 'u.s.a': 'us',
  peru: 'pe', dinamarca: 'dk', denmark: 'dk', danmark: 'dk', japon: 'jp', japan: 'jp',
  australia: 'au', francia: 'fr', france: 'fr', espana: 'es', spain: 'es',
  alemania: 'de', germany: 'de', deutschland: 'de', 'reino unido': 'gb', uk: 'gb', inglaterra: 'gb',
  england: 'gb', brasil: 'br', brazil: 'br', italia: 'it', italy: 'it',
  holanda: 'nl', 'paises bajos': 'nl', netherlands: 'nl', canada: 'ca',
  suiza: 'ch', switzerland: 'ch', suecia: 'se', sweden: 'se', noruega: 'no', norway: 'no',
  belgica: 'be', belgium: 'be', austria: 'at', irlanda: 'ie', ireland: 'ie',
  portugal: 'pt', polonia: 'pl', poland: 'pl', corea: 'kr', 'corea del sur': 'kr',
  'south korea': 'kr', china: 'cn', mexico: 'mx', chile: 'cl', argentina: 'ar',
  colombia: 'co', ecuador: 'ec', bolivia: 'bo', uruguay: 'uy', paraguay: 'py',
  'costa rica': 'cr', panama: 'pa', 'nueva zelanda': 'nz', 'new zealand': 'nz',
  india: 'in', tailandia: 'th', thailand: 'th', singapur: 'sg', singapore: 'sg',
  israel: 'il', turquia: 'tr', turkey: 'tr', grecia: 'gr', greece: 'gr',
  finlandia: 'fi', finland: 'fi', islandia: 'is', iceland: 'is', rusia: 'ru', russia: 'ru'
};

const norm = (s = '') => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const _isoMaps = {};

function mapaLocalizado(lang = 'es', listaIso = []) {
  const k = `${lang}:${listaIso.length}`;
  if (_isoMaps[k]) return _isoMaps[k];
  const out = {};
  try {
    const dn = new Intl.DisplayNames([lang, 'en', 'es'], { type: 'region' });
    listaIso.forEach((iso) => {
      const name = dn.of(iso.toUpperCase());
      if (name) out[norm(name)] = iso.toLowerCase();
    });
  } catch {}
  return (_isoMaps[k] = out);
}

/**
 * Resuelve bandera SVG inline o <img> lazy (imgwii) desde texto de país, ciudad o ISO-2.
 * @param {string} txt Texto libre ("EEUU", "Copenhagen", "미국", "PE")
 * @param {{ lang?: string, ciudades?: Record<string, string>, paises?: string[] }} [opts]
 * @returns {{ code: string, html: string }}
 */
export function wiflags(txt = '', opts = {}) {
  const n = norm(txt);
  if (!n) return { code: '', html: '' };
  let code = /^[a-z]{2}$/.test(n) ? n : (ALIAS_ISO[n] || '');

  if (!code && opts.ciudades) {
    for (const [city, iso] of Object.entries(opts.ciudades)) {
      if (n.includes(city)) { code = iso; break; }
    }
  }
  if (!code) {
    for (const [k, iso] of Object.entries(ALIAS_ISO)) {
      if (n.includes(k)) { code = iso; break; }
    }
  }
  if (!code && Array.isArray(opts.paises) && opts.paises.length) {
    const loc = mapaLocalizado(opts.lang || 'es', opts.paises);
    for (const [k, iso] of Object.entries(loc)) {
      if (n.includes(k)) { code = iso; break; }
    }
  }

  if (!code) return { code: '', html: '' };
  const html = BANDERAS_TOP[code]
    || `<img src="/img.svg" data-src="https://flagcdn.com/24x18/${code}.png" width="18" height="13" alt="" loading="lazy" onerror="this.remove()" />`;
  return { code, html };
}
