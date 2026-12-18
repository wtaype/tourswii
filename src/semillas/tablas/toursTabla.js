// src/semillas/tablas/toursTabla.js
// Capa canónica única para Tours (tours + toursIdiomas CASCADE + ajustesTours en negocio/tourswii)

import { TOURS_SEMILLA, PLATAFORMAS_RESERVA } from '../tours.js';
import {
  ahoraUtc,
  safeJson,
  toLines,
  objetoAFila,
  filaAObjeto,
  upsertStmts,
  defsDesdeMapa
} from './tablaBase.js';
import { TABLA_NEGOCIO, ID_NEGOCIO, AJUSTES_NEGOCIO_MAP, AJUSTES_NEGOCIO_COLS } from './negocioTabla.js';
import {
  TABLA_TOURSWII,
  AJUSTES_IDIOMA_MAP,
  AJUSTES_IDIOMA_COLS,
  normalizarAjustesTours,
  autoSembrarTourswii
} from './tourswiiTabla.js';

export const TABLA_TOURS = 'tours';
export const TABLA_TOURS_IDIOMAS = 'toursIdiomas';
export const LANGS_TOURS = ['es', 'en', 'pt', 'fr', 'de', 'nl', 'it', 'ja', 'zh', 'ko'];
export const SLUG_MIN_LEN = 5;

const ORDEN_LANG = Object.fromEntries(LANGS_TOURS.map((l, i) => [l, i + 1]));

export const TOUR_MAP = [
  ['orden', ['orden'], 'int'],
  ['activo', ['activo'], 'bool'],
  ['pin', ['pin'], 'bool'],
  ['slug', ['slug']],
  ['categoria', ['categoria']],
  ['precioUsd', ['precios', 'usd'], 'num'],
  ['precioPen', ['precios', 'pen'], 'num'],
  ['rating', ['rating'], 'num'],
  ['reservasQ', ['reservasQ'], 'int'],
  ['duracion', ['duracion']],
  ['horaSalida', ['horaSalida']],
  ['fecha', ['fecha']],
  ['imagen', ['imagen']],
  ['horarios', ['horarios'], 'lines'],
  ['plataformas', ['plataformas'], 'json'],
  ['galeria', ['galeria'], 'json']
];

export const TOUR_IDIOMA_MAP = [
  ['tag', ['tag']],
  ['badgeIzq', ['badgeIzq']],
  ['badgeDer', ['badgeDer']],
  ['titulo', ['titulo']],
  ['resumen', ['resumen']],
  ['tituloLargo', ['detalle', 'tituloLargo']],
  ['chipDuracion', ['detalle', 'chips', 'duracion']],
  ['chipModalidad', ['detalle', 'chips', 'modalidad']],
  ['chipTransporte', ['detalle', 'chips', 'transporte']],
  ['chipEdad', ['detalle', 'chips', 'edad']],
  ['seoTitulo', ['detalle', 'seo', 'titulo']],
  ['seoDescripcion', ['detalle', 'seo', 'descripcion']],
  ['seoKeywords', ['detalle', 'seo', 'keywords']],
  ['incluye', ['incluye'], 'lines'],
  ['sobreExperiencia', ['detalle', 'sobreExperiencia'], 'lines'],
  ['noIncluye', ['detalle', 'noIncluye'], 'lines'],
  ['itinerario', ['detalle', 'itinerario'], 'json'],
  ['faqs', ['detalle', 'faqs'], 'json']
];

export const TOURS_COLS = ['id', ...TOUR_MAP.map(([c]) => c), 'userId', 'creado', 'actualizado'];
export const TOURS_IDIOMAS_COLS = ['id', 'tourId', 'lang', 'orden', ...TOUR_IDIOMA_MAP.map(([c]) => c), 'creado', 'actualizado'];

export const DEF_TOURS = {
  nombre: TABLA_TOURS,
  columnas: {
    id: 'TEXT PRIMARY KEY',
    ...defsDesdeMapa(TOUR_MAP, {
      orden: 'INTEGER NOT NULL DEFAULT 1',
      activo: 'INTEGER NOT NULL DEFAULT 1',
      categoria: "TEXT NOT NULL DEFAULT 'grupal'",
      slug: 'TEXT NOT NULL',
      rating: 'REAL NOT NULL DEFAULT 4.9'
    }),
    userId: "TEXT NOT NULL DEFAULT ''",
    creado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
    actualizado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'
  },
  indices: [
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_tours_slug ON ${TABLA_TOURS}(slug)`,
    `CREATE INDEX IF NOT EXISTS idx_tours_orden ON ${TABLA_TOURS}(activo, pin DESC, orden ASC)`
  ]
};

export const DEF_TOURS_IDIOMAS = {
  nombre: TABLA_TOURS_IDIOMAS,
  columnas: {
    id: 'TEXT PRIMARY KEY',
    tourId: 'TEXT NOT NULL',
    lang: 'TEXT NOT NULL',
    orden: 'INTEGER NOT NULL DEFAULT 1',
    ...defsDesdeMapa(TOUR_IDIOMA_MAP),
    creado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
    actualizado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'
  },
  fks: [`FOREIGN KEY (tourId) REFERENCES ${TABLA_TOURS}(id) ON DELETE CASCADE`],
  indices: [
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_tours_idiomas_tour_lang ON ${TABLA_TOURS_IDIOMAS}(tourId, lang)`,
    `CREATE INDEX IF NOT EXISTS idx_tours_idiomas_tour ON ${TABLA_TOURS_IDIOMAS}(tourId, orden ASC)`
  ]
};

const txt = (a, b) => a ?? b ?? '';
const arrTxt = (a, b) => (Array.isArray(a) ? a : Array.isArray(b) ? b : []).map((x) => String(x || '').trim()).filter(Boolean);

export function normalizarFechaIntl(raw = '') {
  const clean = String(raw || '').trim().replace(/-/g, '/');
  if (/^\d{4}\/\d{2}\/\d{2}$/.test(clean)) return clean;
  const h = new Date();
  return `${h.getFullYear()}/${String(h.getMonth() + 1).padStart(2, '0')}/${String(h.getDate()).padStart(2, '0')}`;
}

export function slugifyTour(texto = '') {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export function resolverPlataformaMeta(id = 'otra') {
  const key = String(id || 'otra').toLowerCase().trim();
  return PLATAFORMAS_RESERVA.find((p) => p.id === key) || PLATAFORMAS_RESERVA[PLATAFORMAS_RESERVA.length - 1];
}

export function normalizarPlataformaTour(raw = {}) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const meta = resolverPlataformaMeta(d.id);
  return {
    id: meta.id,
    nombre: String(d.nombre || meta.nombre).trim() || meta.nombre,
    url: String(d.url || '').trim(),
    precioRef: Math.max(0, Number(d.precioRef || 0) || 0),
    iconoUrl: d.iconoUrl !== undefined ? String(d.iconoUrl || '').trim() : meta.img,
    activo: d.activo !== false
  };
}

export function normalizarIdiomaTour(over = {}, seed = {}) {
  const od = over?.detalle || {};
  const sd = seed?.detalle || {};
  const itinRaw = Array.isArray(od.itinerario) ? od.itinerario : (Array.isArray(sd.itinerario) ? sd.itinerario : []);
  const faqsRaw = Array.isArray(od.faqs) ? od.faqs : (Array.isArray(sd.faqs) ? sd.faqs : []);

  return {
    tag: txt(over?.tag, seed?.tag),
    badgeIzq: txt(over?.badgeIzq, seed?.badgeIzq),
    badgeDer: txt(over?.badgeDer, seed?.badgeDer),
    titulo: txt(over?.titulo, seed?.titulo),
    resumen: txt(over?.resumen, seed?.resumen),
    incluye: arrTxt(over?.incluye, seed?.incluye),
    detalle: {
      tituloLargo: txt(od.tituloLargo, sd.tituloLargo),
      sobreExperiencia: arrTxt(od.sobreExperiencia, sd.sobreExperiencia),
      chips: {
        duracion: txt(od.chips?.duracion, sd.chips?.duracion),
        modalidad: txt(od.chips?.modalidad, sd.chips?.modalidad),
        transporte: txt(od.chips?.transporte, sd.chips?.transporte),
        edad: txt(od.chips?.edad, sd.chips?.edad)
      },
      itinerario: itinRaw.map((p, i) => ({
        hora: txt(p?.hora, sd.itinerario?.[i]?.hora),
        fase: txt(p?.fase, sd.itinerario?.[i]?.fase),
        titulo: txt(p?.titulo, sd.itinerario?.[i]?.titulo),
        desc: txt(p?.desc, sd.itinerario?.[i]?.desc)
      })).filter((p) => p.titulo || p.hora || p.desc),
      noIncluye: arrTxt(od.noIncluye, sd.noIncluye),
      faqs: faqsRaw.map((f, i) => ({
        q: txt(f?.q, sd.faqs?.[i]?.q),
        a: txt(f?.a, sd.faqs?.[i]?.a)
      })).filter((f) => f.q || f.a),
      seo: {
        titulo: txt(od.seo?.titulo, sd.seo?.titulo),
        descripcion: txt(od.seo?.descripcion, sd.seo?.descripcion),
        keywords: txt(od.seo?.keywords, sd.seo?.keywords)
      }
    }
  };
}

export function normalizarTour(raw = {}) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const seedMatch = TOURS_SEMILLA.find((s) =>
    (d.id && s.id === d.id) || (d.docId && (s.docId === d.docId || s.id === d.docId)) || (d.slug && s.slug === d.slug)
  ) || {};

  const tituloBase = d.idiomas?.es?.titulo || seedMatch.idiomas?.es?.titulo || '';
  let slug = slugifyTour(d.slug || seedMatch.slug || tituloBase) || 'tour-huacachina';
  if (slug.length < SLUG_MIN_LEN) slug = `tour-${slug}`;
  const id = slugifyTour(d.id || seedMatch.id || d.docId || slug) || slug;

  const galSrc = Array.isArray(d.galeria) ? d.galeria : (Array.isArray(seedMatch.galeria) ? seedMatch.galeria : []);
  const galeria = galSrc
    .map((g) => (typeof g === 'string' ? { src: g.trim(), alt: '' } : { src: String(g?.src || '').trim(), alt: String(g?.alt || '').trim() }))
    .filter((g) => g.src);

  const platSrc = Array.isArray(d.plataformas) ? d.plataformas : (Array.isArray(seedMatch.plataformas) ? seedMatch.plataformas : []);
  const plataformas = platSrc.map(normalizarPlataformaTour).filter((p) => p.url);

  const idiomas = {};
  for (const lang of LANGS_TOURS) {
    idiomas[lang] = normalizarIdiomaTour(d.idiomas?.[lang], seedMatch.idiomas?.[lang]);
  }

  return {
    id,
    docId: id,
    slug,
    categoria: String(d.categoria || seedMatch.categoria || 'grupal'),
    activo: d.activo !== false,
    pin: Boolean(d.pin ?? d.destacado ?? seedMatch.pin ?? false),
    orden: Number(d.orden ?? seedMatch.orden ?? 1) || 1,
    imagen: String(d.imagen ?? seedMatch.imagen ?? ''),
    galeria,
    plataformas,
    precios: {
      usd: Number(d.precios?.usd ?? seedMatch.precios?.usd ?? 0) || 0,
      pen: Number(d.precios?.pen ?? seedMatch.precios?.pen ?? 0) || 0
    },
    rating: Number(d.rating ?? seedMatch.rating ?? 4.9) || 0,
    reservasQ: Number(d.reservasQ ?? seedMatch.reservasQ ?? 0) || 0,
    duracion: String(d.duracion ?? seedMatch.duracion ?? ''),
    horaSalida: String(d.horaSalida ?? seedMatch.horaSalida ?? ''),
    fecha: normalizarFechaIntl(d.fecha ?? seedMatch.fecha ?? ''),
    horarios: arrTxt(d.horarios, seedMatch.horarios),
    actualizado: String(d.actualizado || ''),
    idiomas
  };
}

export function ordenarTours(lista = []) {
  return [...lista].sort((a, b) => {
    if (Boolean(a.pin) !== Boolean(b.pin)) return a.pin ? -1 : 1;
    const diff = (Number(a.orden) || 99) - (Number(b.orden) || 99);
    return diff !== 0 ? diff : String(a.id || '').localeCompare(String(b.id || ''));
  });
}

export function tourAFilas(rawTour = {}, userId = '', ts = ahoraUtc()) {
  const n = normalizarTour(rawTour);
  const tourFila = objetoAFila(n, TOUR_MAP, { id: n.id, userId: String(userId || ''), creado: ts, actualizado: ts });
  const idiomaFilas = LANGS_TOURS.map((lang) =>
    objetoAFila(n.idiomas[lang] || {}, TOUR_IDIOMA_MAP, {
      id: `${n.id}__${lang}`,
      tourId: n.id,
      lang,
      orden: ORDEN_LANG[lang] || 99,
      creado: ts,
      actualizado: ts
    })
  );
  return { tour: n, tourFila, idiomaFilas };
}

export function toursStmtsRead(db, lang = '') {
  return [
    db.prepare(`SELECT * FROM ${TABLA_TOURS} ORDER BY pin DESC, orden ASC, id ASC`),
    lang
      ? db.prepare(`SELECT * FROM ${TABLA_TOURS_IDIOMAS} WHERE lang = ? ORDER BY tourId ASC`).bind(lang)
      : db.prepare(`SELECT * FROM ${TABLA_TOURS_IDIOMAS} ORDER BY tourId ASC, orden ASC`)
  ];
}

export function armarToursDesdeFilas(tourRows = [], langRows = []) {
  if (!tourRows.length) {
    return { tours: TOURS_SEMILLA.map((t) => normalizarTour(t)), enD1: false, actualizado: '', filas: 0 };
  }
  const porTour = new Map();
  for (const r of langRows) {
    if (!r?.tourId || !r?.lang) continue;
    let langsMap = porTour.get(r.tourId);
    if (!langsMap) porTour.set(r.tourId, (langsMap = {}));
    langsMap[r.lang] = filaAObjeto(r, TOUR_IDIOMA_MAP);
  }
  let actualizado = '';
  const tours = tourRows.map((row) => {
    if (row.actualizado && row.actualizado > actualizado) actualizado = row.actualizado;
    const raw = filaAObjeto(row, TOUR_MAP);
    raw.id = row.id;
    raw.docId = row.id;
    raw.actualizado = row.actualizado || '';
    raw.idiomas = porTour.get(row.id) || {};
    return normalizarTour(raw);
  });
  for (const r of langRows) {
    if (r?.actualizado && r.actualizado > actualizado) actualizado = r.actualizado;
  }
  return { tours: ordenarTours(tours), enD1: true, actualizado: actualizado || ahoraUtc(), filas: tourRows.length + langRows.length };
}

export async function leerToursD1(db, lang = '') {
  const [toursBatch, langsBatch] = await db.batch(toursStmtsRead(db, lang));
  return armarToursDesdeFilas(toursBatch?.results || [], langsBatch?.results || []);
}

async function batchChunks(db, stmts = [], size = 45) {
  for (let i = 0; i < stmts.length; i += size) await db.batch(stmts.slice(i, i + size));
}

export async function guardarTourD1(db, payload = {}, { userId = '' } = {}) {
  const ts = ahoraUtc();
  const { tour, tourFila, idiomaFilas } = tourAFilas(payload, userId, ts);

  const dup = await db.prepare(`SELECT id FROM ${TABLA_TOURS} WHERE slug = ? AND id != ? LIMIT 1`).bind(tour.slug, tour.id).first();
  if (dup) return { ok: false, status: 409, error: `El slug "${tour.slug}" ya pertenece al tour "${dup.id}".` };

  const stmts = [
    ...upsertStmts(db, TABLA_TOURS, TOURS_COLS, [tourFila]),
    ...upsertStmts(db, TABLA_TOURS_IDIOMAS, TOURS_IDIOMAS_COLS, idiomaFilas)
  ];
  await db.batch(stmts);
  tour.actualizado = ts;
  return { ok: true, tour, actualizado: ts, filas: stmts.length };
}

export async function eliminarTourD1(db, id = '') {
  const cleanId = String(id || '').trim();
  if (!cleanId) return { ok: false, status: 400, error: 'ID de tour requerido' };

  const delRow = await db.prepare(`DELETE FROM ${TABLA_TOURS} WHERE id = ? RETURNING imagen, galeria`).bind(cleanId).first();
  if (!delRow) return { ok: false, status: 404, error: 'Tour no encontrado' };

  await db.prepare(`DELETE FROM ${TABLA_TOURS_IDIOMAS} WHERE tourId = ?`).bind(cleanId).run();

  const candidatas = new Set();
  if (String(delRow.imagen || '').startsWith('/media/')) candidatas.add(delRow.imagen);
  for (const g of safeJson(delRow.galeria, [])) {
    if (typeof g?.src === 'string' && g.src.startsWith('/media/')) candidatas.add(g.src);
  }
  if (!candidatas.size) return { ok: true, id: cleanId, fotosR2: [] };

  const { results: otros = [] } = await db.prepare(`SELECT imagen, galeria FROM ${TABLA_TOURS}`).all();
  const enUso = new Set();
  for (const o of otros) {
    if (o?.imagen) enUso.add(o.imagen);
    for (const g of safeJson(o?.galeria, [])) if (g?.src) enUso.add(g.src);
  }
  return { ok: true, id: cleanId, fotosR2: [...candidatas].filter((u) => !enUso.has(u)) };
}

export async function guardarAjustesToursD1(db, payload = {}, { userId = '' } = {}) {
  const ts = ahoraUtc();
  const aj = normalizarAjustesTours(payload);
  const [negRow, langCount] = await Promise.all([
    db.prepare(`SELECT id FROM ${TABLA_NEGOCIO} WHERE id = ? LIMIT 1`).bind(ID_NEGOCIO).first(),
    db.prepare(`SELECT COUNT(*) AS q FROM ${TABLA_TOURSWII}`).first()
  ]);
  if (!negRow || Number(langCount?.q || 0) < LANGS_TOURS.length) {
    await autoSembrarTourswii(db, userId);
  }

  const negFila = objetoAFila(aj, AJUSTES_NEGOCIO_MAP, { actualizado: ts });
  const sqlNeg = `UPDATE ${TABLA_NEGOCIO} SET ${AJUSTES_NEGOCIO_COLS.map((c) => `${c} = ?`).join(', ')}, actualizado = ? WHERE id = ?`;
  const sqlLang = `UPDATE ${TABLA_TOURSWII} SET ${AJUSTES_IDIOMA_COLS.map((c) => `${c} = ?`).join(', ')}, actualizado = ? WHERE id = ?`;

  const stmts = [
    db.prepare(sqlNeg).bind(...AJUSTES_NEGOCIO_COLS.map((c) => negFila[c]), ts, ID_NEGOCIO),
    ...LANGS_TOURS.map((code) => {
      const lFila = objetoAFila(aj.idiomas[code] || {}, AJUSTES_IDIOMA_MAP);
      return db.prepare(sqlLang).bind(...AJUSTES_IDIOMA_COLS.map((c) => lFila[c]), ts, code);
    })
  ];
  await db.batch(stmts);
  return { ok: true, ajustesTours: aj, actualizado: ts, filas: stmts.length };
}

export async function autoSembrarTours(db, userId = '') {
  const ts = ahoraUtc();
  const stmts = [];
  for (const t of TOURS_SEMILLA) {
    const { tourFila, idiomaFilas } = tourAFilas(t, userId, ts);
    stmts.push(...upsertStmts(db, TABLA_TOURS, TOURS_COLS, [tourFila]));
    stmts.push(...upsertStmts(db, TABLA_TOURS_IDIOMAS, TOURS_IDIOMAS_COLS, idiomaFilas));
  }
  await batchChunks(db, stmts, 45);
  const ajRes = await guardarAjustesToursD1(db, {}, { userId });
  return { ok: true, filas: stmts.length, ajustesFilas: ajRes.filas, actualizado: ts };
}

export { toLines, normalizarAjustesTours };
