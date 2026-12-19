// src/core/servicios/apiPublic.js
// Lector único público para SSG Build (1 fetch para los 10 idiomas) y navegador (Edge Cache /api/public/tourswii)

import { linkweb } from '@wii';

const ENDPOINT_PUBLICO = '/api/public/tourswii';
const ENDPOINT_BLOG = '/api/public/blog';
let _buildPromise = null;
let _blogBuildPromise = null;

function getPublicBaseUrl() {
  const raw = import.meta.env.CF_PAGES_URL || import.meta.env.PUBLIC_SITE_URL || linkweb || '';
  return String(raw).replace(/\/+$/, '');
}

async function fetchJsonTimeout(url, timeoutMs = 3500) {
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: ctrl.signal });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return data?.ok && !data?.offlineLocal ? data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(tid);
  }
}

/** En astro build PROD ejecuta 1 única consulta HTTP compartida entre todas las rutas SSG. */
export function leerTourswiiBuild() {
  if (typeof window !== 'undefined' || !import.meta.env.PROD) return Promise.resolve(null);
  const base = getPublicBaseUrl();
  if (!base) return Promise.resolve(null);
  return (_buildPromise ??= fetchJsonTimeout(`${base}${ENDPOINT_PUBLICO}`, 3500));
}

/** En astro build PROD ejecuta 1 única consulta HTTP para todos los blogs publicados con md completo. */
export function leerBlogsBuild() {
  if (typeof window !== 'undefined' || !import.meta.env.PROD) return Promise.resolve(null);
  const base = getPublicBaseUrl();
  if (!base) return Promise.resolve(null);
  return (_blogBuildPromise ??= fetchJsonTimeout(`${base}${ENDPOINT_BLOG}?all=1`, 4500));
}

/** Lectura pública desde navegador con D1 Edge Cache (o fresh=1 para hidratación viva). */
export async function leerTourswiiPublico({ lang = '', fresh = false } = {}) {
  if (typeof window === 'undefined') return leerTourswiiBuild();
  const params = new URLSearchParams();
  if (lang) params.set('lang', lang);
  if (fresh) params.set('fresh', '1');
  const qs = params.toString();
  return fetchJsonTimeout(`${ENDPOINT_PUBLICO}${qs ? `?${qs}` : ''}`, 5000);
}
