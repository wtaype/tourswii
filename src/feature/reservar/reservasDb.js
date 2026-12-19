// src/feature/reservar/reservasDb.js
// Capa Privada de Reservas (Firestore `reservas` + App Check Enforced + Horario Perú UTC-5 + Google Calendar)

import { auth, getDb, agregarAppCheck } from '@servicios/firebase.js';
import { wiRateLimit } from '@widev/ratelimit.js';

export const COLECCION_RESERVAS = 'reservas';
const CORREO_ENDPOINT = (import.meta.env.PUBLIC_CORREO_WORKER || '').trim().replace(/\/+$/, '') || '/api/correo';
const PERU_OFFSET_MS = -5 * 3600000;
const CODIGO_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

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

export function generarCodigoReserva(tourId = 50001) {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const sufijo = Array.from(bytes, (b) => CODIGO_CHARS[b % CODIGO_CHARS.length]).join('');
  return `TW-${Math.trunc(Number(tourId) || 50001)}-${sufijo}`;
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

export async function crearReservaFirestore(datos = {}) {
  const tourId = Math.trunc(Number(datos.tourId || 0));
  const pax = Math.trunc(Number(datos.pax || 1));
  const fecha = String(datos.fecha || '').trim();
  const hora = String(datos.hora || '').trim();
  const nombre = String(datos.clienteNombre || '').trim().slice(0, 140);
  const email = String(datos.clienteEmail || '').trim().slice(0, 200);
  const wa = String(datos.clienteWhatsapp || '').trim().slice(0, 35);
  const recojoTipo = datos.recojoTipo === 'hotel' ? 'hotel' : 'encuentro';
  const recojoDetalle = String(datos.recojoDetalle || '').trim().slice(0, 240);

  if (!tourId || !datos.tourSlug || !datos.tourTitulo) throw new Error('errSave');
  if (datos.agotado) throw new Error('errAgotado');
  if (!turnoDisponiblePeru(fecha, hora)) throw new Error('errFecha');
  if (!nombre || nombre.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || wa.replace(/\D/g, '').length < 6) {
    throw new Error('errDatos');
  }
  if (recojoTipo === 'hotel' && recojoDetalle.length < 2) throw new Error('errHotel');
  if (pax < 1 || pax > 60) throw new Error('errDatos');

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
  const codigo = generarCodigoReserva(tourId);
  const precioUnitario = Number(datos.precioUnitario || 0);
  const totalEstimado = Number((precioUnitario * pax).toFixed(2));

  const docData = {
    codigo,
    tourId,
    tourSlug: String(datos.tourSlug).slice(0, 120),
    tourTitulo: String(datos.tourTitulo).slice(0, 180),
    fecha,
    hora: hora.slice(0, 80),
    pax,
    moneda: datos.moneda === 'pen' ? 'pen' : 'usd',
    precioUnitario,
    totalEstimado,
    ahorroOtaPct: Math.max(0, Math.trunc(Number(datos.ahorroOtaPct || 0))),
    puntoEncuentro: String(datos.puntoEncuentro || '').slice(0, 220),
    recojoTipo,
    recojoDetalle: recojoTipo === 'hotel' ? recojoDetalle : String(datos.puntoEncuentro || '').slice(0, 220),
    clienteNombre: nombre,
    clienteEmail: email,
    clienteWhatsapp: wa,
    notas: String(datos.notas || '').trim().slice(0, 600),
    estado: 'pendiente',
    correoEnviado: false,
    idioma: String(datos.idioma || 'es').slice(0, 5),
    origen: uid ? 'portal' : 'web',
    userId: uid || 'webuser',
    creado: fsLite.serverTimestamp(),
    actualizado: fsLite.serverTimestamp()
  };

  await fsLite.setDoc(fsLite.doc(db, COLECCION_RESERVAS, codigo), docData);
  try { rate.fail(); } catch {}

  agregarAppCheck({ 'Content-Type': 'application/json' })
    .then((headers) =>
      fetch(CORREO_ENDPOINT, {
        method: 'POST',
        headers,
        keepalive: true,
        body: JSON.stringify({ tipo: 'reserva-tour', reserva: { ...docData, creado: undefined, actualizado: undefined } })
      })
    )
    .catch(() => {});

  return { id: codigo, ...docData };
}
