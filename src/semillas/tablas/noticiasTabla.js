// src/semillas/tablas/noticiasTabla.js
// Capa canónica D1 para Noticias / Temporadas (30001–39999 INTEGER · activo 0/1 + caducidad auto por fechaFin)

import {
  ahoraUtc,
  objetoAFila,
  filaAObjeto,
  upsertStmts,
  defsDesdeMapa
} from './tablaBase.js';

export const TABLA_NOTICIAS = 'noticias';
export const BASE_NOTICIA_ID = 30001;

export function estadoNoticiaCalc(n = {}, hoyIso = new Date().toISOString().slice(0, 10)) {
  if (!n?.activo) return 'borrador';
  const fin = String(n?.fechaFin || '').trim().replace(/\//g, '-').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(fin) && fin < hoyIso ? 'finalizado' : 'activo';
}

export const NOTICIA_MAP = [
  ['likes', ['likes'], 'int'],
  ['vistas', ['vistas'], 'int'],
  ['activo', ['activo'], 'bool'],
  ['lang', ['lang']],
  ['langId', ['langId']],
  ['badge', ['badge']],
  ['titulo', ['titulo']],
  ['descripcion', ['descripcion']],
  ['flyerImg', ['flyerImg']],
  ['fechaInicio', ['fechaInicio']],
  ['fechaFin', ['fechaFin']],
  ['wsMsg', ['wsMsg']],
  ['pin', ['pin'], 'bool']
];

export const NOTICIAS_COLS = ['id', ...NOTICIA_MAP.map(([c]) => c), 'userId', 'creado', 'actualizado'];

export const DEF_NOTICIAS = {
  nombre: TABLA_NOTICIAS,
  columnas: {
    id: 'INTEGER PRIMARY KEY',
    ...defsDesdeMapa(NOTICIA_MAP, {
      likes: 'INTEGER NOT NULL DEFAULT 0',
      vistas: 'INTEGER NOT NULL DEFAULT 0',
      activo: 'INTEGER NOT NULL DEFAULT 0',
      lang: "TEXT NOT NULL DEFAULT 'es'",
      langId: "TEXT NOT NULL DEFAULT ''"
    }),
    userId: "TEXT NOT NULL DEFAULT ''",
    creado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
    actualizado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'
  },
  indices: [
    `CREATE INDEX IF NOT EXISTS idx_noticias_lang_activo ON ${TABLA_NOTICIAS}(lang, activo, pin DESC, id DESC)`
  ]
};

export function normalizarNoticiaDto(raw = {}, fallbackId = BASE_NOTICIA_ID) {
  const rawNum = Math.trunc(Number(raw.id ?? raw.docId ?? 0));
  const id = Number.isInteger(rawNum) && rawNum >= BASE_NOTICIA_ID ? rawNum : fallbackId;
  return {
    id,
    docId: id,
    likes: Math.max(0, Math.trunc(Number(raw.likes || 0))),
    vistas: Math.max(0, Math.trunc(Number(raw.vistas || 0))),
    activo: Boolean(raw.activo),
    lang: String(raw.lang || 'es').trim().toLowerCase().slice(0, 5),
    langId: String(raw.langId || `nt${id}`).trim(),
    badge: String(raw.badge || 'Aviso').trim().slice(0, 40),
    titulo: String(raw.titulo || '').trim().slice(0, 140),
    descripcion: String(raw.descripcion || '').trim().slice(0, 420),
    flyerImg: String(raw.flyerImg || '/repowii/01_portada_bodyboarding.webp').trim(),
    fechaInicio: String(raw.fechaInicio || '').trim().replace(/-/g, '/').slice(0, 10),
    fechaFin: String(raw.fechaFin || '').trim().replace(/-/g, '/').slice(0, 10),
    wsMsg: String(raw.wsMsg || '').trim().slice(0, 300),
    pin: Boolean(raw.pin),
    actualizado: String(raw.actualizado || '')
  };
}

export async function leerNoticiasD1(db, { lang = '', soloActivas = false } = {}) {
  const conds = [];
  const binds = [];
  if (lang) { conds.push('lang = ?'); binds.push(lang); }
  if (soloActivas) conds.push('activo = 1');
  const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
  const stmt = db.prepare(`SELECT * FROM ${TABLA_NOTICIAS} ${where} ORDER BY pin DESC, id DESC`);
  const { results: rows = [] } = await (binds.length ? stmt.bind(...binds) : stmt).all();
  if (!rows.length) {
    const seed = NOTICIAS_SEED
      .filter((n) => !lang || n.lang === lang)
      .map((n) => normalizarNoticiaDto(n, n.id));
    return { noticias: seed, enD1: false, actualizado: '' };
  }
  let actualizado = '';
  const noticias = rows.map((r) => {
    if (r.actualizado && r.actualizado > actualizado) actualizado = r.actualizado;
    const id = Math.trunc(Number(r.id));
    return normalizarNoticiaDto({ ...filaAObjeto(r, NOTICIA_MAP), id, actualizado: r.actualizado || '' }, id);
  });
  return { noticias, enD1: rows.length > 0, actualizado };
}

export async function guardarNoticiaD1(db, payload = {}, { userId = '' } = {}) {
  const titulo = String(payload?.titulo || '').trim();
  if (titulo.length < 3) return { ok: false, status: 400, error: 'Ingresa un título de al menos 3 caracteres.' };

  const rawNum = Math.trunc(Number(payload?.id ?? payload?.docId ?? 0));
  let id = Number.isInteger(rawNum) && rawNum >= BASE_NOTICIA_ID ? rawNum : 0;
  if (!id) {
    const mx = await db.prepare(`SELECT MAX(id) AS mx FROM ${TABLA_NOTICIAS}`).first();
    id = Math.max(BASE_NOTICIA_ID - 1, Math.trunc(Number(mx?.mx || 0))) + 1;
  }
  const ts = ahoraUtc();
  const dto = normalizarNoticiaDto({ ...payload, id, titulo, actualizado: ts }, id);
  const fila = objetoAFila(dto, NOTICIA_MAP, { id: dto.id, userId: String(userId || ''), creado: ts, actualizado: ts });
  await db.batch(upsertStmts(db, TABLA_NOTICIAS, NOTICIAS_COLS, [fila], 'id', ['vistas', 'likes', 'creado']));
  return { ok: true, noticia: dto, actualizado: ts };
}

export const NOTICIAS_SEED = [
  {
    id: 30001,
    likes: 0,
    vistas: 0,
    activo: false,
    lang: 'es',
    langId: 'nt30001',
    badge: 'Promo Fin de Año',
    titulo: 'Bodyboard & Buggy Tour con -50% Directo hasta el 31 de Diciembre',
    descripcion: 'Reserva directo desde nuestra web a $20 USD (antes $40 USD): equipo completo, descenso en dunas gigantes, fotos HD, fogata nocturna y cócteles al atardecer.',
    flyerImg: '/repowii/01_portada_bodyboarding.webp,/repowii/02_bodyboarding_accion.webp,/repowii/04_grupo_fogata_atardecer.webp,/repowii/05_brindis_atardecer.webp',
    fechaInicio: '2026-12-01',
    fechaFin: '2026-12-31',
    wsMsg: 'Hola, quiero aprovechar la promo de fin de año (-50%) del Tour Bodyboard en Huacachina.',
    pin: true
  },
  {
    id: 30002,
    likes: 0,
    vistas: 0,
    activo: false,
    lang: 'es',
    langId: 'nt30002',
    badge: 'Base Oficial',
    titulo: 'Nueva Base Oficial en Hospedaje Hawka · Salida a Pasos de las Dunas',
    descripcion: 'Ahora te recibimos en Av. Ángela Perotti s/n, dentro de Hospedaje Hawka (al lado de Jaku Coffee). Check-in 2:50 PM (máx. 3:20 PM) y acceso caminando directo a las dunas.',
    flyerImg: '/repowii/Hawka.webp,/repowii/06_viajeras_con_sandboards.webp,/repowii/08_cascos_gafas_y_tablas.webp',
    fechaInicio: '2026-12-01',
    fechaFin: '',
    wsMsg: 'Hola, por favor envíame la ubicación GPS del punto de encuentro en Hospedaje Hawka.',
    pin: false
  }
];

export const parseImgsNoticia = (raw = '') =>
  String(raw || '')
    .split(/[\n,|]+/)
    .map((s) => s.trim())
    .filter(Boolean);

export const stmtNoticiasPublicasD1 = (db, lang = '') =>
  lang
    ? db.prepare(`SELECT * FROM ${TABLA_NOTICIAS} WHERE lang = ? AND activo = 1 ORDER BY pin DESC, id DESC`).bind(lang)
    : db.prepare(`SELECT * FROM ${TABLA_NOTICIAS} WHERE activo = 1 ORDER BY pin DESC, id DESC`);

export const mapearNoticiasPublicas = (rows = []) =>
  rows.map((r) => {
    const id = Math.trunc(Number(r.id));
    return normalizarNoticiaDto({ ...filaAObjeto(r, NOTICIA_MAP), id, actualizado: r.actualizado || '' }, id);
  });

export async function eliminarNoticiaD1(db, id) {
  const cleanId = Math.trunc(Number(id));
  if (!Number.isInteger(cleanId) || cleanId < BASE_NOTICIA_ID) return { ok: false, status: 400, error: 'ID numérico de noticia requerido.' };
  const row = await db.prepare(`DELETE FROM ${TABLA_NOTICIAS} WHERE id = ? RETURNING id`).bind(cleanId).first();
  return row ? { ok: true, id: cleanId } : { ok: false, status: 404, error: 'Noticia no encontrada.' };
}
