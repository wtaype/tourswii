// src/core/servicios/metricas.js
// Métricas ligeras en D1 (`blogs` / `noticias`): caché localStorage 0 ms + sync en segundo plano + toggle like (+1 / -1)

const LIKES_KEY = 'tw_likes_map';
const METRICA_PREF = 'tw_metrica_';
const ENDPOINT = '/api/metrica';

const leerJson = (key, fb) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fb; } catch { return fb; }
};
const guardarJson = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};

const mkKey = (tabla, id) => `${tabla}:${Math.trunc(Number(id) || 0)}`;

export function leerMetricaLocal(tabla, id) {
  const numId = Math.trunc(Number(id) || 0);
  const likesMap = leerJson(LIKES_KEY, {});
  const met = leerJson(`${METRICA_PREF}${tabla}_${numId}`, null);
  return {
    liked: Boolean(likesMap[mkKey(tabla, numId)]),
    likes: met ? Math.max(0, Number(met.likes || 0)) : null,
    vistas: met ? Math.max(0, Number(met.vistas || 0)) : null
  };
}

function guardarMetricaLocal(tabla, id, data = {}) {
  const numId = Math.trunc(Number(id) || 0);
  const prev = leerMetricaLocal(tabla, numId);
  const next = {
    likes: Math.max(0, Number(data.likes ?? prev.likes ?? 0)),
    vistas: Math.max(0, Number(data.vistas ?? prev.vistas ?? 0)),
    ts: Date.now()
  };
  guardarJson(`${METRICA_PREF}${tabla}_${numId}`, next);
  return { ...next, liked: prev.liked };
}

/** Consulta smart en segundo plano para refrescar contadores desde D1 sin bloquear 0 ms. */
export async function refrescarMetrica(tabla, id, onUpdate) {
  const numId = Math.trunc(Number(id) || 0);
  if (!numId) return null;
  try {
    const res = await fetch(`${ENDPOINT}?tabla=${encodeURIComponent(tabla)}&id=${numId}`);
    const out = await res.json().catch(() => null);
    if (res.ok && out?.ok) {
      const saved = guardarMetricaLocal(tabla, numId, out);
      onUpdate?.(saved);
      return saved;
    }
  } catch {}
  return null;
}

/** Suma +1 vista en D1 (incluye F5 e incógnito) en segundo plano sin frenar el render inicial. */
export async function registrarVista(tabla, id, onUpdate) {
  const numId = Math.trunc(Number(id) || 0);
  if (!numId) return null;
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ tabla, id: numId, tipo: 'vista' })
    });
    const out = await res.json().catch(() => null);
    if (res.ok && out?.ok) {
      const saved = guardarMetricaLocal(tabla, numId, out);
      onUpdate?.(saved);
      return saved;
    }
  } catch {}
  return null;
}

/** Alterna like (+1 / -1) optimista en 0 ms con localStorage y sincroniza exacto con D1. */
export async function alternarLike(tabla, id, { likesActual = 0, onUpdate } = {}) {
  const numId = Math.trunc(Number(id) || 0);
  if (!numId) return null;
  const likesMap = leerJson(LIKES_KEY, {});
  const key = mkKey(tabla, numId);
  const nextLiked = !likesMap[key];
  const delta = nextLiked ? 1 : -1;

  likesMap[key] = nextLiked ? 1 : 0;
  if (!nextLiked) delete likesMap[key];
  guardarJson(LIKES_KEY, likesMap);

  const baseLikes = leerMetricaLocal(tabla, numId).likes ?? Math.max(0, Number(likesActual || 0));
  const optimista = guardarMetricaLocal(tabla, numId, { likes: Math.max(0, baseLikes + delta) });
  onUpdate?.({ ...optimista, liked: nextLiked });

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ tabla, id: numId, tipo: 'like', delta })
    });
    const out = await res.json().catch(() => null);
    if (res.ok && out?.ok) {
      const synced = guardarMetricaLocal(tabla, numId, out);
      onUpdate?.({ ...synced, liked: nextLiked });
      return { ...synced, liked: nextLiked };
    }
  } catch {}
  return { ...optimista, liked: nextLiked };
}
