// src/semillas/tablas/tablaBase.js
// Utilidades D1 compartidas: JSON seguro, UTC ISO-8601, rutas anidadas y UPSERT batch sin SQL repetido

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
    if (!cur[path[i]] || typeof cur[path[i]] !== 'object') cur[path[i]] = {};
    cur = cur[path[i]];
  }
  cur[path[path.length - 1]] = value;
};

export function upsertSql(tabla, columnas, pk = 'id') {
  const key = `${tabla}:${pk}:${columnas.join(',')}`;
  const hit = _sqlCache.get(key);
  if (hit) return hit;

  const colsSql = columnas.join(', ');
  const marksSql = columnas.map(() => '?').join(', ');
  const updatesSql = columnas
    .filter((c) => c !== pk && c !== 'creado')
    .map((c) => `${c} = excluded.${c}`)
    .join(', ');

  const sql = `INSERT INTO ${tabla} (${colsSql}) VALUES (${marksSql}) ON CONFLICT(${pk}) DO UPDATE SET ${updatesSql}`;
  _sqlCache.set(key, sql);
  return sql;
}

export async function batchUpsert(db, tabla, columnas, filas = [], pk = 'id') {
  if (!db || !Array.isArray(filas) || !filas.length) return [];
  const sql = upsertSql(tabla, columnas, pk);
  const stmts = filas.map((fila) =>
    db.prepare(sql).bind(...columnas.map((col) => (fila[col] === undefined ? '' : fila[col])))
  );
  return db.batch(stmts);
}

export const esErrorSinTabla = (err) => /no such table/i.test(String(err?.message || err || ''));

export async function conTablaD1(db, ddlStmts = [], fn) {
  try {
    return await fn();
  } catch (err) {
    if (!esErrorSinTabla(err) || !Array.isArray(ddlStmts) || !ddlStmts.length) throw err;
    await db.batch(ddlStmts.map((sql) => db.prepare(sql)));
    return await fn();
  }
}
