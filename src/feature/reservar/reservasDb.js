// src/feature/reservar/reservasDb.js
// Capa Privada de Reservas (Firestore `reservas` · Doc ID 7 chars [a-z0-9]{7} · App Check · Perú UTC-5 · Google Calendar)

import { auth, getDb, agregarAppCheck } from '@servicios/firebase.js';
import { wiRateLimit } from '@widev/ratelimit.js';
import { wiCodigo } from '@widev/datauid.js';

export const COLECCION_RESERVAS = 'reservas';
export const DOC_AJUSTES_RESERVAS = 'ajustes';
export const BASE_RESERVA_ID = 600001;
export const CODIGO_RE = /^[a-z0-9]{7}$/;
export const TOUR_ID_MIN = 10001;
export const TOUR_ID_MAX = 19999;
export const PAX_MAX = 40;
export const MAX_RESERVA_KEYS = 28;
export const REQUIRED_RESERVA_KEYS = [
  'codigo', 'reservaId', 'tourId', 'fecha', 'hora', 'pax',
  'clienteNombre', 'clienteEmail', 'clienteNumero', 'estado', 'activo'
];

/** Formatea 600001 → "600 001" para dictado y lectura instantánea en recepción. */
export const formatReservaId = (n) => {
  const s = String(Math.trunc(Number(n) || 0));
  return /^\d{4,}$/.test(s) ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s;
};

const CORREO_ENDPOINT = (import.meta.env?.PUBLIC_CORREO_WORKER || '').trim().replace(/\/+$/, '') || '/api/correo';
const PERU_OFFSET_MS = -5 * 3600000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Fecha actual YYYY-MM-DD y minutos del día en zona horaria Perú (UTC-5). */
export function ahoraPeru(now = new Date()) {
  const pe = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + PERU_OFFSET_MS);
  const y = pe.getFullYear();
  const m = String(pe.getMonth() + 1).padStart(2, '0');
  const d = String(pe.getDate()).padStart(2, '0');
  return {
    iso: `${y}-${m}-${d}`,
    mins: pe.getHours() * 60 + pe.getMinutes()
  };
}

/** Convierte textos tipo "3:00 PM (Atardecer)" o "15:30" a minutos del día; null si es texto libre. */
export function parseHoraMinutos(raw = '') {
  const m = String(raw || '').match(/\b(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i);
  if (!m) return null;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const mer = (m[3] || '').toUpperCase();
  if (mer === 'PM' && hh < 12) hh += 12;
  if (mer === 'AM' && hh === 12) hh = 0;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

export function turnoDisponiblePeru(fechaIso = '', horaTxt = '') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaIso)) return false;
  const pe = ahoraPeru();
  if (fechaIso < pe.iso) return false;
  if (fechaIso > pe.iso) return true;
  const minsTurno = parseHoraMinutos(horaTxt);
  return minsTurno === null ? true : minsTurno > pe.mins + 30;
}

/** Genera un Doc ID corto de 7 caracteres [a-z0-9] (78.3 mil millones de combinaciones uniformes). */
export const generarCodigoReserva = () => wiCodigo(7);

/** Construye enlace directo /reservar?n=xxxxxxx respetando idioma activo. */
export function construirUrlReserva(codigo = '', lang = 'es', origin = '') {
  const base = String(origin || '').replace(/\/+$/, '');
  const code = String(codigo || '').trim().toLowerCase();
  const l = String(lang || 'es').trim().toLowerCase();
  const pref = l && l !== 'es' ? `/${l}` : '';
  return `${base}${pref}/reservar?n=${encodeURIComponent(code)}`;
}

/** Valida en JS los mismos invariantes críticos exigidos por firestore.rules (Fase 4). */
export function validarPayloadReserva(d = {}) {
  const keys = Object.keys(d || {});
  if (!CODIGO_RE.test(String(d.codigo || ''))) return { ok: false, error: 'errSave' };
  if (!Number.isInteger(d.reservaId) || d.reservaId < BASE_RESERVA_ID) return { ok: false, error: 'errSave' };
  if (d.estado !== 'pendiente' || d.correoEnviado !== false || d.activo !== true) return { ok: false, error: 'errSave' };
  if (!Number.isInteger(d.tourId) || d.tourId < TOUR_ID_MIN || d.tourId > TOUR_ID_MAX) return { ok: false, error: 'errSave' };
  if (!Number.isInteger(d.pax) || d.pax < 1 || d.pax > PAX_MAX) return { ok: false, error: 'errDatos' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.fecha || '')) || !String(d.hora || '').trim()) return { ok: false, error: 'errFecha' };
  if (String(d.clienteNombre || '').trim().length < 2) return { ok: false, error: 'errDatos' };
  if (!EMAIL_RE.test(String(d.clienteEmail || '').trim())) return { ok: false, error: 'errDatos' };
  if (String(d.clienteNumero || '').replace(/\D/g, '').length < 6) return { ok: false, error: 'errDatos' };
  if (d.origen !== 'web' && d.origen !== 'portal') return { ok: false, error: 'errSave' };
  if (d.origen === 'web' && d.userId !== 'webuser') return { ok: false, error: 'errSave' };
  if (d.origen === 'portal' && (!d.userId || d.userId === 'webuser')) return { ok: false, error: 'errSave' };
  if (keys.length > MAX_RESERVA_KEYS) return { ok: false, error: 'errSave' };
  if (!REQUIRED_RESERVA_KEYS.every((k) => d[k] !== undefined && d[k] !== null && String(d[k]).trim() !== '')) {
    return { ok: false, error: 'errSave' };
  }
  return { ok: true, keysCount: keys.length };
}

/** Prefetch silencioso de Firebase + Firestore Lite + QR mientras el viajero escribe. */
export function prefetchReservas() {
  getDb().catch(() => {});
  import('firebase/firestore/lite').catch(() => {});
}

export function construirGoogleCalendarUrl({ titulo = '', fecha = '', hora = '', duracion = '', direccion = '', detalle = '' } = {}) {
  const ymd = String(fecha || '').replace(/-/g, '');
  if (!/^\d{8}$/.test(ymd)) return 'https://calendar.google.com/calendar/u/0/r';
  const minsStart = parseHoraMinutos(hora) ?? 15 * 60;
  const durH = Number(String(duracion || '').match(/(\d+)\s*h/i)?.[1] || 4);
  const minsEnd = Math.min(23 * 60 + 55, minsStart + durH * 60);
  const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`;
  const qs = new URLSearchParams({
    action: 'TEMPLATE',
    text: titulo,
    dates: `${ymd}T${fmt(minsStart)}/${ymd}T${fmt(minsEnd)}`,
    ctz: 'America/Lima',
    details: detalle,
    location: direccion
  });
  return `https://calendar.google.com/calendar/render?${qs.toString()}`;
}

/** Lee una reserva por su código corto (?n=n5n1m) respetando privacidad (dueño/staff). */
export async function leerReservaPorCodigo(rawCodigo = '') {
  const codigo = String(rawCodigo || '').trim().toLowerCase();
  if (!CODIGO_RE.test(codigo)) return { ok: false, motivo: 'invalido', codigo };
  try {
    const [db, fsLite] = await Promise.all([getDb(), import('firebase/firestore/lite')]);
    if (!db) return { ok: false, motivo: 'error', codigo };
    await auth?.authStateReady?.().catch(() => {});
    const snap = await fsLite.getDoc(fsLite.doc(db, COLECCION_RESERVAS, codigo));
    if (!snap.exists()) return { ok: false, motivo: 'no_encontrada', codigo };
    return { ok: true, reserva: { ...snap.data(), codigo: snap.id } };
  } catch (err) {
    const code = String(err?.code || '');
    return { ok: false, motivo: code.includes('permission') ? 'privada' : 'error', codigo };
  }
}

export async function crearReservaFirestore(datos = {}) {
  const tourId = Math.trunc(Number(datos.tourId || 0));
  const pax = Math.trunc(Number(datos.pax || 1));
  const fecha = String(datos.fecha || '').trim();
  const hora = String(datos.hora || '').trim();
  const nombre = String(datos.clienteNombre || '').trim().slice(0, 140);
  const email = String(datos.clienteEmail || '').trim().toLowerCase().slice(0, 200);
  const wa = String(datos.clienteNumero || '').trim().slice(0, 35);
  const idioma = String(datos.idioma || 'es').slice(0, 5);
  const direccion = String(datos.direccion || '').trim().slice(0, 220);
  const notas = String(datos.notas || '').trim().slice(0, 600);

  if (!tourId || !datos.tourSlug || !datos.tourTitulo) throw new Error('errSave');
  if (datos.agotado) throw new Error('errAgotado');
  if (!turnoDisponiblePeru(fecha, hora)) throw new Error('errFecha');
  if (nombre.length < 2 || !EMAIL_RE.test(email) || wa.replace(/\D/g, '').length < 6) {
    throw new Error('errDatos');
  }
  if (pax < 1 || pax > PAX_MAX) throw new Error('errDatos');

  const rate = wiRateLimit('reservarTour', 2, 30_000);
  if (!rate.ok) {
    const err = new Error('errRate');
    err.min = rate.min || 1;
    throw err;
  }

  const [db, fsLite] = await Promise.all([
    getDb(),
    import('firebase/firestore/lite')
  ]);
  if (!db) throw new Error('errSave');

  await auth?.authStateReady?.().catch(() => {});
  const uid = auth?.currentUser?.uid || null;
  const codigo = generarCodigoReserva();
  const precio = Number(datos.precio || 0);
  const precioTotal = Number((precio * pax).toFixed(2));
  let docData = null;

  // 1 sola transacción atómica: lee reservas/ajustes (+1 desde 600001) y crea reservas/{codigo}
  await fsLite.runTransaction(db, async (txn) => {
    const ajRef = fsLite.doc(db, COLECCION_RESERVAS, DOC_AJUSTES_RESERVAS);
    const resRef = fsLite.doc(db, COLECCION_RESERVAS, codigo);
    const ajSnap = await txn.get(ajRef);
    const prevId = ajSnap.exists() ? Math.trunc(Number(ajSnap.data()?.ultimoId || BASE_RESERVA_ID - 1)) : BASE_RESERVA_ID - 1;
    const reservaId = Math.max(BASE_RESERVA_ID - 1, prevId) + 1;

    // 23-24 claves camelCase limpias (+ clienteId al confirmar CRM = máx 25, bajo <= 28)
    docData = {
      codigo,
      reservaId,
      tourId,
      tourSlug: String(datos.tourSlug).slice(0, 120),
      tourTitulo: String(datos.tourTitulo).slice(0, 180),
      fecha,
      hora: hora.slice(0, 80),
      pax,
      moneda: datos.moneda === 'pen' ? 'pen' : 'usd',
      precio,
      precioTotal,
      descuento: Math.max(0, Math.trunc(Number(datos.descuento || 0))),
      direccion,
      clienteNombre: nombre,
      clienteEmail: email,
      clienteNumero: wa,
      ...(notas ? { notas } : {}),
      estado: 'pendiente',
      activo: true,
      correoEnviado: false,
      idioma,
      origen: uid ? 'portal' : 'web',
      userId: uid || 'webuser',
      creado: fsLite.serverTimestamp(),
      actualizado: fsLite.serverTimestamp()
    };

    const check = validarPayloadReserva(docData);
    if (!check.ok) throw new Error(check.error || 'errSave');

    if (ajSnap.exists()) {
      txn.update(ajRef, { ultimoId: reservaId, actualizado: fsLite.serverTimestamp() });
    } else {
      txn.set(ajRef, { ultimoId: reservaId, actualizado: fsLite.serverTimestamp() });
    }
    txn.set(resRef, docData);
  });
  try { rate.fail(); } catch {}

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const urlReserva = construirUrlReserva(codigo, idioma, origin);

  agregarAppCheck({ 'Content-Type': 'application/json' })
    .then((headers) =>
      fetch(CORREO_ENDPOINT, {
        method: 'POST',
        headers,
        keepalive: true,
        body: JSON.stringify({
          tipo: 'reserva-tour',
          reserva: { ...docData, urlReserva, creado: undefined, actualizado: undefined }
        })
      })
    )
    .catch(() => {});

  return { id: codigo, urlReserva, ...docData };
}
