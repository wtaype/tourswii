// src/feature/tours/lib/listaPais.js
// 🌍 Catálogo turístico (90 países + ciudades principales) + filtro en memoria para reseñas
// Cargado en segundo plano (lazy) al interactuar con país o scrollear a reseñas

import { parseFechaD1 } from '@widev/fecha.js';

export const PAISES_90 = [
  'pe', 'us', 'dk', 'jp', 'au', 'fr', 'es', 'de', 'gb', 'it',
  'nl', 'br', 'ca', 'cl', 'ar', 'co', 'mx', 'ch', 'se', 'no',
  'be', 'at', 'ie', 'pt', 'pl', 'nz', 'kr', 'cn', 'ec', 'bo',
  'uy', 'py', 'cr', 'pa', 'gt', 'do', 'cu', 'sv', 'hn', 'ni',
  've', 'fi', 'is', 'cz', 'hu', 'ro', 'gr', 'tr', 'il', 'ae',
  'sa', 'qa', 'eg', 'ma', 'za', 'ke', 'ng', 'in', 'th', 'vn',
  'id', 'my', 'ph', 'sg', 'tw', 'hk', 'pk', 'bd', 'lk', 'np',
  'ru', 'ua', 'bg', 'hr', 'rs', 'sk', 'si', 'lt', 'lv', 'ee',
  'lu', 'mt', 'cy', 'al', 'ba', 'mk', 'ge', 'am', 'kz', 'uz'
];

export const CIUDADES_PRINCIPALES = [
  { label: 'Copenhagen', iso: 'dk' },
  { label: 'Aarhus', iso: 'dk' },
  { label: 'Tokyo', iso: 'jp' },
  { label: 'Osaka', iso: 'jp' },
  { label: 'Kyoto', iso: 'jp' },
  { label: 'Sydney', iso: 'au' },
  { label: 'Melbourne', iso: 'au' },
  { label: 'Brisbane', iso: 'au' },
  { label: 'Paris', iso: 'fr' },
  { label: 'Lyon', iso: 'fr' },
  { label: 'Nice', iso: 'fr' },
  { label: 'London', iso: 'gb' },
  { label: 'New York', iso: 'us' },
  { label: 'Miami', iso: 'us' },
  { label: 'Los Angeles', iso: 'us' },
  { label: 'Madrid', iso: 'es' },
  { label: 'Barcelona', iso: 'es' },
  { label: 'Berlin', iso: 'de' },
  { label: 'Amsterdam', iso: 'nl' },
  { label: 'Rome', iso: 'it' },
  { label: 'Seoul', iso: 'kr' },
  { label: 'Lima', iso: 'pe' },
  { label: 'Cusco', iso: 'pe' }
];

export const CIUDADES_ISO = Object.fromEntries(
  CIUDADES_PRINCIPALES.map((c) => [c.label.toLowerCase(), c.iso])
);

const _cache = {};

/** Devuelve 90 países traducidos automáticamente al idioma actual + ciudades clave. */
export function getSugerenciasPais(lang = 'es') {
  if (_cache[lang]) return _cache[lang];
  let dn = null;
  try { dn = new Intl.DisplayNames([lang, 'en', 'es'], { type: 'region' }); } catch {}

  const paises = PAISES_90.map((iso) => {
    try { return dn?.of(iso.toUpperCase()) || iso.toUpperCase(); } catch { return iso.toUpperCase(); }
  });
  const ciudades = CIUDADES_PRINCIPALES.map((c) => {
    let pais = c.iso.toUpperCase();
    try { pais = dn?.of(c.iso.toUpperCase()) || pais; } catch {}
    return `${c.label}, ${pais}`;
  });

  return (_cache[lang] = [...new Set([...paises, ...ciudades])]);
}

/** Filtra por búsqueda/rango de días/calificación/verificación y ordena reseñas en memoria. */
export function filtrarOrdenarReviews(
  items = [],
  { dias = 0, orden = 'recientes', estrella = 0, verificada = false, q = '' } = {}
) {
  const minMs = dias > 0 ? Date.now() - dias * 86400000 : 0;
  const query = String(q || '').trim().toLowerCase();
  const star = Number(estrella || 0);

  const filtradas = (items || []).filter((r) => {
    if (star > 0 && Number(r.rating) !== star) return false;
    if (verificada && Number(r.verificada) !== 1) return false;
    if (minMs > 0) {
      const ms = parseFechaD1(r.creado);
      if (!ms || ms < minMs) return false;
    }
    if (query) {
      const hay = `${r.autorNombre || ''} ${r.autorPais || ''} ${r.comentario || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  return [...filtradas].sort((a, b) => {
    if (orden === 'mejor') return (Number(b.rating) - Number(a.rating)) || (Number(b.id) - Number(a.id));
    if (orden === 'antiguas') return Number(a.id) - Number(b.id);
    return Number(b.id) - Number(a.id);
  });
}

const escAttr = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Renderiza tira compartida de miniaturas (/img.svg + data-src para imgwii.ver y wiGaleria). */
export function renderFotosReview(fotos = [], { wrapCls = 'tw-tp-rev-fotos', imgCls = 'tw-tp-rev-foto', alt = 'Foto', size = 72 } = {}) {
  const list = Array.isArray(fotos) ? fotos.filter((u) => typeof u === 'string' && u.startsWith('/media/')) : [];
  if (!list.length) return '';
  return `<div class="${wrapCls}">${list.map((src, i) =>
    `<img src="/img.svg" data-src="${escAttr(src)}" alt="${escAttr(`${alt} #${i + 1}`)}" class="${imgCls}" width="${size}" height="${size}" loading="lazy" decoding="async" />`
  ).join('')}</div>`;
}
