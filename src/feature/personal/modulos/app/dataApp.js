// src/feature/personal/modulos/app/dataApp.js
// Capa Canónica de Mi Negocio (1. D1 Edge / localStorage -> 2. semillas/tourswii.js -> 3. "")
// Reutiliza el esquema único de tourswiiTabla.js (0 duplicación de campos ni mapeadores)

import tourswiiSeed, {
  COLECCION_APP,
  DOC_APP_ID,
  STORAGE_KEY,
  EVENTO_APP_ACTUALIZADO,
  HERO_UI,
  CATALOGO_REDES
} from '@semillas/tourswii.js';
import {
  normalizarTourswii as normalizarApp,
  normalizarIdiomaTourswii,
  normalizarLinkRed
} from '@semillas/tablas/tourswiiTabla.js';
import { LISTA_IDIOMAS } from '@idioma';
import { getls, savels } from '@widev/storage.js';
import { leerTourswiiBuild, leerTourswiiPublico } from '@servicios/apiPublic.js';
import { loadAuth } from '@feature/auth/firebaseLoader.js';
import { actualizarCentral } from '@core/servicios/actualizar.js';

export { COLECCION_APP, DOC_APP_ID, STORAGE_KEY, EVENTO_APP_ACTUALIZADO, HERO_UI, CATALOGO_REDES };
export { normalizarApp, normalizarLinkRed };
export const IDIOMAS_DISPONIBLES = LISTA_IDIOMAS;

const STORAGE_TS_KEY = `${STORAGE_KEY}_ts`;
const CACHE_TTL_MS = 10 * 60 * 1000;

// Temporal hasta Fase 2 al migrar tours a D1
export function parseFirestoreDoc(fields = {}) {
  const out = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v.stringValue !== undefined) out[k] = v.stringValue;
    else if (v.integerValue !== undefined) out[k] = parseInt(v.integerValue, 10);
    else if (v.doubleValue !== undefined) out[k] = parseFloat(v.doubleValue);
    else if (v.booleanValue !== undefined) out[k] = v.booleanValue;
    else if (v.timestampValue !== undefined) out[k] = v.timestampValue;
    else if (v.mapValue) out[k] = parseFirestoreDoc(v.mapValue.fields || {});
    else if (v.arrayValue) {
      out[k] = (v.arrayValue.values || []).map((it) => (it.mapValue ? parseFirestoreDoc(it.mapValue.fields || {}) : Object.values(it)[0]));
    }
  }
  return out;
}

export function getSeedIdioma(lang = 'es') {
  return normalizarIdiomaTourswii(tourswiiSeed.idiomas?.[lang]);
}

export function getAppLang(appData, lang = 'es') {
  const norm = appData?.idiomas ? appData : normalizarApp(appData);
  return norm.idiomas[lang] || norm.idiomas.es || {};
}

export function calcularTrayectoria(fechaIso = '') {
  const f = new Date(fechaIso);
  if (!fechaIso || Number.isNaN(f.getTime())) return '';
  const now = new Date();
  let anios = now.getFullYear() - f.getFullYear();
  const mDiff = now.getMonth() - f.getMonth();
  if (mDiff < 0 || (mDiff === 0 && now.getDate() < f.getDate())) anios--;
  return `${Math.max(1, anios)}+ Años`;
}

// Build-Time SSG: 1 única consulta HTTP a /api/public/tourswii compartida entre los 10 idiomas
const _apiBuild = await leerTourswiiBuild();
export const datosApp = _apiBuild?.tourswii ? normalizarApp(_apiBuild.tourswii) : normalizarApp(tourswiiSeed);

export function obtenerAppLocal() {
  if (typeof localStorage === 'undefined') return null;
  try { return getls(STORAGE_KEY) || null; } catch { return null; }
}

export function obtenerSnapshotApp() {
  const local = obtenerAppLocal();
  return local ? normalizarApp(local) : datosApp;
}

export let appEnD1 = null;
export const setAppEnD1 = (v) => { appEnD1 = v; };

export async function sincronizarAppD1(forzar = false) {
  const local = obtenerAppLocal();
  if (!forzar) {
    if (import.meta.env.PROD) return local ? normalizarApp(local) : null;
    try {
      const ts = Number(getls(STORAGE_TS_KEY) || 0);
      if (local && ts && Date.now() - ts < CACHE_TTL_MS) return normalizarApp(local);
    } catch {}
  }

  try {
    let raw = null;
    try {
      const { obtenerHeadersGestor } = await loadAuth();
      const hdrs = await obtenerHeadersGestor(false).catch(() => null);
      if (hdrs) {
        const res = await fetch('/api/gestor/app', { headers: hdrs });
        const j = await res.json().catch(() => null);
        if (res.ok && j?.ok && j?.datos) {
          raw = j.datos;
          if (typeof j.enD1 === 'boolean') appEnD1 = j.enD1;
        }
      }
    } catch {}
    if (!raw) {
      const pub = await leerTourswiiPublico({ fresh: forzar });
      if (pub?.tourswii) {
        raw = pub.tourswii;
        if (typeof pub.enD1 === 'boolean') appEnD1 = pub.enD1;
      }
    }
    if (raw) {
      const norm = normalizarApp(raw);
      if (appEnD1 !== false) {
        savels(STORAGE_KEY, norm, null);
        savels(STORAGE_TS_KEY, Date.now(), null);
      }
      return norm;
    }
  } catch (err) {
    console.warn('[dataApp sync D1]', err?.message || err);
  }
  return local ? normalizarApp(local) : datosApp;
}

export const sincronizarAppFirestore = sincronizarAppD1;

export async function guardarAppCentral(payload, opciones = {}) {
  const res = await actualizarCentral({
    modulo: 'app',
    coleccion: COLECCION_APP,
    docId: DOC_APP_ID,
    storageKey: STORAGE_KEY,
    evento: EVENTO_APP_ACTUALIZADO,
    datos: normalizarApp(payload),
    redeploy: opciones.redeploy !== false,
    reemplazar: true,
    mensajeExito: '¡Mi Negocio guardado en D1! Activo en vivo (0ms).',
    forzarWrite: Boolean(opciones.forzarWrite || appEnD1 === false)
  });
  if (res?.ok) appEnD1 = true;
  return res;
}
