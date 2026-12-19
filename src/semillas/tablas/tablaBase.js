// src/semillas/tablas/tablaBase.js
// Utilidades D1 compartidas: UTC ISO-8601, JSON seguro, mapeador plano <-> DTO y UPSERT batch

const _sqlCache = new Map();
const _dbsListas = new WeakSet();
const _esquemaPromesas = new WeakMap();

const TIPO_SQL = {
  num: 'REAL NOT NULL DEFAULT 0',
  int: 'INTEGER NOT NULL DEFAULT 0',
  bool: 'INTEGER NOT NULL DEFAULT 0',
  json: "TEXT NOT NULL DEFAULT '[]'"
};

export const ahoraUtc = (d = new Date()) => d.toISOString().slice(0, 19) + 'Z';

export const toLines = (v) =>
  Array.isArray(v)
    ? v.map((s) => String(s ?? '').trim()).filter(Boolean).join('\n')
    : String(v ?? '').trim();

export const fromLines = (s = '') =>
  String(s ?? '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);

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
      : tipo === 'lines' ? toLines(raw)
      : tipo === 'json' ? JSON.stringify(raw ?? [])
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
      : tipo === 'lines' ? fromLines(raw)
      : tipo === 'json' ? safeJson(raw, [])
      : String(raw);
    escribirRuta(out, path, val);
  }
  return out;
}

export function upsertSql(tabla, columnas, pk = 'id', excluir = ['creado']) {
  const skip = new Set([pk, ...excluir]);
  const key = `${tabla}:${pk}:${columnas.join(',')}:${[...skip].join(',')}`;
  const hit = _sqlCache.get(key);
  if (hit) return hit;

  const colsSql = columnas.join(', ');
  const marksSql = columnas.map(() => '?').join(', ');
  const updatesSql = columnas.filter((c) => !skip.has(c)).map((c) => `${c} = excluded.${c}`).join(', ');
  const sql = `INSERT INTO ${tabla} (${colsSql}) VALUES (${marksSql}) ON CONFLICT(${pk}) DO UPDATE SET ${updatesSql}`;
  _sqlCache.set(key, sql);
  return sql;
}

export function upsertStmts(db, tabla, columnas, filas = [], pk = 'id', excluir = ['creado']) {
  if (!db || !Array.isArray(filas) || !filas.length) return [];
  const sql = upsertSql(tabla, columnas, pk, excluir);
  return filas.map((fila) => db.prepare(sql).bind(...columnas.map((c) => (fila[c] === undefined ? '' : fila[c]))));
}

export async function batchUpsert(db, tabla, columnas, filas = [], pk = 'id') {
  const stmts = upsertStmts(db, tabla, columnas, filas, pk);
  return stmts.length ? db.batch(stmts) : [];
}

/** Genera definiciones SQLite por columna reutilizando un MAP existente. */
export function defsDesdeMapa(mapa = [], overrides = {}) {
  const cols = {};
  for (const [col, , tipo = 'str'] of mapa) {
    cols[col] = overrides[col] || TIPO_SQL[tipo] || "TEXT NOT NULL DEFAULT ''";
  }
  return cols;
}

const tieneColumnaDdl = (ddl = '', col = '') =>
  new RegExp(`(?:\\(|,)\\s*["'\`]?${col}["'\`]?\\s+(?:TEXT|INTEGER|REAL|BLOB|NUMERIC)`, 'i').test(ddl);

/** Auto-crea tablas, columnas nuevas e índices en D1 desde ESQUEMA_D1 (fast-path RAM por isolate). */
export async function asegurarEsquemaD1(db, definiciones = []) {
  if (!db || !definiciones.length || _dbsListas.has(db)) return;
  if (_esquemaPromesas.has(db)) return _esquemaPromesas.get(db);

  const tarea = (async () => {
    const { results = [] } = await db
      .prepare("SELECT type, name, sql FROM sqlite_master WHERE type IN ('table', 'index')")
      .all();
    const tablas = new Map();
    const indices = new Set();
    for (const r of results) {
      if (r?.type === 'table') tablas.set(r.name, r.sql || '');
      else if (r?.type === 'index') indices.add(r.name);
    }

    const stmts = [];
    for (const def of definiciones) {
      const ddl = tablas.get(def.nombre) || '';
      if (!ddl) {
        const defs = Object.entries(def.columnas || {}).map(([c, t]) => `${c} ${t}`);
        if (def.fks?.length) defs.push(...def.fks);
        stmts.push(db.prepare(`CREATE TABLE IF NOT EXISTS ${def.nombre} (${defs.join(', ')})`));
      } else {
        for (const [col, tipoDef] of Object.entries(def.columnas || {})) {
          if (!tieneColumnaDdl(ddl, col)) {
            const safeDef = tipoDef.replace(/\bDEFAULT\s+CURRENT_TIMESTAMP\b/gi, "DEFAULT ''").replace(/\b(PRIMARY\s+KEY|UNIQUE)\b/gi, '').trim();
            stmts.push(db.prepare(`ALTER TABLE ${def.nombre} ADD COLUMN ${col} ${safeDef}`));
          }
        }
      }
      for (const idxSql of def.indices || []) {
        const idxName = idxSql.match(/INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?["'`]?([a-zA-Z0-9_]+)/i)?.[1];
        if (!idxName || !indices.has(idxName)) stmts.push(db.prepare(idxSql));
      }
    }
    if (stmts.length) await db.batch(stmts);
    _dbsListas.add(db);
  })().finally(() => {
    _esquemaPromesas.delete(db);
  });

  _esquemaPromesas.set(db, tarea);
  return tarea;
}

const TABLAS_METRICA = new Set(['blogs', 'noticias']);

export async function leerMetricaD1(db, tabla = '', id = 0) {
  const cleanId = Math.trunc(Number(id) || 0);
  if (!TABLAS_METRICA.has(tabla) || cleanId < 1) return { ok: false, status: 400, error: 'Parámetros inválidos.' };
  const row = await db.prepare(`SELECT id, likes, vistas FROM ${tabla} WHERE id = ? LIMIT 1`).bind(cleanId).first();
  return row ? { ok: true, id: Math.trunc(Number(row.id)), likes: Number(row.likes || 0), vistas: Number(row.vistas || 0) } : { ok: false, status: 404, error: 'No encontrado.' };
}

/** Incremento atómico de vistas (+1) y toggle de likes (+1 / -1, nunca < 0) en D1. */
export async function actualizarMetricaD1(db, { tabla = '', id = 0, tipo = 'vista', delta = 1 } = {}) {
  const cleanId = Math.trunc(Number(id) || 0);
  if (!TABLAS_METRICA.has(tabla) || cleanId < 1) return { ok: false, status: 400, error: 'Parámetros inválidos.' };
  const d = tipo === 'like' ? (Number(delta) < 0 ? -1 : 1) : 1;
  const sql = tipo === 'like'
    ? `UPDATE ${tabla} SET likes = MAX(0, likes + ?) WHERE id = ? RETURNING id, likes, vistas`
    : `UPDATE ${tabla} SET vistas = vistas + 1 WHERE id = ? RETURNING id, likes, vistas`;
  const stmt = tipo === 'like' ? db.prepare(sql).bind(d, cleanId) : db.prepare(sql).bind(cleanId);
  const row = await stmt.first();
  return row ? { ok: true, id: Math.trunc(Number(row.id)), likes: Number(row.likes || 0), vistas: Number(row.vistas || 0) } : { ok: false, status: 404, error: 'No encontrado.' };
}
