// src/semillas/tablas/tablaBase.js
// Utilidades D1 compartidas: UTC ISO-8601, JSON seguro, mapeador plano <-> DTO y UPSERT batch

const _sqlCache = new Map();

export const ahoraUtc = (d = new Date()) => d.toISOString().slice(0, 19) + 'Z';

export const safeJson = (raw, fallback) => {
  if (raw && typeof raw === 'object') return raw;
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const leerRuta = (obj, path) => {
  let cur = obj;
  for (let i = 0; i < path.length; i++) cur = cur?.[path[i]];
  return cur;
};

export const escribirRuta = (obj, path, value) => {
  let cur = obj;
  for (let i = 0; i < path.length - 1; i++) {
    if (!cur[path[i]] || typeof cur[path[i]] !== 'object') {
      cur[path[i]] = typeof path[i + 1] === 'number' ? [] : {};
    }
    cur = cur[path[i]];
  }
  cur[path[path.length - 1]] = value;
};

export function objetoAFila(obj = {}, mapa = [], extra = {}) {
  const fila = { ...extra };
  for (const [col, path, tipo] of mapa) {
    const raw = leerRuta(obj, path);
    fila[col] = tipo === 'num' ? (Number(raw ?? 0) || 0)
      : tipo === 'int' ? Math.trunc(Number(raw ?? 0) || 0)
      : tipo === 'bool' ? (raw ? 1 : 0)
      : String(raw ?? '');
  }
  return fila;
}

export function filaAObjeto(row = {}, mapa = [], base = {}) {
  const out = structuredClone ? structuredClone(base) : { ...base };
  for (const [col, path, tipo] of mapa) {
    const raw = row[col];
    if (raw === undefined || raw === null) continue;
    const val = tipo === 'bool' ? Boolean(Number(raw))
      : tipo === 'num' || tipo === 'int' ? (Number(raw) || 0)
      : String(raw);
    escribirRuta(out, path, val);
  }
  return out;
}

export function upsertSql(tabla, columnas, pk = 'id') {
  const key = `${tabla}:${pk}:${columnas.join(',')}`;
  const hit = _sqlCache.get(key);
  if (hit) return hit;

  const colsSql = columnas.join(', ');
  const marksSql = columnas.map(() => '?').join(', ');
  const updatesSql = columnas.filter((c) => c !== pk && c !== 'creado').map((c) => `${c} = excluded.${c}`).join(', ');
  const sql = `INSERT INTO ${tabla} (${colsSql}) VALUES (${marksSql}) ON CONFLICT(${pk}) DO UPDATE SET ${updatesSql}`;
  _sqlCache.set(key, sql);
  return sql;
}

export function upsertStmts(db, tabla, columnas, filas = [], pk = 'id') {
  if (!db || !Array.isArray(filas) || !filas.length) return [];
  const sql = upsertSql(tabla, columnas, pk);
  return filas.map((fila) => db.prepare(sql).bind(...columnas.map((c) => (fila[c] === undefined ? '' : fila[c]))));
}

export async function batchUpsert(db, tabla, columnas, filas = [], pk = 'id') {
  const stmts = upsertStmts(db, tabla, columnas, filas, pk);
  return stmts.length ? db.batch(stmts) : [];
}
