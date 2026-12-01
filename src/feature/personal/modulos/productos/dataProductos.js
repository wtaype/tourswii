// src/feature/personal/modulos/productos/dataProductos.js
// 🏜️ Capa Canónica de Tours (tours/{uid20} + tours/ajustes) — White-Label 1 -> 2 -> ""
// Zero CSS en Firestore · SSG REST 1 fetch/build · 0 reads en visitantes PROD · TTL 10m en DEV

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
import { LISTA_IDIOMAS } from '@idioma';
import { asegurarDocUID, esFirebaseUID } from '@widev/firebaseuid.js';
import { getls, savels } from '@widev/storage.js';
import { loadDb } from '@feature/auth/firebaseLoader.js';
import { actualizarCentral, eliminarCentral } from '@core/servicios/actualizar.js';
import { parseFirestoreDoc } from '@feature/personal/modulos/app/dataApp.js';

export {
  COLECCION_TOURS,
  DOC_AJUSTES_ID,
  STORAGE_KEY_TOURS,
  STORAGE_KEY_TOURS_AJUSTES,
  EVENTO_TOURS_ACTUALIZADO,
  EVENTO_TOURS_AJUSTES_ACTUALIZADO,
  CATEGORIAS_TOUR,
  HORARIOS_SUGERIDOS,
  PLATAFORMAS_RESERVA,
  TOURS_UI
};
export const IDIOMAS_DISPONIBLES = LISTA_IDIOMAS;

const STORAGE_TS_TOURS = `${STORAGE_KEY_TOURS}_ts`;
const STORAGE_TS_AJUSTES = `${STORAGE_KEY_TOURS_AJUSTES}_ts`;
const STORAGE_DEL_SEEDS = `${STORAGE_KEY_TOURS}_del_seeds`;
const CACHE_TTL_MS = 10 * 60 * 1000;

export const SLUG_MIN_LEN = 5;

const txt = (a, b) => a ?? b ?? '';
const arrTxt = (a, b) => (Array.isArray(a) ? a : Array.isArray(b) ? b : []).map((x) => String(x || '').trim()).filter(Boolean);

export function fechaHoyIntl() {
  const h = new Date();
  return `${h.getFullYear()}/${String(h.getMonth() + 1).padStart(2, '0')}/${String(h.getDate()).padStart(2, '0')}`;
}

export function normalizarFechaIntl(raw = '') {
  const clean = String(raw || '').trim().replace(/-/g, '/');
  return /^\d{4}\/\d{2}\/\d{2}$/.test(clean) ? clean : fechaHoyIntl();
}

function aIsoFecha(v) {
  if (!v) return '';
  if (typeof v === 'string') return v;
  if (typeof v?.toDate === 'function') return v.toDate().toISOString();
  if (typeof v?.seconds === 'number') return new Date(v.seconds * 1000).toISOString();
  return '';
}

export function formatearActualizado(iso = '') {
  if (!iso) return 'Sin guardar en Firebase';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Sin guardar en Firebase';
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function slugifyTour(texto = '') {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export function asegurarSlugValido(rawSlug = '', fallback = 'tour', ocupados = new Set()) {
  let base = slugifyTour(rawSlug) || slugifyTour(fallback) || `tour-${Date.now().toString(36)}`;
  if (base.length < SLUG_MIN_LEN) base = `tour-${base}`;
  if (base.length < SLUG_MIN_LEN) base = `${base}-huacachina`;
  let cand = base;
  let n = 2;
  while (ocupados.has(cand)) {
    cand = `${base}-${n++}`;
  }
  return cand;
}

export function ordenarTours(lista = []) {
  return [...lista].sort((a, b) => {
    if (Boolean(a.pin) !== Boolean(b.pin)) return a.pin ? -1 : 1;
    const diff = (Number(a.orden) || 99) - (Number(b.orden) || 99);
    if (diff !== 0) return diff;
    return String(a.id || '').localeCompare(String(b.id || ''));
  });
}

function normalizarPasoItinerario(p = {}, s = {}) {
  return {
    hora: txt(p.hora, s.hora),
    fase: txt(p.fase, s.fase),
    titulo: txt(p.titulo, s.titulo),
    desc: txt(p.desc, s.desc)
  };
}

function normalizarFaq(f = {}, s = {}) {
  return {
    q: txt(f.q, s.q),
    a: txt(f.a, s.a)
  };
}

export function normalizarIdiomaTour(over = {}, seed = {}) {
  const od = over?.detalle || {};
  const sd = seed?.detalle || {};
  const itinRaw = Array.isArray(od.itinerario) ? od.itinerario : (Array.isArray(sd.itinerario) ? sd.itinerario : []);
  const faqsRaw = Array.isArray(od.faqs) ? od.faqs : (Array.isArray(sd.faqs) ? sd.faqs : []);

  return {
    tag: txt(over?.tag, seed?.tag),
    badgeIzq: txt(over?.badgeIzq, seed?.badgeIzq),
    badgeDer: txt(over?.badgeDer, seed?.badgeDer),
    titulo: txt(over?.titulo, seed?.titulo),
    resumen: txt(over?.resumen, seed?.resumen),
    incluye: arrTxt(over?.incluye, seed?.incluye),
    detalle: {
      tituloLargo: txt(od.tituloLargo, sd.tituloLargo),
      sobreExperiencia: arrTxt(od.sobreExperiencia, sd.sobreExperiencia),
      chips: {
        duracion: txt(od.chips?.duracion, sd.chips?.duracion),
        modalidad: txt(od.chips?.modalidad, sd.chips?.modalidad),
        transporte: txt(od.chips?.transporte, sd.chips?.transporte),
        edad: txt(od.chips?.edad, sd.chips?.edad)
      },
      itinerario: itinRaw.map((p, i) => normalizarPasoItinerario(p, sd.itinerario?.[i])).filter((p) => p.titulo || p.hora || p.desc),
      noIncluye: arrTxt(od.noIncluye, sd.noIncluye),
      faqs: faqsRaw.map((f, i) => normalizarFaq(f, sd.faqs?.[i])).filter((f) => f.q || f.a),
      seo: {
        titulo: txt(od.seo?.titulo, sd.seo?.titulo),
        descripcion: txt(od.seo?.descripcion, sd.seo?.descripcion),
        keywords: txt(od.seo?.keywords, sd.seo?.keywords)
      }
    }
  };
}

export function resolverPlataformaMeta(id = 'otra') {
  const key = String(id || 'otra').toLowerCase().trim();
  return PLATAFORMAS_RESERVA.find((p) => p.id === key) || PLATAFORMAS_RESERVA[PLATAFORMAS_RESERVA.length - 1];
}

export function normalizarPlataformaTour(raw = {}) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const meta = resolverPlataformaMeta(d.id);
  return {
    id: meta.id,
    nombre: String(d.nombre || meta.nombre).trim() || meta.nombre,
    url: String(d.url || '').trim(),
    precioRef: Math.max(0, Number(d.precioRef || 0) || 0),
    iconoUrl: d.iconoUrl !== undefined ? String(d.iconoUrl || '').trim() : meta.img,
    activo: d.activo !== false
  };
}

export function normalizarTour(raw = {}) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const docId = esFirebaseUID(d.docId) ? d.docId.trim() : '';
  const seedMatch = TOURS_SEMILLA.find((s) => (docId && s.docId === docId) || (d.id && s.id === d.id) || (d.slug && s.slug === d.slug)) || {};

  const tituloBase = d.idiomas?.es?.titulo || seedMatch.idiomas?.es?.titulo || '';
  const slug = asegurarSlugValido(d.slug || seedMatch.slug || tituloBase, d.id || 'tour');
  const id = slugifyTour(d.id || seedMatch.id || slug) || slug;

  const galSrc = Array.isArray(d.galeria) ? d.galeria : (Array.isArray(seedMatch.galeria) ? seedMatch.galeria : []);
  const galeria = galSrc
    .map((g) => (typeof g === 'string' ? { src: g.trim(), alt: '' } : { src: String(g?.src || '').trim(), alt: String(g?.alt || '').trim() }))
    .filter((g) => g.src);

  const platSrc = Array.isArray(d.plataformas)
    ? d.plataformas
    : (Array.isArray(seedMatch.plataformas) ? seedMatch.plataformas : []);
  const plataformas = platSrc.map(normalizarPlataformaTour).filter((p) => p.url);

  /** @type {Record<string, any>} */
  const idiomas = {};
  for (const l of IDIOMAS_DISPONIBLES) {
    idiomas[l.code] = normalizarIdiomaTour(d.idiomas?.[l.code], seedMatch.idiomas?.[l.code]);
  }

  return {
    docId: docId || seedMatch.docId || '',
    id,
    slug,
    categoria: String(d.categoria || seedMatch.categoria || 'grupal'),
    activo: d.activo !== false,
    pin: Boolean(d.pin ?? d.destacado ?? seedMatch.pin ?? false),
    orden: Number(d.orden ?? seedMatch.orden ?? 1) || 1,
    imagen: String(d.imagen ?? seedMatch.imagen ?? ''),
    galeria,
    plataformas,
    precios: {
      usd: Number(d.precios?.usd ?? seedMatch.precios?.usd ?? 0) || 0,
      pen: Number(d.precios?.pen ?? seedMatch.precios?.pen ?? 0) || 0
    },
    rating: Number(d.rating ?? seedMatch.rating ?? 4.9) || 0,
    reservasQ: Number(d.reservasQ ?? seedMatch.reservasQ ?? 0) || 0,
    duracion: String(d.duracion ?? seedMatch.duracion ?? ''),
    horaSalida: String(d.horaSalida ?? seedMatch.horaSalida ?? ''),
    fecha: normalizarFechaIntl(d.fecha ?? seedMatch.fecha ?? ''),
    horarios: arrTxt(d.horarios, seedMatch.horarios),
    actualizado: aIsoFecha(d.actualizado),
    idiomas
  };
}

export function serializarTourFirestore(tourRaw = {}) {
  const n = normalizarTour(tourRaw);
  // Firestore NUNCA almacena docId interno (va como UID del doc) y actualizarCentral inyecta actualizado: serverTimestamp()
  const { docId: _skip, actualizado: _skipTs, ...payload } = n;
  return payload;
}

export function normalizarAjustesTours(raw = {}) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const b = AJUSTES_TOURS_SEED;
  /** @type {Record<string, any>} */
  const idiomas = {};
  for (const l of IDIOMAS_DISPONIBLES) {
    const o = d.idiomas?.[l.code] || {};
    const s = b.idiomas?.[l.code] || b.idiomas.es;
    idiomas[l.code] = {
      btnReservar: txt(o.btnReservar, s.btnReservar),
      btnVerMas: txt(o.btnVerMas, s.btnVerMas),
      btnDetalleWa: txt(o.btnDetalleWa, s.btnDetalleWa),
      waPlantillaCard: txt(o.waPlantillaCard, s.waPlantillaCard),
      waPlantillaDetalle: txt(o.waPlantillaDetalle, s.waPlantillaDetalle),
      tasaAcrNota: txt(o.tasaAcrNota, s.tasaAcrNota),
      garantias: arrTxt(o.garantias, s.garantias)
    };
  }

  return {
    id: DOC_AJUSTES_ID,
    whatsappOverride: String(d.whatsappOverride ?? b.whatsappOverride ?? '').replace(/\D/g, ''),
    horariosDefecto: arrTxt(d.horariosDefecto, b.horariosDefecto),
    mostrarVerMas: Boolean(d.mostrarVerMas ?? b.mostrarVerMas ?? true),
    mostrarReservaRapida: Boolean(d.mostrarReservaRapida ?? b.mostrarReservaRapida ?? true),
    idiomas
  };
}

export function getTourLang(tour, lang = 'es', conFallback = true) {
  const norm = tour?.idiomas ? tour : normalizarTour(tour);
  const actual = norm.idiomas?.[lang];
  if (!conFallback) return actual || norm.idiomas?.es || {};
  if (actual?.titulo) return actual;
  if (norm.idiomas?.en?.titulo) return norm.idiomas.en;
  return norm.idiomas?.es || actual || {};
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
  const precioUnit = formatearTarifa(tour?.precios?.pen || 0, tour?.precios?.usd || 0, moneda, 1);
  const totalFmt = formatearTarifa(tour?.precios?.pen || 0, tour?.precios?.usd || 0, moneda, pax);
  const tituloTour = (detalle ? tLang.detalle?.tituloLargo : '') || tLang.titulo || tour?.slug || 'Tour Huacachina';

  const tpl = (detalle ? ajLang.waPlantillaDetalle : ajLang.waPlantillaCard) || 'Hola, quiero reservar "{tour}" ({precio}).';
  const msg = tpl
    .replace(/\{tour\}/g, tituloTour)
    .replace(/\{precio\}/g, precioUnit)
    .replace(/\{fecha\}/g, fecha || 'Por definir')
    .replace(/\{pax\}/g, String(Math.max(1, Number(pax) || 1)))
    .replace(/\{horario\}/g, horario || tour?.horaSalida || '3:00 PM')
    .replace(/\{total\}/g, totalFmt);

  const tel = aj.whatsappOverride || appContacto?.whatsapp || tourswiiSeed.contacto?.whatsapp || '';
  return buildWaUrl(msg, tel);
}

// ── Build-Time SSG REST (PROD) -> 1 lectura de colección al compilar, 0 reads en visitantes ──
let _toursBuild = null;
let _ajustesBuild = null;

if (typeof window === 'undefined' && import.meta.env.PROD) {
  const projectId = import.meta.env.PUBLIC_FIREBASE_PROJECT_ID || tourswiiSeed.appId;
  if (projectId) {
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 3500);
      const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${COLECCION_TOURS}?pageSize=100`;
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(tid);
      if (res.ok) {
        const json = await res.json();
        const remotos = [];
        for (const docObj of json.documents || []) {
          const docId = String(docObj.name || '').split('/').pop() || '';
          const data = parseFirestoreDoc(docObj.fields || {});
          if (docId === DOC_AJUSTES_ID) {
            _ajustesBuild = normalizarAjustesTours(data);
          } else if (esFirebaseUID(docId) || data?.slug) {
            remotos.push(normalizarTour({ ...data, docId }));
          }
        }
        if (remotos.length) _toursBuild = ordenarTours(remotos);
      }
    } catch {}
  }
}

export const datosTours = _toursBuild || ordenarTours(TOURS_SEMILLA.map(normalizarTour));
export const datosAjustesTours = _ajustesBuild || normalizarAjustesTours(AJUSTES_TOURS_SEED);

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
    if (Array.isArray(raw)) ocultas = new Set(raw);
  } catch {}
  const presentes = new Set(base.map((t) => t.docId || t.id));
  for (const s of TOURS_SEMILLA) {
    if (!presentes.has(s.docId) && !presentes.has(s.id) && !ocultas.has(s.docId)) {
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

// ── Sincronización Firestore (0ms en PROD caché / TTL 10m en DEV salvo forzar=true) ──
export async function sincronizarToursFirestore(forzar = false) {
  const localTours = obtenerToursLocal();
  const localAjustes = obtenerAjustesToursLocal();

  if (!forzar) {
    if (import.meta.env.PROD) return { tours: localTours, ajustes: localAjustes, hayRemotos: true };
    try {
      const ts = Number(getls(STORAGE_TS_TOURS) || 0);
      if (localTours.length && ts && Date.now() - ts < CACHE_TTL_MS) {
        return { tours: localTours, ajustes: localAjustes, hayRemotos: true };
      }
    } catch {}
  }

  try {
    const { db, collection, getDocs } = await loadDb();
    const snap = await getDocs(collection(db, COLECCION_TOURS));
    const remotos = [];
    let ajRemoto = null;

    snap.forEach((d) => {
      if (d.id === DOC_AJUSTES_ID) {
        ajRemoto = normalizarAjustesTours(d.data());
      } else {
        remotos.push(normalizarTour({ ...d.data(), docId: d.id }));
      }
    });

    if (ajRemoto) {
      savels(STORAGE_KEY_TOURS_AJUSTES, ajRemoto, null);
      savels(STORAGE_TS_AJUSTES, Date.now(), null);
    }

    if (remotos.length) {
      const ordenados = ordenarTours(remotos);
      savels(STORAGE_KEY_TOURS, ordenados, null);
      savels(STORAGE_TS_TOURS, Date.now(), null);
      return { tours: ordenados, ajustes: ajRemoto || localAjustes, hayRemotos: true };
    }

    return { tours: localTours, ajustes: ajRemoto || localAjustes, hayRemotos: false };
  } catch (err) {
    console.warn('[dataProductos sync]', err?.message || err);
    return { tours: localTours, ajustes: localAjustes, hayRemotos: false };
  }
}

export async function guardarTourCentral(tourRaw = {}, opciones = {}) {
  const actuales = obtenerToursLocal();
  const targetUid = asegurarDocUID(tourRaw.docId);

  const ocupados = new Set(
    actuales
      .filter((t) => t.docId !== targetUid && t.id !== tourRaw.id)
      .map((t) => t.slug)
  );
  const norm = normalizarTour({
    ...tourRaw,
    docId: targetUid,
    fecha: normalizarFechaIntl(tourRaw.fecha),
    actualizado: new Date().toISOString(),
    slug: asegurarSlugValido(tourRaw.slug || tourRaw.idiomas?.es?.titulo, tourRaw.id || 'tour', ocupados)
  });

  const idx = actuales.findIndex((t) => t.docId === targetUid || (!esFirebaseUID(tourRaw.docId) && t.id === norm.id));
  const listaNueva = [...actuales];
  if (idx >= 0) listaNueva[idx] = norm;
  else listaNueva.push(norm);
  const ordenados = ordenarTours(listaNueva);

  const firestorePayload = serializarTourFirestore(norm);
  const res = await actualizarCentral({
    modulo: 'productos',
    coleccion: COLECCION_TOURS,
    docId: targetUid,
    storageKey: STORAGE_KEY_TOURS,
    evento: EVENTO_TOURS_ACTUALIZADO,
    datos: firestorePayload,
    listaStorage: ordenados,
    redeploy: opciones.redeploy !== false,
    reemplazar: true,
    forzarWrite: Boolean(opciones.forzarWrite ?? true),
    mensajeExito: opciones.mensajeExito || `Tour "${norm.idiomas.es.titulo || norm.slug}" guardado.`
  });

  return { ...res, tour: norm, tours: ordenados };
}

export async function eliminarTourCentral(docId) {
  const actuales = obtenerToursLocal();
  const filtrados = actuales.filter((t) => t.docId !== docId && t.id !== docId);
  if (typeof localStorage !== 'undefined' && TOURS_SEMILLA.some((s) => s.docId === docId || s.id === docId)) {
    try {
      const prev = getls(STORAGE_DEL_SEEDS);
      const next = Array.from(new Set([...(Array.isArray(prev) ? prev : []), docId]));
      savels(STORAGE_DEL_SEEDS, next, null);
    } catch {}
  }
  const res = await eliminarCentral({
    modulo: 'productos',
    coleccion: COLECCION_TOURS,
    docId,
    storageKey: STORAGE_KEY_TOURS,
    evento: EVENTO_TOURS_ACTUALIZADO,
    listaStorage: filtrados,
    redeploy: true,
    mensajeExito: 'Tour eliminado de tu catálogo.'
  });
  return { ...res, tours: combinarSemillasEnAdmin(filtrados) };
}

export async function guardarAjustesToursCentral(ajustesRaw = {}) {
  const norm = normalizarAjustesTours(ajustesRaw);
  return actualizarCentral({
    modulo: 'productos',
    coleccion: COLECCION_TOURS,
    docId: DOC_AJUSTES_ID,
    storageKey: STORAGE_KEY_TOURS_AJUSTES,
    evento: EVENTO_TOURS_AJUSTES_ACTUALIZADO,
    datos: norm,
    redeploy: true,
    reemplazar: true,
    mensajeExito: 'Ajustes globales de Tours guardados (0ms).'
  });
}
