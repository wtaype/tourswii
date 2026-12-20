// src/feature/personal/modulos/clientes/crmDb.js
// Capa CRM & Reservas Admin (Firestore runTransaction · clientes 70000001+ · reservas 600001+ · linkweb único)

import { linkweb } from '@wii';
import { getDb } from '@servicios/firebase.js';
import { buildWaUrl } from '@semillas/configurar.js';
import { COLECCION_RESERVAS, generarCodigoReserva } from '@feature/reservar/reservasDb.js';

export const COLECCION_CLIENTES = 'clientes';
export const COLECCION_SMILES = 'smiles';
export const DOC_AJUSTES = 'ajustes';
export const BASE_CLIENTE_ID = 70000001;
export const BASE_RESERVA_ID = 600001;

export const PLANTILLAS_WA_DEF = {
  recordatorio:
    '¡Hola {nombre}! Te recordamos tu tour "{tour}" el {fecha} a las {hora} ({pax} pax). Punto oficial: {punto}. Revisa tu ticket aquí: {enlace}',
  confirmar:
    '¡Hola {nombre}! Tu reserva #{reservaId} ({codigo}) para "{tour}" el {fecha} · {hora} ({pax} pax · {total}) está confirmada. Punto oficial: {punto}. Detalles: {enlace}',
  agradecer:
    '¡Gracias por vivir Huacachina con nosotros, {nombre}! Si disfrutaste "{tour}", nos ayudaría mucho tu reseña aquí: {resenaUrl}'
};

let _fsApi = null;
export const getFsApi = () => (_fsApi ||= import('firebase/firestore/lite'));

export const getBaseUrl = () => String(linkweb || '').trim().replace(/\/+$/, '');

export function construirEnlaceReserva(codigo = '', lang = 'es') {
  const pref = lang && lang !== 'es' ? `/${lang}` : '';
  return `${getBaseUrl()}${pref}/reservar?n=${encodeURIComponent(String(codigo || '').trim().toLowerCase())}`;
}

export function construirEnlaceResena(slug = '', lang = 'es') {
  const pref = lang && lang !== 'es' ? `/${lang}` : '';
  const path = slug ? `/${slug}#resenas` : '/#tours';
  return `${getBaseUrl()}${pref}${path}`;
}

export function renderPlantilla(tpl = '', vars = {}) {
  return String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''));
}

export function fmtTotal(r = {}) {
  return r.moneda === 'pen'
    ? `S/ ${Number(r.precioTotal || 0).toFixed(2)}`
    : `$ ${Number(r.precioTotal || 0).toFixed(2)} USD`;
}

export function normalizarAjustesCrm(raw = {}) {
  const p = raw?.plantillasWa || {};
  return {
    ultimoId: Math.max(BASE_CLIENTE_ID - 1, Math.trunc(Number(raw?.ultimoId || BASE_CLIENTE_ID - 1))),
    plantillasWa: {
      recordatorio: String(p.recordatorio || '').trim() || PLANTILLAS_WA_DEF.recordatorio,
      confirmar: String(p.confirmar || '').trim() || PLANTILLAS_WA_DEF.confirmar,
      agradecer: String(p.agradecer || '').trim() || PLANTILLAS_WA_DEF.agradecer
    }
  };
}

export async function cargarDatosCrm() {
  const [db, fs] = await Promise.all([getDb(), getFsApi()]);
  const [resSnap, cliSnap, ajCliSnap, ajResSnap] = await Promise.all([
    fs.getDocs(fs.query(fs.collection(db, COLECCION_RESERVAS), fs.orderBy('creado', 'desc'), fs.limit(200))),
    fs.getDocs(fs.collection(db, COLECCION_CLIENTES)),
    fs.getDoc(fs.doc(db, COLECCION_CLIENTES, DOC_AJUSTES)),
    fs.getDoc(fs.doc(db, COLECCION_RESERVAS, DOC_AJUSTES))
  ]);

  const reservas = resSnap.docs
    .filter((d) => d.id !== DOC_AJUSTES)
    .map((d) => ({ ...d.data(), codigo: d.id }));

  const clientes = cliSnap.docs
    .filter((d) => d.id !== DOC_AJUSTES && /^7\d{7,}$/.test(d.id))
    .map((d) => ({ ...d.data(), clienteId: Number(d.data()?.clienteId || d.id) }))
    .sort((a, b) => b.clienteId - a.clienteId);

  const ajustesCli = normalizarAjustesCrm(ajCliSnap.exists() ? ajCliSnap.data() : {});
  const ultimoReservaId = ajResSnap.exists()
    ? Math.max(BASE_RESERVA_ID - 1, Math.trunc(Number(ajResSnap.data()?.ultimoId || BASE_RESERVA_ID - 1)))
    : BASE_RESERVA_ID - 1;

  return { reservas, clientes, ajustesCli, ultimoReservaId };
}

function cleanEmail(raw = '') {
  return String(raw || '').trim().toLowerCase().slice(0, 200);
}

/** Crea o edita un cliente en `clientes/70000001+` (nunca toca `smiles`). */
export async function guardarClienteCrm(datos = {}, clientesCache = []) {
  const nombre = String(datos.nombre || '').trim().slice(0, 100);
  const apellidos = String(datos.apellidos || '').trim().slice(0, 100);
  const email = cleanEmail(datos.email);
  const whatsapp = String(datos.whatsapp || '').trim().slice(0, 35);
  const idioma = String(datos.idioma || 'es').slice(0, 5);
  const notas = String(datos.notas || '').trim().slice(0, 500);
  const editId = Math.trunc(Number(datos.clienteId || 0));

  if (nombre.length < 2) throw new Error('Ingresa el nombre del cliente.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Ingresa un correo electrónico válido.');

  const dup = clientesCache.find((c) => cleanEmail(c.email) === email && Number(c.clienteId) !== editId);
  if (dup) throw new Error(`Ese correo ya pertenece al cliente #${dup.clienteId}.`);

  const [db, fs] = await Promise.all([getDb(), getFsApi()]);

  if (editId >= BASE_CLIENTE_ID) {
    const patch = { nombre, apellidos, email, whatsapp, idioma, notas, actualizado: fs.serverTimestamp() };
    await fs.updateDoc(fs.doc(db, COLECCION_CLIENTES, String(editId)), patch);
    return { cliente: { ...(clientesCache.find((c) => c.clienteId === editId) || {}), ...patch, clienteId: editId }, esNuevo: false };
  }

  let nuevoCliente = null;
  await fs.runTransaction(db, async (txn) => {
    const ajRef = fs.doc(db, COLECCION_CLIENTES, DOC_AJUSTES);
    const ajSnap = await txn.get(ajRef);
    const prev = ajSnap.exists() ? Number(ajSnap.data()?.ultimoId || BASE_CLIENTE_ID - 1) : BASE_CLIENTE_ID - 1;
    const nextId = Math.max(BASE_CLIENTE_ID - 1, Math.trunc(prev)) + 1;
    const cliRef = fs.doc(db, COLECCION_CLIENTES, String(nextId));

    nuevoCliente = {
      clienteId: nextId,
      userId: null,
      nombre,
      apellidos,
      email,
      whatsapp,
      idioma,
      notas,
      reservasCount: 0,
      ultimaReserva: '',
      creado: fs.serverTimestamp(),
      actualizado: fs.serverTimestamp()
    };

    txn.set(ajRef, { ultimoId: nextId, actualizado: fs.serverTimestamp() }, { merge: true });
    txn.set(cliRef, nuevoCliente);
  });

  return { cliente: { ...nuevoCliente, creado: new Date().toISOString() }, esNuevo: true };
}

/** Transacción atómica al confirmar reserva: asigna `reservaId 600001+`, crea/reutiliza `clientes/70000001+` y vincula `smiles/{uid}` si aplica. */
export async function confirmarReservaConCrm(reserva = {}, clientesCache = []) {
  const codigo = String(reserva?.codigo || '').trim();
  if (!codigo) throw new Error('Código de reserva inválido.');

  const email = cleanEmail(reserva.clienteEmail);
  const existente = email ? clientesCache.find((c) => cleanEmail(c.email) === email) : null;
  const uidPortal = reserva.userId && reserva.userId !== 'webuser' ? String(reserva.userId) : null;

  const [db, fs] = await Promise.all([getDb(), getFsApi()]);
  let resultado = null;

  await fs.runTransaction(db, async (txn) => {
    const resRef = fs.doc(db, COLECCION_RESERVAS, codigo);
    const ajResRef = fs.doc(db, COLECCION_RESERVAS, DOC_AJUSTES);
    const ajCliRef = fs.doc(db, COLECCION_CLIENTES, DOC_AJUSTES);
    const cliExistRef = existente ? fs.doc(db, COLECCION_CLIENTES, String(existente.clienteId)) : null;
    const smileRef = uidPortal ? fs.doc(db, COLECCION_SMILES, uidPortal) : null;

    // 1. TODAS las lecturas primero (regla estricta de Firestore runTransaction)
    const [resSnap, ajResSnap, ajCliSnap, cliExistSnap, smileSnap] = await Promise.all([
      txn.get(resRef),
      txn.get(ajResRef),
      txn.get(ajCliRef),
      cliExistRef ? txn.get(cliExistRef) : Promise.resolve(null),
      smileRef ? txn.get(smileRef) : Promise.resolve(null)
    ]);

    if (!resSnap.exists()) throw new Error(`La reserva ${codigo} ya no existe.`);
    const resData = resSnap.data();

    let reservaId = Math.trunc(Number(resData.reservaId || 0));
    let incRes = false;
    if (reservaId < BASE_RESERVA_ID) {
      const prevRes = ajResSnap.exists() ? Number(ajResSnap.data()?.ultimoId || BASE_RESERVA_ID - 1) : BASE_RESERVA_ID - 1;
      reservaId = Math.max(BASE_RESERVA_ID - 1, Math.trunc(prevRes)) + 1;
      incRes = true;
    }

    let clienteId = Math.trunc(Number(resData.clienteId || 0));
    let clienteOut = null;
    let incCli = false;
    const prevEstado = String(resData.estado || 'pendiente');

    if (clienteId >= BASE_CLIENTE_ID && cliExistSnap?.exists() && Number(cliExistSnap.id) === clienteId) {
      const prev = cliExistSnap.data();
      clienteOut = { ...prev, clienteId };
    } else if (cliExistSnap?.exists()) {
      const prev = cliExistSnap.data();
      clienteId = Number(cliExistSnap.id);
      const count = Number(prev.reservasCount || 0) + (prevEstado === 'pendiente' ? 1 : 0);
      const patchCli = {
        reservasCount: count,
        ultimaReserva: resData.fecha || prev.ultimaReserva || '',
        whatsapp: prev.whatsapp || resData.clienteNumero || '',
        userId: prev.userId || uidPortal || null,
        actualizado: fs.serverTimestamp()
      };
      txn.update(cliExistRef, patchCli);
      clienteOut = { ...prev, ...patchCli, clienteId };
    } else {
      const prevCli = ajCliSnap.exists() ? Number(ajCliSnap.data()?.ultimoId || BASE_CLIENTE_ID - 1) : BASE_CLIENTE_ID - 1;
      clienteId = Math.max(BASE_CLIENTE_ID - 1, Math.trunc(prevCli)) + 1;
      incCli = true;
      const partes = String(resData.clienteNombre || '').trim().split(/\s+/).filter(Boolean);
      const nuevoCli = {
        clienteId,
        userId: uidPortal,
        nombre: partes[0] || String(resData.clienteNombre || 'Viajero'),
        apellidos: partes.slice(1).join(' '),
        email,
        whatsapp: String(resData.clienteNumero || ''),
        idioma: String(resData.idioma || 'es').slice(0, 5),
        notas: '',
        reservasCount: 1,
        ultimaReserva: resData.fecha || '',
        creado: fs.serverTimestamp(),
        actualizado: fs.serverTimestamp()
      };
      txn.set(fs.doc(db, COLECCION_CLIENTES, String(clienteId)), nuevoCli);
      clienteOut = nuevoCli;
    }

    // 2. Escrituras atómicas
    if (incRes) txn.set(ajResRef, { ultimoId: reservaId, actualizado: fs.serverTimestamp() }, { merge: true });
    if (incCli) txn.set(ajCliRef, { ultimoId: clienteId, actualizado: fs.serverTimestamp() }, { merge: true });

    txn.update(resRef, {
      estado: 'confirmada',
      reservaId,
      clienteId,
      actualizado: fs.serverTimestamp()
    });

    if (smileRef && smileSnap?.exists()) {
      txn.update(smileRef, { clienteId, actualizado: fs.serverTimestamp() });
    }

    resultado = {
      reserva: { ...resData, codigo, estado: 'confirmada', reservaId, clienteId },
      cliente: clienteOut,
      esNuevoCliente: incCli,
      ultimoReservaId: incRes ? reservaId : null,
      ultimoClienteId: incCli ? clienteId : null
    };
  });

  return resultado;
}

/** Crea una reserva confirmada manualmente desde el panel (Doc ID 7 chars + #600001+ + cliente 70000001+). */
export async function crearReservaManualCrm(datos = {}, clientesCache = []) {
  const tourId = Math.trunc(Number(datos.tourId || 0));
  const pax = Math.max(1, Math.min(40, Math.trunc(Number(datos.pax || 1))));
  const nombre = String(datos.clienteNombre || '').trim().slice(0, 140);
  const email = cleanEmail(datos.clienteEmail);
  const whatsapp = String(datos.clienteNumero || '').trim().slice(0, 35);
  const fecha = String(datos.fecha || '').trim();
  const hora = String(datos.hora || '').trim();

  if (!tourId || !datos.tourTitulo) throw new Error('Selecciona un tour.');
  if (nombre.length < 2) throw new Error('Ingresa el nombre del viajero.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Ingresa un correo electrónico válido.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !hora) throw new Error('Elige fecha y turno.');

  const [db, fs] = await Promise.all([getDb(), getFsApi()]);
  const codigo = generarCodigoReserva();
  const existente = clientesCache.find((c) => cleanEmail(c.email) === email);
  const precio = Number(datos.precio || 0);
  const precioTotal = Number((precio * pax).toFixed(2));
  const notas = String(datos.notas || '').trim().slice(0, 600);
  let resultado = null;

  await fs.runTransaction(db, async (txn) => {
    const resRef = fs.doc(db, COLECCION_RESERVAS, codigo);
    const ajResRef = fs.doc(db, COLECCION_RESERVAS, DOC_AJUSTES);
    const ajCliRef = fs.doc(db, COLECCION_CLIENTES, DOC_AJUSTES);
    const cliExistRef = existente ? fs.doc(db, COLECCION_CLIENTES, String(existente.clienteId)) : null;

    const [ajResSnap, ajCliSnap, cliExistSnap] = await Promise.all([
      txn.get(ajResRef),
      txn.get(ajCliRef),
      cliExistRef ? txn.get(cliExistRef) : Promise.resolve(null)
    ]);

    const prevRes = ajResSnap.exists() ? Number(ajResSnap.data()?.ultimoId || BASE_RESERVA_ID - 1) : BASE_RESERVA_ID - 1;
    const reservaId = Math.max(BASE_RESERVA_ID - 1, Math.trunc(prevRes)) + 1;

    let clienteId = 0;
    let clienteOut = null;
    let incCli = false;

    if (cliExistSnap?.exists()) {
      const prev = cliExistSnap.data();
      clienteId = Number(cliExistSnap.id);
      const patchCli = {
        reservasCount: Number(prev.reservasCount || 0) + 1,
        ultimaReserva: fecha,
        whatsapp: prev.whatsapp || whatsapp,
        actualizado: fs.serverTimestamp()
      };
      txn.update(cliExistRef, patchCli);
      clienteOut = { ...prev, ...patchCli, clienteId };
    } else {
      const prevCli = ajCliSnap.exists() ? Number(ajCliSnap.data()?.ultimoId || BASE_CLIENTE_ID - 1) : BASE_CLIENTE_ID - 1;
      clienteId = Math.max(BASE_CLIENTE_ID - 1, Math.trunc(prevCli)) + 1;
      incCli = true;
      const partes = nombre.split(/\s+/).filter(Boolean);
      const nuevoCli = {
        clienteId,
        userId: null,
        nombre: partes[0] || nombre,
        apellidos: partes.slice(1).join(' '),
        email,
        whatsapp,
        idioma: String(datos.idioma || 'es').slice(0, 5),
        notas: '',
        reservasCount: 1,
        ultimaReserva: fecha,
        creado: fs.serverTimestamp(),
        actualizado: fs.serverTimestamp()
      };
      txn.set(fs.doc(db, COLECCION_CLIENTES, String(clienteId)), nuevoCli);
      clienteOut = nuevoCli;
    }

    const docRes = {
      codigo,
      reservaId,
      clienteId,
      tourId,
      tourSlug: String(datos.tourSlug || '').slice(0, 120),
      tourTitulo: String(datos.tourTitulo || '').slice(0, 180),
      fecha,
      hora: hora.slice(0, 80),
      pax,
      moneda: datos.moneda === 'pen' ? 'pen' : 'usd',
      precio,
      precioTotal,
      descuento: 0,
      direccion: String(datos.direccion || '').slice(0, 220),
      clienteNombre: nombre,
      clienteEmail: email,
      clienteNumero: whatsapp,
      ...(notas ? { notas } : {}),
      estado: 'confirmada',
      activo: true,
      correoEnviado: false,
      idioma: String(datos.idioma || 'es').slice(0, 5),
      origen: 'panel',
      userId: existente?.userId || 'panel',
      creado: fs.serverTimestamp(),
      actualizado: fs.serverTimestamp()
    };

    txn.set(ajResRef, { ultimoId: reservaId, actualizado: fs.serverTimestamp() }, { merge: true });
    if (incCli) txn.set(ajCliRef, { ultimoId: clienteId, actualizado: fs.serverTimestamp() }, { merge: true });
    txn.set(resRef, docRes);

    resultado = {
      reserva: { ...docRes, creado: new Date().toISOString() },
      cliente: clienteOut,
      esNuevoCliente: incCli,
      ultimoReservaId: reservaId,
      ultimoClienteId: incCli ? clienteId : null
    };
  });

  return resultado;
}

export async function guardarAjustesCrm(plantillasWa = {}) {
  const [db, fs] = await Promise.all([getDb(), getFsApi()]);
  const clean = {
    recordatorio: String(plantillasWa.recordatorio || '').trim() || PLANTILLAS_WA_DEF.recordatorio,
    confirmar: String(plantillasWa.confirmar || '').trim() || PLANTILLAS_WA_DEF.confirmar,
    agradecer: String(plantillasWa.agradecer || '').trim() || PLANTILLAS_WA_DEF.agradecer
  };
  await fs.setDoc(
    fs.doc(db, COLECCION_CLIENTES, DOC_AJUSTES),
    { plantillasWa: clean, actualizado: fs.serverTimestamp() },
    { merge: true }
  );
  return clean;
}

export async function eliminarClienteCrm(clienteId) {
  const id = Math.trunc(Number(clienteId || 0));
  if (id < BASE_CLIENTE_ID) throw new Error('ID de cliente inválido.');
  const [db, fs] = await Promise.all([getDb(), getFsApi()]);
  await fs.deleteDoc(fs.doc(db, COLECCION_CLIENTES, String(id)));
}

export function prepararMensajeWa({ plantilla = '', vars = null, telefono = '' }) {
  const texto = (vars && Object.keys(vars).length ? renderPlantilla(plantilla, vars) : String(plantilla || '')).trim();
  const url = buildWaUrl(texto, telefono);
  return { texto, url };
}

/** Exporta reservas visibles a CSV compatible con Excel (UTF-8 con BOM). */
export function exportarReservasCsv(lista = []) {
  const cols = ['codigo', 'reservaId', 'clienteId', 'estado', 'activo', 'fecha', 'hora', 'tourId', 'tourTitulo', 'pax', 'moneda', 'precio', 'precioTotal', 'descuento', 'direccion', 'clienteNombre', 'clienteEmail', 'clienteNumero', 'notas'];
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [cols.join(','), ...lista.map((r) => cols.map((c) => q(r[c])).join(','))];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `reservas-tourswii-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
}
