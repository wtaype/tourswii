// src/semillas/tablas/reviewsTabla.js
// Capa D1 directa + definición auto-migrable para reseñas con fotos WebP R2 (100% camelCase · Sin AUTOINCREMENT)

import { safeJson } from './tablaBase.js';

export const TABLA_REVIEWS = 'reviews';
export const BASE_REVIEW_ID = 50001;
export const ESTADOS_REV = new Set(['pendiente', 'aprobada', 'rechazada']);
export const MAX_FOTOS_REVIEW = 3;

export const DEF_REVIEWS = {
  nombre: TABLA_REVIEWS,
  columnas: {
    id: 'INTEGER PRIMARY KEY',
    tourSlug: 'TEXT NOT NULL',
    autorNombre: 'TEXT NOT NULL',
    autorPais: "TEXT NOT NULL DEFAULT ''",
    autorEmail: "TEXT NOT NULL DEFAULT ''",
    rating: 'INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5)',
    comentario: 'TEXT NOT NULL',
    fotos: "TEXT NOT NULL DEFAULT '[]'",
    respuestaGestor: "TEXT NOT NULL DEFAULT ''",
    respondido: "TEXT NOT NULL DEFAULT ''",
    verificada: 'INTEGER NOT NULL DEFAULT 0',
    estado: "TEXT NOT NULL DEFAULT 'aprobada'",
    ipHash: "TEXT NOT NULL DEFAULT ''",
    creado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
    actualizado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'
  },
  indices: [
    `CREATE INDEX IF NOT EXISTS idx_reviews_slug_estado ON ${TABLA_REVIEWS}(tourSlug, estado, creado DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_reviews_estado_fecha ON ${TABLA_REVIEWS}(estado, creado DESC)`
  ]
};

const parseFotos = (raw) => {
  const arr = safeJson(raw, []);
  return Array.isArray(arr) ? arr.filter((u) => typeof u === 'string' && u.startsWith('/media/')).slice(0, MAX_FOTOS_REVIEW) : [];
};

const normalizarFila = (r) => ({ ...r, fotos: parseFotos(r?.fotos) });

export const stmtResumenReviewsD1 = (db) =>
  db.prepare(`SELECT tourSlug, COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS promedio FROM ${TABLA_REVIEWS} WHERE estado = 'aprobada' GROUP BY tourSlug`);

export function mapearResumenReviews(rows = []) {
  const resumen = {};
  for (const r of rows) {
    if (r?.tourSlug) resumen[r.tourSlug] = { total: Number(r.total || 0), promedio: Number(r.promedio || 0) };
  }
  return resumen;
}

export async function leerResumenReviewsD1(db) {
  if (!db) return {};
  const { results = [] } = await stmtResumenReviewsD1(db).all();
  return mapearResumenReviews(results);
}

export const stmtTopReviewsPublicasD1 = (db, limite = 3) =>
  db.prepare(
    `SELECT id, tourSlug, autorNombre, autorPais, rating, comentario, fotos, respuestaGestor, verificada, creado
     FROM (
       SELECT id, tourSlug, autorNombre, autorPais, rating, comentario, fotos, respuestaGestor, verificada, creado,
              ROW_NUMBER() OVER (PARTITION BY tourSlug ORDER BY verificada DESC, id DESC) AS rn
       FROM ${TABLA_REVIEWS}
       WHERE estado = 'aprobada'
     )
     WHERE rn <= ?`
  ).bind(limite);

export function agruparReviewsPublicas(rows = []) {
  const mapa = {};
  for (const r of rows) {
    if (!r?.tourSlug) continue;
    (mapa[r.tourSlug] ||= []).push(normalizarFila(r));
  }
  return mapa;
}

export async function leerReviewsTourD1(db, slug) {
  if (!db || !slug) return { total: 0, promedio: 0, desglose: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }, reviews: [] };
  const [statsBatch, listBatch] = await db.batch([
    db.prepare(
      `SELECT COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS promedio,
              SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) AS s5,
              SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) AS s4,
              SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) AS s3,
              SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) AS s2,
              SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) AS s1
       FROM ${TABLA_REVIEWS} WHERE tourSlug = ? AND estado = 'aprobada'`
    ).bind(slug),
    db.prepare(
      `SELECT id, tourSlug, autorNombre, autorPais, rating, comentario, fotos,
              respuestaGestor, respondido, verificada, creado, actualizado,
              ROW_NUMBER() OVER (ORDER BY id ASC) AS revNum
       FROM ${TABLA_REVIEWS}
       WHERE tourSlug = ? AND estado = 'aprobada'
       ORDER BY verificada DESC, id DESC LIMIT 80`
    ).bind(slug)
  ]);
  const st = statsBatch?.results?.[0] || {};
  return {
    total: Number(st.total || 0),
    promedio: Number(st.promedio || 0),
    desglose: { 5: Number(st.s5 || 0), 4: Number(st.s4 || 0), 3: Number(st.s3 || 0), 2: Number(st.s2 || 0), 1: Number(st.s1 || 0) },
    reviews: (listBatch?.results || []).map(normalizarFila)
  };
}

export async function validarLimiteReviewD1(db, tourSlug, ipHash) {
  const hit = await db.prepare(
    `SELECT 1 AS ok FROM ${TABLA_REVIEWS} WHERE tourSlug = ? AND ipHash = ? AND creado >= datetime('now', '-10 minutes') LIMIT 1`
  ).bind(tourSlug, ipHash).first();
  return !hit;
}

export function clasificarReviewSmart(texto = '') {
  const s = String(texto || '');
  const urls = (s.match(/(?:https?:\/\/|www\.)\S+/gi) || []).length;
  if (urls >= 2) return 'pendiente';
  if (/(.)\1{7,}/.test(s)) return 'pendiente';
  if (/\b(viagra|casino|crypto|forex|telegram|t\.me\/)\b/i.test(s)) return 'pendiente';
  return 'aprobada';
}

export async function crearReviewD1(db, { tourSlug, autorNombre, autorPais, autorEmail, rating, comentario, fotos = [], ipHash, estado = 'aprobada' }) {
  const fotosJson = JSON.stringify(fotos.slice(0, MAX_FOTOS_REVIEW));
  const est = ESTADOS_REV.has(estado) ? estado : 'aprobada';
  const res = await db.prepare(
    `INSERT INTO ${TABLA_REVIEWS} (id, tourSlug, autorNombre, autorPais, autorEmail, rating, comentario, fotos, estado, ipHash)
     SELECT (SELECT COALESCE(MAX(id), ${BASE_REVIEW_ID - 1}) + 1 FROM ${TABLA_REVIEWS}), ?, ?, ?, ?, ?, ?, ?, ?, ?
     WHERE NOT EXISTS (
       SELECT 1 FROM ${TABLA_REVIEWS} WHERE tourSlug = ? AND ipHash = ? AND creado >= datetime('now', '-10 minutes')
     )`
  ).bind(tourSlug, autorNombre, autorPais, autorEmail, rating, comentario, fotosJson, est, ipHash, tourSlug, ipHash).run();
  return res?.meta?.changes ? { ok: true, id: res.meta.last_row_id || 0, estado: est } : { ok: false, repetida: true };
}

export async function listarReviewsGestorD1(db, estado = 'todas') {
  const hasEstado = ESTADOS_REV.has(estado);
  const stmtList = db.prepare(
    `SELECT id, tourSlug, autorNombre, autorPais, autorEmail, rating, comentario, fotos,
            respuestaGestor, respondido, verificada, estado, creado, actualizado
     FROM ${TABLA_REVIEWS} ${hasEstado ? 'WHERE estado = ?' : ''}
     ORDER BY CASE estado WHEN 'pendiente' THEN 0 WHEN 'aprobada' THEN 1 ELSE 2 END, id DESC LIMIT 200`
  );
  const stmtCnt = db.prepare(`SELECT estado, COUNT(*) AS q FROM ${TABLA_REVIEWS} GROUP BY estado`);
  const [listBatch, cntBatch] = await db.batch([hasEstado ? stmtList.bind(estado) : stmtList, stmtCnt]);
  const conteo = { pendiente: 0, aprobada: 0, rechazada: 0, todas: 0 };
  for (const r of cntBatch?.results || []) {
    if (r.estado in conteo) conteo[r.estado] = Number(r.q || 0);
    conteo.todas += Number(r.q || 0);
  }
  return { reviews: (listBatch?.results || []).map(normalizarFila), conteo };
}

export async function gestionarReviewD1(db, { id, accion, respuesta = '', verificada = false }) {
  if (accion === 'eliminar') {
    const row = await db.prepare(`DELETE FROM ${TABLA_REVIEWS} WHERE id = ? RETURNING tourSlug, fotos`).bind(id).first();
    return { ok: true, tourSlug: row?.tourSlug || '', fotosEliminadas: parseFotos(row?.fotos), body: {} };
  }
  if (accion === 'aprobar' || accion === 'declinar') {
    const next = accion === 'aprobar' ? 'aprobada' : 'rechazada';
    const row = await db.prepare(`UPDATE ${TABLA_REVIEWS} SET estado = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ? RETURNING tourSlug`).bind(next, id).first();
    return { ok: true, tourSlug: row?.tourSlug || '', fotosEliminadas: [], body: { estado: next } };
  }
  if (accion === 'verificar') {
    const val = verificada ? 1 : 0;
    const row = await db.prepare(`UPDATE ${TABLA_REVIEWS} SET verificada = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ? RETURNING tourSlug`).bind(val, id).first();
    return { ok: true, tourSlug: row?.tourSlug || '', fotosEliminadas: [], body: { verificada: val } };
  }
  if (accion === 'responder') {
    const resp = String(respuesta || '').trim().slice(0, 800);
    const fecha = resp ? new Date().toISOString() : '';
    const row = await db.prepare(`UPDATE ${TABLA_REVIEWS} SET respuestaGestor = ?, respondido = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ? RETURNING tourSlug`).bind(resp, fecha, id).first();
    return { ok: true, tourSlug: row?.tourSlug || '', fotosEliminadas: [], body: { respuestaGestor: resp, respondido: fecha } };
  }
  return { ok: false, error: 'Acción no válida', status: 400 };
}
