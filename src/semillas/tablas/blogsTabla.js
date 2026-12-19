// src/semillas/tablas/blogsTabla.js
// Capa canónica D1 para Blogs (20001–29999 INTEGER sin AUTOINCREMENT) y blogsAjustes (fila 'principal')

import blogsSemilla from '../blogs.json' with { type: 'json' };
import {
  ahoraUtc,
  safeJson,
  objetoAFila,
  filaAObjeto,
  upsertStmts,
  defsDesdeMapa
} from './tablaBase.js';

export const TABLA_BLOGS = 'blogs';
export const TABLA_BLOGS_AJUSTES = 'blogsAjustes';
export const ID_BLOGS_AJUSTES = 'principal';
export const BASE_BLOG_ID = 20001;

export const BLOG_MAP = [
  ['likes', ['likes'], 'int'],
  ['vistas', ['vistas'], 'int'],
  ['estado', ['estado']],
  ['lang', ['lang']],
  ['langId', ['langId']],
  ['tourId', ['tourId'], 'int'],
  ['titulo', ['titulo']],
  ['slug', ['slug']],
  ['descripcion', ['descripcion']],
  ['keywords', ['keywords'], 'json'],
  ['md', ['md']],
  ['imagen', ['imagen']],
  ['imagenAlt', ['imagenAlt']],
  ['categoria', ['categoria']],
  ['tags', ['tags'], 'json'],
  ['autor', ['autor']],
  ['fecha', ['fecha']],
  ['pin', ['pin'], 'bool']
];

export const BLOG_AJUSTES_MAP = [
  ['autorDefecto', ['autorDefecto']],
  ['categoriaDefecto', ['categoriaDefecto']],
  ['ctaActivo', ['ctaActivo'], 'bool'],
  ['ctaUrl', ['ctaUrl']],
  ['ctaTitulo', ['cta', 'titulo']],
  ['ctaSubtitulo', ['cta', 'subtitulo']],
  ['ctaBtn', ['cta', 'btn']]
];

export const BLOGS_COLS = ['id', ...BLOG_MAP.map(([c]) => c), 'userId', 'creado', 'actualizado'];
export const BLOGS_AJUSTES_COLS = ['id', ...BLOG_AJUSTES_MAP.map(([c]) => c), 'creado', 'actualizado'];

export const DEF_BLOGS = {
  nombre: TABLA_BLOGS,
  columnas: {
    id: 'INTEGER PRIMARY KEY',
    ...defsDesdeMapa(BLOG_MAP, {
      likes: 'INTEGER NOT NULL DEFAULT 0',
      vistas: 'INTEGER NOT NULL DEFAULT 0',
      estado: "TEXT NOT NULL DEFAULT 'borrador'",
      lang: "TEXT NOT NULL DEFAULT 'es'",
      langId: "TEXT NOT NULL DEFAULT ''",
      tourId: 'INTEGER',
      slug: 'TEXT NOT NULL',
      imagenAlt: "TEXT NOT NULL DEFAULT ''"
    }),
    userId: "TEXT NOT NULL DEFAULT ''",
    creado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
    actualizado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'
  },
  indices: [
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_blogs_lang_slug ON ${TABLA_BLOGS}(lang, slug)`,
    `CREATE INDEX IF NOT EXISTS idx_blogs_orden ON ${TABLA_BLOGS}(estado, pin DESC, id DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_blogs_tour ON ${TABLA_BLOGS}(tourId) WHERE tourId IS NOT NULL`
  ]
};

export const DEF_BLOGS_AJUSTES = {
  nombre: TABLA_BLOGS_AJUSTES,
  columnas: {
    id: 'TEXT PRIMARY KEY',
    ...defsDesdeMapa(BLOG_AJUSTES_MAP, { ctaActivo: 'INTEGER NOT NULL DEFAULT 1' }),
    creado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
    actualizado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'
  }
};

export const AJUSTES_BLOG_DEF = {
  autorDefecto: 'Wilder Taype',
  categoriaDefecto: 'Técnica Pro',
  ctaActivo: true,
  ctaUrl: 'https://wa.me/51985496463',
  cta: {
    titulo: '¿Listo para vivir el Sunset en Huacachina?',
    subtitulo: 'Reserva directo sin comisiones: buggy 4x4, sandboard pro, fotos HD y fogata.',
    btn: 'Reservar por WhatsApp'
  }
};

const toArr = (v) =>
  Array.isArray(v) ? v.map((x) => String(x || '').trim()).filter(Boolean)
    : typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : [];

const slugLimpio = (raw = '') =>
  String(raw || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);

export function normalizarAjustesBlogDto(raw = {}) {
  const b = AJUSTES_BLOG_DEF;
  const cta = raw?.cta && typeof raw.cta === 'object' ? raw.cta : {};
  return {
    autorDefecto: String(raw.autorDefecto || b.autorDefecto).trim(),
    categoriaDefecto: String(raw.categoriaDefecto || b.categoriaDefecto).trim(),
    ctaActivo: raw.ctaActivo !== undefined ? Boolean(raw.ctaActivo) : b.ctaActivo,
    ctaUrl: String(raw.ctaUrl || b.ctaUrl).trim(),
    cta: {
      titulo: String(cta.titulo || b.cta.titulo).trim(),
      subtitulo: String(cta.subtitulo || b.cta.subtitulo).trim(),
      btn: String(cta.btn || b.cta.btn).trim()
    }
  };
}

const normalizarFechaIso = (raw = '') => {
  const s = String(raw || '').trim().replace(/\//g, '-').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : new Date().toISOString().slice(0, 10);
};

const normalizarTourId = (raw) => {
  const n = Math.trunc(Number(raw || 0));
  return Number.isInteger(n) && n >= 10001 && n <= 19999 ? n : null;
};

export function normalizarBlogDto(raw = {}, fallbackId = BASE_BLOG_ID) {
  const rawNum = Math.trunc(Number(raw.id ?? raw.postId ?? raw.docId ?? 0));
  const id = Number.isInteger(rawNum) && rawNum >= BASE_BLOG_ID ? rawNum : fallbackId;
  const titulo = String(raw.titulo || '').trim();
  const slug = slugLimpio(raw.slug || titulo || `post-${id}`) || `post-${id}`;
  return {
    id,
    docId: id,
    postId: id,
    lang: String(raw.lang || 'es').trim().toLowerCase().slice(0, 5),
    langId: String(raw.langId || `cl${id}`).trim(),
    tourId: normalizarTourId(raw.tourId),
    likes: Math.max(0, Math.trunc(Number(raw.likes || 0))),
    vistas: Math.max(0, Math.trunc(Number(raw.vistas || 0))),
    titulo,
    slug,
    descripcion: String(raw.descripcion || raw.resumen || '').trim(),
    keywords: toArr(raw.keywords),
    md: String(raw.md || raw.contenidoMD || '').trim(),
    imagen: String(raw.imagen || '/repowii/02_sandboard_en_accion.webp').trim(),
    imagenAlt: String(raw.imagenAlt || '').trim(),
    categoria: String(raw.categoria || 'Técnica Pro').trim(),
    tags: toArr(raw.tags),
    autor: String(raw.autor || AJUSTES_BLOG_DEF.autorDefecto).trim(),
    fecha: normalizarFechaIso(raw.fecha),
    estado: raw.estado === 'publicado' ? 'publicado' : 'borrador',
    pin: Boolean(raw.pin),
    actualizado: String(raw.actualizado || '')
  };
}

export function blogsSemillaLista() {
  const items = Object.values(blogsSemilla || {});
  return items.map((b, i) => normalizarBlogDto({ ...b, id: BASE_BLOG_ID + i, postId: BASE_BLOG_ID + i }, BASE_BLOG_ID + i));
}

export async function leerBlogsD1(db, lang = '') {
  const [listRes, ajRes] = await db.batch([
    lang
      ? db.prepare(`SELECT * FROM ${TABLA_BLOGS} WHERE lang = ? ORDER BY pin DESC, id DESC`).bind(lang)
      : db.prepare(`SELECT * FROM ${TABLA_BLOGS} ORDER BY pin DESC, id DESC`),
    db.prepare(`SELECT * FROM ${TABLA_BLOGS_AJUSTES} WHERE id = ? LIMIT 1`).bind(ID_BLOGS_AJUSTES)
  ]);

  const rows = listRes?.results || [];
  const ajRow = ajRes?.results?.[0] || null;
  const ajustes = ajRow ? normalizarAjustesBlogDto(filaAObjeto(ajRow, BLOG_AJUSTES_MAP)) : AJUSTES_BLOG_DEF;

  if (!rows.length) {
    return { blogs: blogsSemillaLista(), ajustes, enD1: false, enD1Ajustes: Boolean(ajRow), actualizado: '' };
  }

  let actualizado = ajRow?.actualizado || '';
  const blogs = rows.map((r) => {
    if (r.actualizado && r.actualizado > actualizado) actualizado = r.actualizado;
    const dto = filaAObjeto(r, BLOG_MAP);
    const id = Math.trunc(Number(r.id));
    return normalizarBlogDto({ ...dto, id, postId: id, actualizado: r.actualizado || '' }, id);
  });
  return { blogs, ajustes, enD1: true, enD1Ajustes: Boolean(ajRow), actualizado };
}

/** Lectura pública ligera de blogs publicados (SIN columna md) para /api/public/tourswii. */
export function stmtBlogsPublicosD1(db, lang = '') {
  const cols = 'id, likes, vistas, estado, lang, langId, tourId, titulo, slug, descripcion, imagen, imagenAlt, categoria, tags, autor, fecha, pin, actualizado, LENGTH(md) AS mdLen';
  return lang
    ? db.prepare(`SELECT ${cols} FROM ${TABLA_BLOGS} WHERE estado = 'publicado' AND lang = ? ORDER BY pin DESC, id DESC`).bind(lang)
    : db.prepare(`SELECT ${cols} FROM ${TABLA_BLOGS} WHERE estado = 'publicado' ORDER BY pin DESC, id DESC`);
}

export function mapearBlogsPublicos(rows = []) {
  return (rows || []).map((r) => {
    const id = Math.trunc(Number(r.id));
    const lecturaMin = Math.max(1, Math.ceil((Number(r.mdLen || 0) / 5.5) / 200));
    return {
      id,
      postId: id,
      likes: Math.max(0, Math.trunc(Number(r.likes || 0))),
      vistas: Math.max(0, Math.trunc(Number(r.vistas || 0))),
      estado: 'publicado',
      lang: String(r.lang || 'es'),
      langId: String(r.langId || `cl${id}`),
      tourId: r.tourId ? Math.trunc(Number(r.tourId)) : null,
      titulo: String(r.titulo || ''),
      slug: String(r.slug || ''),
      descripcion: String(r.descripcion || ''),
      imagen: String(r.imagen || '/repowii/02_sandboard_en_accion.webp'),
      imagenAlt: String(r.imagenAlt || ''),
      categoria: String(r.categoria || ''),
      tags: safeJson(r.tags, []),
      autor: String(r.autor || AJUSTES_BLOG_DEF.autorDefecto),
      fecha: normalizarFechaIso(r.fecha),
      pin: Boolean(Number(r.pin)),
      actualizado: String(r.actualizado || ''),
      lecturaMin
    };
  });
}

/** Lectura pública completa (incluye md) para SSG build (?all=1) o artículo puntual (?lang=&slug=). */
export async function leerBlogsPublicosCompletosD1(db, { lang = '', slug = '', all = false } = {}) {
  const [listRes, ajRes] = await db.batch([
    all
      ? db.prepare(`SELECT * FROM ${TABLA_BLOGS} WHERE estado = 'publicado' ORDER BY pin DESC, id DESC`)
      : slug
        ? db.prepare(`SELECT * FROM ${TABLA_BLOGS} WHERE estado = 'publicado' AND lang = ? AND slug = ? LIMIT 1`).bind(lang || 'es', slug)
        : db.prepare(`SELECT * FROM ${TABLA_BLOGS} WHERE estado = 'publicado' AND lang = ? ORDER BY pin DESC, id DESC`).bind(lang || 'es'),
    db.prepare(`SELECT * FROM ${TABLA_BLOGS_AJUSTES} WHERE id = ? LIMIT 1`).bind(ID_BLOGS_AJUSTES)
  ]);
  const rows = listRes?.results || [];
  const ajRow = ajRes?.results?.[0] || null;
  const ajustes = ajRow ? normalizarAjustesBlogDto(filaAObjeto(ajRow, BLOG_AJUSTES_MAP)) : AJUSTES_BLOG_DEF;
  const blogs = rows.map((r) => {
    const id = Math.trunc(Number(r.id));
    return normalizarBlogDto({ ...filaAObjeto(r, BLOG_MAP), id, postId: id, actualizado: r.actualizado || '' }, id);
  });
  const actualizado = rows.reduce((mx, r) => (r.actualizado && r.actualizado > mx ? r.actualizado : mx), ajRow?.actualizado || '');
  return { blogs, ajustes, actualizado };
}

export async function guardarBlogsLoteD1(db, lista = [], { userId = '' } = {}) {
  const arr = (Array.isArray(lista) ? lista : [lista]).filter((x) => x && typeof x === 'object');
  if (!arr.length) return { ok: false, status: 400, error: 'Sin artículos para guardar.' };

  const mx = await db.prepare(`SELECT MAX(id) AS mx FROM ${TABLA_BLOGS}`).first();
  let nextId = Math.max(BASE_BLOG_ID - 1, Math.trunc(Number(mx?.mx || 0))) + 1;
  const ts = ahoraUtc();
  const guardados = [];
  const filas = [];

  for (const raw of arr) {
    const rawNum = Math.trunc(Number(raw.id ?? raw.postId ?? raw.docId ?? 0));
    const id = Number.isInteger(rawNum) && rawNum >= BASE_BLOG_ID ? rawNum : nextId++;
    if (id >= nextId) nextId = id + 1;
    const dto = normalizarBlogDto({ ...raw, id, postId: id }, id);
    const dup = await db.prepare(`SELECT id FROM ${TABLA_BLOGS} WHERE lang = ? AND slug = ? AND id != ? LIMIT 1`).bind(dto.lang, dto.slug, dto.id).first();
    if (dup) return { ok: false, status: 409, error: `El slug "${dto.slug}" (${dto.lang.toUpperCase()}) ya pertenece al post #${dup.id}.` };
    dto.actualizado = ts;
    guardados.push(dto);
    const fila = objetoAFila(dto, BLOG_MAP, { id: dto.id, userId: String(userId || ''), creado: ts, actualizado: ts });
    fila.tourId = dto.tourId;
    filas.push(fila);
  }

  await db.batch(upsertStmts(db, TABLA_BLOGS, BLOGS_COLS, filas, 'id', ['vistas', 'likes', 'creado']));
  return { ok: true, blog: guardados[0], blogs: guardados, actualizado: ts, filas: filas.length };
}

export async function eliminarBlogD1(db, id) {
  const cleanId = Math.trunc(Number(id));
  if (!Number.isInteger(cleanId) || cleanId < BASE_BLOG_ID) return { ok: false, status: 400, error: 'ID numérico de artículo requerido.' };
  const row = await db.prepare(`DELETE FROM ${TABLA_BLOGS} WHERE id = ? RETURNING id`).bind(cleanId).first();
  return row ? { ok: true, id: cleanId } : { ok: false, status: 404, error: 'Artículo no encontrado.' };
}

export async function guardarAjustesBlogD1(db, payload = {}) {
  const ts = ahoraUtc();
  const dto = normalizarAjustesBlogDto(payload);
  const fila = objetoAFila(dto, BLOG_AJUSTES_MAP, { id: ID_BLOGS_AJUSTES, creado: ts, actualizado: ts });
  await db.batch(upsertStmts(db, TABLA_BLOGS_AJUSTES, BLOGS_AJUSTES_COLS, [fila]));
  return { ok: true, datos: dto, actualizado: ts };
}

export { safeJson };
