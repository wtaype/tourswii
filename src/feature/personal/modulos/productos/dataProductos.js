// src/feature/personal/modulos/productos/dataProductos.js
// Capa Canónica de Tours (1. D1 Edge / localStorage -> 2. semillas/tours.js -> 3. "")
// Reutiliza esquema único de toursTabla.js (0 Firestore público · 0 duplicación · guardado 100% manual)

import tourswiiSeed, { buildWaUrl, formatearTarifa } from '@semillas/tourswii.js';
import {
  COLECCION_TOURS,
  DOC_AJUSTES_ID,
  STORAGE_KEY_TOURS,
  STORAGE_KEY_TOURS_AJUSTES,
  EVENTO_TOURS_ACTUALIZADO,
  EVENTO_TOURS_AJUSTES_ACTUALIZADO,
  CATEGORIAS_TOUR,
  HORARIOS_SUGERIDOS,
  PLATAFORMAS_RESERVA,
  TOURS_UI,
  AJUSTES_TOURS_SEED,
  TOURS_SEMILLA
} from '@semillas/tours.js';
import {
  BASE_TOUR_ID,
  SLUG_MIN_LEN,
  normalizarFechaIntl,
  slugifyTour,
  resolverPlataformaMeta,
  normalizarPlataformaTour,
  normalizarIdiomaTour,
  normalizarTour,
  ordenarTours,
  hoyPeruIso,
  resolverPrecioTour
} from '@semillas/tablas/toursTabla.js';
import { normalizarAjustesTours } from '@semillas/tablas/negocioTabla.js';
import { LISTA_IDIOMAS } from '@idioma';
import { getls, savels } from '@widev/storage.js';
import { leerTourswiiBuild, leerTourswiiPublico } from '@servicios/apiPublic.js';
import { loadAuth } from '@feature/auth/firebaseLoader.js';
import { actualizarCentral, eliminarCentral } from '@core/servicios/actualizar.js';

export {
  BASE_TOUR_ID,
  COLECCION_TOURS,
  DOC_AJUSTES_ID,
  STORAGE_KEY_TOURS,
  STORAGE_KEY_TOURS_AJUSTES,
  EVENTO_TOURS_ACTUALIZADO,
  EVENTO_TOURS_AJUSTES_ACTUALIZADO,
  CATEGORIAS_TOUR,
  HORARIOS_SUGERIDOS,
  PLATAFORMAS_RESERVA,
  TOURS_UI,
  SLUG_MIN_LEN,
  normalizarFechaIntl,
  slugifyTour,
  resolverPlataformaMeta,
  normalizarPlataformaTour,
  normalizarIdiomaTour,
  normalizarTour,
  ordenarTours,
  hoyPeruIso,
  resolverPrecioTour,
  normalizarAjustesTours
};
export const IDIOMAS_DISPONIBLES = LISTA_IDIOMAS;

const STORAGE_TS_TOURS = `${STORAGE_KEY_TOURS}_ts`;
const STORAGE_TS_AJUSTES = `${STORAGE_KEY_TOURS_AJUSTES}_ts`;
const STORAGE_DEL_SEEDS = `${STORAGE_KEY_TOURS}_del_seeds`;
const CACHE_TTL_MS = 10 * 60 * 1000;
const _guardandoIds = new Set();

export const fechaHoyIntl = () => normalizarFechaIntl('');
export const esTourEnD1 = (tour) => Boolean(tour?.actualizado);
export const esTourGuardando = (id) => _guardandoIds.has(Math.trunc(Number(id)));

export function generarSiguienteTourId(lista = []) {
  const fuente = [...(Array.isArray(lista) && lista.length ? lista : obtenerToursLocal()), ...TOURS_SEMILLA];
  return fuente.reduce((m, t) => Math.max(m, Math.trunc(Number(t?.id ?? t?.docId ?? 0) || 0)), BASE_TOUR_ID - 1) + 1;
}

export function formatearActualizado(iso = '') {
  if (!iso) return 'Sin guardar en D1';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Sin guardar en D1';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function asegurarSlugValido(rawSlug = '', fallback = 'tour', ocupados = new Set()) {
  let base = slugifyTour(rawSlug) || slugifyTour(fallback) || `tour-${Date.now().toString(36)}`;
  if (base.length < SLUG_MIN_LEN) base = `tour-${base}`;
  let cand = base;
  let n = 2;
  while (ocupados.has(cand)) cand = `${base}-${n++}`;
  return cand;
}

export function getTourLang(tour, lang = 'es', conFallback = true) {
  const norm = tour?.idiomas ? tour : normalizarTour(tour);
  const actual = norm.idiomas?.[lang];
  if (!conFallback) return actual || norm.idiomas?.es || {};
  return actual?.titulo ? actual : (norm.idiomas?.en?.titulo ? norm.idiomas.en : (norm.idiomas?.es || actual || {}));
}

/** @param {{ tour?: any; ajustes?: any; appContacto?: any; lang?: string; moneda?: string; pax?: number; fecha?: string; horario?: string; detalle?: boolean }} [opts] */
export function construirUrlWhatsAppTour({
  tour = undefined,
  ajustes = undefined,
  appContacto = undefined,
  lang = 'es',
  moneda = 'usd',
  pax = 1,
  fecha = '',
  horario = '',
  detalle = false
} = {}) {
  const aj = ajustes?.idiomas ? ajustes : normalizarAjustesTours(ajustes);
  const ajLang = aj.idiomas?.[lang] || aj.idiomas?.es || {};
  const tLang = getTourLang(tour, lang, true);
  const pr = resolverPrecioTour(tour);
  const precioUnit = formatearTarifa(pr.penFinal, pr.usdFinal, moneda, 1);
  const totalFmt = formatearTarifa(pr.penFinal, pr.usdFinal, moneda, pax);
  const tituloTour = (detalle ? tLang.detalle?.tituloLargo : '') || tLang.titulo || tour?.slug || 'Tour Huacachina';
  const tpl = (detalle ? ajLang.waPlantillaDetalle : ajLang.waPlantillaCard) || 'Hola, quiero reservar "{tour}" ({precio}).';
  const msg = tpl
    .replace(/\{tour\}/g, tituloTour)
    .replace(/\{precio\}/g, precioUnit)
    .replace(/\{fecha\}/g, fecha || 'Por definir')
    .replace(/\{pax\}/g, String(Math.max(1, Number(pax) || 1)))
    .replace(/\{horario\}/g, horario || tour?.horaSalida || '3:00 PM')
    .replace(/\{total\}/g, totalFmt);
  return buildWaUrl(msg, aj.whatsappOverride || appContacto?.whatsapp || tourswiiSeed.contacto?.whatsapp || '');
}

// ── Build-Time SSG: comparte el único HTTP fetch /api/public/tourswii con dataApp.js ──
const _apiBuild = await leerTourswiiBuild();
export const datosTours = Array.isArray(_apiBuild?.tours) && _apiBuild.tours.length
  ? ordenarTours(_apiBuild.tours.map(normalizarTour))
  : ordenarTours(TOURS_SEMILLA.map(normalizarTour));
export const datosAjustesTours = _apiBuild?.ajustesTours
  ? normalizarAjustesTours(_apiBuild.ajustesTours)
  : normalizarAjustesTours(AJUSTES_TOURS_SEED);
export const datosReviewsResumen = _apiBuild?.reviewsResumen || {};
export const datosReviewsPublicas = _apiBuild?.reviewsPublicas || {};

export let toursEnD1 = null;
export let ajustesToursEnD1 = null;

export function obtenerToursLocal() {
  if (typeof localStorage === 'undefined') return datosTours;
  try {
    const cached = getls(STORAGE_KEY_TOURS);
    if (Array.isArray(cached) && cached.length) return ordenarTours(cached.map(normalizarTour));
  } catch {}
  return datosTours;
}

export function combinarSemillasEnAdmin(lista = []) {
  const base = Array.isArray(lista) ? [...lista] : [];
  if (typeof localStorage === 'undefined') return ordenarTours(base);
  let ocultas = new Set();
  try {
    const raw = getls(STORAGE_DEL_SEEDS);
    if (Array.isArray(raw)) ocultas = new Set(raw.map(String));
  } catch {}
  const presentes = new Set(base.flatMap((t) => [t.id, t.docId, t.slug].filter(Boolean).map(String)));
  for (const s of TOURS_SEMILLA) {
    const sid = String(s.id);
    if (!presentes.has(sid) && !presentes.has(s.slug) && !ocultas.has(sid) && !ocultas.has(String(s.docId))) {
      base.push(normalizarTour(s));
    }
  }
  return ordenarTours(base);
}

export function obtenerAjustesToursLocal() {
  if (typeof localStorage === 'undefined') return datosAjustesTours;
  try {
    const cached = getls(STORAGE_KEY_TOURS_AJUSTES);
    if (cached && typeof cached === 'object') return normalizarAjustesTours(cached);
  } catch {}
  return datosAjustesTours;
}

// ── Sincronización D1 (solo lectura · NUNCA escribe semillas automáticamente en D1) ──
export async function sincronizarToursD1(forzar = false) {
  const localTours = obtenerToursLocal();
  const localAjustes = obtenerAjustesToursLocal();

  if (!forzar) {
    if (import.meta.env.PROD) return { tours: localTours, ajustes: localAjustes, hayRemotos: toursEnD1 !== false };
    try {
      const ts = Number(getls(STORAGE_TS_TOURS) || 0);
      if (localTours.length && ts && Date.now() - ts < CACHE_TTL_MS) {
        return { tours: localTours, ajustes: localAjustes, hayRemotos: true };
      }
    } catch {}
  }

  try {
    let payload = null;
    try {
      const { obtenerHeadersGestor } = await loadAuth();
      const hdrs = await obtenerHeadersGestor(false).catch(() => null);
      if (hdrs) {
        const res = await fetch('/api/gestor/tours', { headers: hdrs });
        const j = await res.json().catch(() => null);
        if (res.ok && j?.ok) payload = j;
      }
    } catch {}
    if (!payload) payload = await leerTourswiiPublico({ fresh: forzar });

    if (payload) {
      if (typeof payload.enD1 === 'boolean') toursEnD1 = payload.enD1;
      if (typeof payload.enD1Tours === 'boolean') toursEnD1 = payload.enD1Tours;
      if (typeof payload.enD1Ajustes === 'boolean') ajustesToursEnD1 = payload.enD1Ajustes;

      const ajNorm = payload.ajustesTours ? normalizarAjustesTours(payload.ajustesTours) : localAjustes;
      if (ajustesToursEnD1) {
        savels(STORAGE_KEY_TOURS_AJUSTES, ajNorm, null);
        savels(STORAGE_TS_AJUSTES, Date.now(), null);
      }

      if (toursEnD1 && Array.isArray(payload.tours)) {
        const ordenados = ordenarTours(payload.tours.map(normalizarTour));
        savels(STORAGE_KEY_TOURS, ordenados, null);
        savels(STORAGE_TS_TOURS, Date.now(), null);
        return { tours: ordenados, ajustes: ajNorm, hayRemotos: true };
      }
      return { tours: localTours, ajustes: ajNorm, hayRemotos: false };
    }
  } catch (err) {
    console.warn('[dataProductos sync D1]', err?.message || err);
  }
  return { tours: localTours, ajustes: localAjustes, hayRemotos: false };
}

export const sincronizarToursFirestore = sincronizarToursD1;

export function guardarTourCentral(tourRaw = {}, opciones = {}) {
  const actuales = combinarSemillasEnAdmin(obtenerToursLocal());
  const rawNum = Math.trunc(Number(tourRaw.id ?? tourRaw.docId ?? 0));
  const idNum = Number.isInteger(rawNum) && rawNum >= BASE_TOUR_ID ? rawNum : generarSiguienteTourId(actuales);
  const ocupados = new Set(actuales.filter((t) => Number(t.id) !== idNum).map((t) => t.slug));
  const norm = normalizarTour({
    ...tourRaw,
    id: idNum,
    docId: idNum,
    fecha: normalizarFechaIntl(tourRaw.fecha),
    slug: asegurarSlugValido(tourRaw.slug || tourRaw.idiomas?.es?.titulo, `tour-${idNum}`, ocupados)
  });

  const guardadosPrev = obtenerToursLocal().filter((t) => esTourEnD1(t) && Number(t.id) !== norm.id);
  const ordenadosLocal = ordenarTours([...guardadosPrev, norm]);
  const segundoPlano = opciones.enSegundoPlano !== false;
  if (segundoPlano) _guardandoIds.add(norm.id);

  const res = actualizarCentral({
    modulo: 'productos',
    coleccion: COLECCION_TOURS,
    docId: norm.id,
    storageKey: STORAGE_KEY_TOURS,
    evento: EVENTO_TOURS_ACTUALIZADO,
    datos: norm,
    listaStorage: ordenadosLocal,
    redeploy: opciones.redeploy !== false,
    reemplazar: true,
    enSegundoPlano: segundoPlano,
    forzarWrite: Boolean(opciones.forzarWrite ?? true),
    mensajeExito: opciones.mensajeExito || `Tour #${norm.id} guardado en D1.`,
    onSync: (datoSrv) => {
      _guardandoIds.delete(norm.id);
      toursEnD1 = true;
      const synced = normalizarTour(datoSrv || norm);
      const baseActual = obtenerToursLocal().filter((t) => esTourEnD1(t) && Number(t.id) !== synced.id);
      const ordenados = ordenarTours([...baseActual, synced]);
      savels(STORAGE_KEY_TOURS, ordenados, null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(EVENTO_TOURS_ACTUALIZADO, { detail: ordenados }));
      }
    },
    onError: () => {
      _guardandoIds.delete(norm.id);
    }
  });

  if (segundoPlano) {
    return { ...res, tour: norm, tours: ordenadosLocal };
  }
  return Promise.resolve(res).then((r) => {
    _guardandoIds.delete(norm.id);
    const finalTour = r?.datos ? normalizarTour(r.datos) : norm;
    const ordenados = ordenarTours([...guardadosPrev, finalTour]);
    if (r?.ok) {
      toursEnD1 = true;
      savels(STORAGE_KEY_TOURS, ordenados, null);
    }
    return { ...r, tour: finalTour, tours: ordenados };
  });
}

export function eliminarTourCentral(tourId) {
  const cleanId = String(tourId || '').trim();
  const numId = Math.trunc(Number(cleanId));
  const todos = combinarSemillasEnAdmin(obtenerToursLocal());
  const target = todos.find((t) => String(t.id) === cleanId || String(t.docId) === cleanId || Number(t.id) === numId);
  const filtrados = obtenerToursLocal().filter((t) => String(t.id) !== cleanId && String(t.docId) !== cleanId && Number(t.id) !== numId && esTourEnD1(t));

  if (typeof localStorage !== 'undefined') {
    const seedHit = TOURS_SEMILLA.find((s) => String(s.id) === cleanId || String(s.docId) === cleanId || Number(s.id) === numId);
    if (seedHit) {
      try {
        const prev = getls(STORAGE_DEL_SEEDS);
        savels(STORAGE_DEL_SEEDS, Array.from(new Set([...(Array.isArray(prev) ? prev.map(String) : []), String(seedHit.id), String(seedHit.docId)])), null);
      } catch {}
    }
  }

  // Si aún era semilla no guardada en D1, solo se oculta localmente sin tocar D1
  if (!target || !esTourEnD1(target)) {
    savels(STORAGE_KEY_TOURS, filtrados, null);
    return { ok: true, tours: combinarSemillasEnAdmin(filtrados) };
  }

  const res = eliminarCentral({
    modulo: 'productos',
    coleccion: COLECCION_TOURS,
    docId: target.id || cleanId,
    storageKey: STORAGE_KEY_TOURS,
    evento: EVENTO_TOURS_ACTUALIZADO,
    listaStorage: filtrados,
    redeploy: true,
    enSegundoPlano: true,
    mensajeExito: `Tour #${target.id || cleanId} eliminado de D1.`
  });
  return { ...res, tours: combinarSemillasEnAdmin(filtrados) };
}

export function guardarAjustesToursCentral(ajustesRaw = {}) {
  const norm = normalizarAjustesTours(ajustesRaw);
  return actualizarCentral({
    modulo: 'ajustesTours',
    coleccion: 'ajustesTours',
    docId: DOC_AJUSTES_ID,
    storageKey: STORAGE_KEY_TOURS_AJUSTES,
    evento: EVENTO_TOURS_AJUSTES_ACTUALIZADO,
    datos: norm,
    redeploy: true,
    reemplazar: true,
    enSegundoPlano: true,
    forzarWrite: Boolean(ajustesToursEnD1 === false),
    mensajeExito: 'Ajustes de Tours guardados en D1.',
    onSync: () => { ajustesToursEnD1 = true; }
  });
}

/** Extrae FAQs únicas desde los tours activos para Home FAQPage JSON-LD y acordeón SSR 1:1. */
export function obtenerFaqsCatalogo(idioma = 'es', limite = 5) {
  const vistos = new Set();
  const out = [];
  for (const tour of ordenarTours(datosTours)) {
    if (!import.meta.env.DEV && !tour?.activo) continue;
    const faqs = getTourLang(tour, idioma, true)?.detalle?.faqs;
    if (!Array.isArray(faqs)) continue;
    for (const f of faqs) {
      const q = String(f?.q || '').trim();
      const a = String(f?.a || '').trim();
      const key = q.toLowerCase();
      if (!q || !a || vistos.has(key)) continue;
      vistos.add(key);
      out.push({ q, a, slug: tour.slug });
      if (out.length >= limite) return out;
    }
  }
  return out;
}

/** Calcula referencia máxima OTA vs tarifa directa del tour para badge SEO / UI sin duplicar lógica. */
export function obtenerMaxOtaRef(tour = {}) {
  const usd = Number(tour?.precios?.usd || 0);
  const pen = Number(tour?.precios?.pen || 0);
  if (usd <= 0) return null;
  let top = null;
  for (const p of Array.isArray(tour?.plataformas) ? tour.plataformas : []) {
    const refUsd = Number(p?.precioRef || 0);
    if (!p || p.activo === false || !p.url || refUsd <= usd) continue;
    if (!top || refUsd > top.refUsd) {
      const refPen = pen > 0 ? Math.round((refUsd * pen) / usd) : Math.round(refUsd * 3.5);
      top = {
        id: p.id || '',
        nombre: p.nombre || resolverPlataformaMeta(p.id).nombre || '',
        refUsd,
        refPen,
        ahorroUsd: Math.round(refUsd - usd),
        ahorroPct: Math.round(((refUsd - usd) / refUsd) * 100)
      };
    }
  }
  return top;
}
