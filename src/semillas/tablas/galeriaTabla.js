// src/semillas/tablas/galeriaTabla.js
// Capa canónica D1 para Galería (40001–49999 INTEGER sin AUTOINCREMENT + url UNIQUE)

import galeriaSemilla from '../galeria.json' with { type: 'json' };
import {
  ahoraUtc,
  objetoAFila,
  filaAObjeto,
  upsertStmts,
  defsDesdeMapa
} from './tablaBase.js';

export const TABLA_GALERIA = 'galeria';
export const BASE_GALERIA_ID = 40001;

export const GALERIA_MAP = [
  ['key', ['key']],
  ['url', ['url']],
  ['nombre', ['nombre']],
  ['alt', ['alt']],
  ['origen', ['origen']],
  ['categoria', ['categoria']],
  ['pesoKb', ['pesoKb'], 'int'],
  ['dimensiones', ['dimensiones']],
  ['pin', ['pin'], 'bool'],
  ['fecha', ['fecha']]
];

export const GALERIA_COLS = ['id', ...GALERIA_MAP.map(([c]) => c), 'userId', 'creado', 'actualizado'];

export const DEF_GALERIA = {
  nombre: TABLA_GALERIA,
  columnas: {
    id: 'INTEGER PRIMARY KEY',
    ...defsDesdeMapa(GALERIA_MAP, {
      url: 'TEXT NOT NULL',
      origen: "TEXT NOT NULL DEFAULT 'repo'",
      categoria: "TEXT NOT NULL DEFAULT 'General'",
      pesoKb: 'INTEGER NOT NULL DEFAULT 60'
    }),
    userId: "TEXT NOT NULL DEFAULT ''",
    creado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
    actualizado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'
  },
  indices: [
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_galeria_url ON ${TABLA_GALERIA}(url)`,
    `CREATE INDEX IF NOT EXISTS idx_galeria_orden ON ${TABLA_GALERIA}(pin DESC, id DESC)`
  ]
};

export function normalizarImagenDto(raw = {}, fallbackId = BASE_GALERIA_ID) {
  const url = String(raw.url || '').trim();
  const key = String(raw.key || (url.startsWith('/media/') ? url.slice(7) : '')).trim();
  const origen = raw.origen === 'r2' || url.startsWith('/media/') || /^https?:\/\/.*r2/i.test(url) ? 'r2' : 'repo';
  const nombre = String(raw.nombre || key.split('/').pop() || url.split('/').pop() || 'imagen.webp').trim();
  const altBase = nombre.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();
  const rawNum = Math.trunc(Number(raw.id ?? 0));
  const id = Number.isInteger(rawNum) && rawNum >= BASE_GALERIA_ID ? rawNum : fallbackId;
  const fechaDef = new Date().toISOString().slice(0, 10).replace(/-/g, '/');

  return {
    id,
    key,
    url,
    nombre,
    alt: String(raw.alt || raw.titulo || altBase || 'Fotografía Huacachina').trim(),
    origen,
    categoria: String(raw.categoria || 'General').trim() || 'General',
    pesoKb: Math.max(1, Math.round(Number(raw.pesoKb || (raw.size ? raw.size / 1024 : 60)))),
    dimensiones: String(raw.dimensiones || 'WebP HD').trim(),
    pin: Boolean(raw.pin),
    fecha: String(raw.fecha || fechaDef).slice(0, 10).replace(/-/g, '/'),
    actualizado: String(raw.actualizado || '')
  };
}

export function galeriaSemillaLista() {
  return (Array.isArray(galeriaSemilla) ? galeriaSemilla : []).map((g, i) => normalizarImagenDto({ ...g, id: BASE_GALERIA_ID + i }, BASE_GALERIA_ID + i));
}

export async function leerGaleriaD1(db) {
  const { results: rows = [] } = await db.prepare(`SELECT * FROM ${TABLA_GALERIA} ORDER BY pin DESC, id DESC`).all();
  if (!rows.length) {
    return { imagenes: galeriaSemillaLista(), enD1: false, actualizado: '' };
  }
  let actualizado = '';
  const imagenes = rows.map((r) => {
    if (r.actualizado && r.actualizado > actualizado) actualizado = r.actualizado;
    const id = Math.trunc(Number(r.id));
    return normalizarImagenDto({ ...filaAObjeto(r, GALERIA_MAP), id, actualizado: r.actualizado || '' }, id);
  });
  return { imagenes, enD1: true, actualizado };
}

export async function guardarGaleriaLoteD1(db, lista = [], { userId = '' } = {}) {
  const arr = (Array.isArray(lista) ? lista : [lista]).filter((x) => x && x.url);
  if (!arr.length) return { ok: false, status: 400, error: 'Sin imágenes válidas para guardar.' };

  const [mxRow, existRows] = await db.batch([
    db.prepare(`SELECT MAX(id) AS mx FROM ${TABLA_GALERIA}`),
    db.prepare(`SELECT id, url FROM ${TABLA_GALERIA}`)
  ]);
  const porUrl = new Map((existRows?.results || []).map((r) => [r.url, Math.trunc(Number(r.id))]));
  let nextId = Math.max(BASE_GALERIA_ID - 1, Math.trunc(Number(mxRow?.results?.[0]?.mx || 0))) + 1;
  const ts = ahoraUtc();
  const guardadas = [];
  const filas = [];

  for (const raw of arr) {
    const url = String(raw.url || '').trim();
    const rawNum = Math.trunc(Number(raw.id || 0));
    const existing = porUrl.get(url);
    const id = existing || (Number.isInteger(rawNum) && rawNum >= BASE_GALERIA_ID ? rawNum : nextId++);
    if (id >= nextId) nextId = id + 1;
    porUrl.set(url, id);
    const dto = normalizarImagenDto({ ...raw, id, url }, id);
    dto.actualizado = ts;
    guardadas.push(dto);
    filas.push(objetoAFila(dto, GALERIA_MAP, { id: dto.id, userId: String(userId || ''), creado: ts, actualizado: ts }));
  }

  for (let i = 0; i < filas.length; i += 40) {
    await db.batch(upsertStmts(db, TABLA_GALERIA, GALERIA_COLS, filas.slice(i, i + 40)));
  }
  return { ok: true, imagen: guardadas[0], imagenes: guardadas, actualizado: ts, filas: filas.length };
}

export async function eliminarImagenD1(db, id) {
  const cleanId = Math.trunc(Number(id));
  if (!Number.isInteger(cleanId) || cleanId < BASE_GALERIA_ID) return { ok: false, status: 400, error: 'ID numérico de imagen requerido.' };
  const row = await db.prepare(`DELETE FROM ${TABLA_GALERIA} WHERE id = ? RETURNING id, key, origen`).bind(cleanId).first();
  if (!row) return { ok: false, status: 404, error: 'Imagen no encontrada.' };
  return { ok: true, id: cleanId, key: row.key || '', origen: row.origen || 'repo' };
}
