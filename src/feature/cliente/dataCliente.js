// src/feature/cliente/dataCliente.js
// Capa Privada Firestore del Portal del Viajero (smiles · clientes · reservas — 0 colecciones nuevas, 0 índices compuestos)
import { auth, getDb } from '@servicios/firebase.js';
import { getls, savels } from '@widev/storage.js';
import { ahoraPeru } from '@feature/reservar/reservasDb.js';
import { COLECCION_USUARIOS } from '@feature/auth/sesion.js';
import { avatar as calcIniciales } from '@widev/nombre.js';
import { getCliLang } from './idioma.js';

const COLECCION_RESERVAS = 'reservas';
const COLECCION_CLIENTES = 'clientes';
const CACHE_TTL_MS = 5 * 60 * 1000;
const cacheKey = (uid) => `tw_cli_portal_${uid}`;

let _fsApi = null;
const getFs = () => (_fsApi ||= import('firebase/firestore/lite'));

const tsToIso = (v) => {
  if (!v) return '';
  if (typeof v === 'string') return v;
  if (typeof v?.toDate === 'function') return v.toDate().toISOString();
  if (typeof v?.seconds === 'number') return new Date(v.seconds * 1000).toISOString();
  return '';
};

const normReserva = (id, raw = {}) => ({
  ...raw,
  codigo: String(raw.codigo || id || '').toLowerCase(),
  estado: String(raw.estado || 'pendiente').toLowerCase(),
  creadoIso: tsToIso(raw.creado)
});

export function ordenarReservasViajero(lista = []) {
  const hoy = ahoraPeru().iso;
  return [...lista].sort((a, b) => {
    const aFut = a.estado !== 'completada' && String(a.fecha || '') >= hoy;
    const bFut = b.estado !== 'completada' && String(b.fecha || '') >= hoy;
    if (aFut !== bFut) return aFut ? -1 : 1;
    if (aFut && bFut) return String(a.fecha || '').localeCompare(String(b.fecha || ''));
    return String(b.fecha || b.creadoIso || '').localeCompare(String(a.fecha || a.creadoIso || ''));
  });
}

export function diasHasta(fechaIso = '') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fechaIso || ''))) return null;
  const hoy = ahoraPeru().iso;
  const [y1, m1, d1] = hoy.split('-').map(Number);
  const [y2, m2, d2] = fechaIso.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

async function vincularClienteCrm(db, fs, user) {
  const snap = await fs.getDocs(fs.query(fs.collection(db, COLECCION_CLIENTES), fs.where('userId', '==', user.uid)));
  if (!snap.empty) return { clienteId: Number(snap.docs[0].data()?.clienteId || snap.docs[0].id) || null };
  if (!user.emailVerified || !user.email) return { clienteId: null };
  const libres = await fs.getDocs(fs.query(
    fs.collection(db, COLECCION_CLIENTES),
    fs.where('userId', '==', null),
    fs.where('email', '==', user.email.toLowerCase())
  ));
  if (libres.size !== 1) return { clienteId: null };
  const ref = libres.docs[0].ref;
  try {
    await fs.runTransaction(db, async (tx) => {
      const f = await tx.get(ref);
      if (f.exists() && f.data()?.userId === null) tx.update(ref, { userId: user.uid });
    });
    return { clienteId: Number(libres.docs[0].id) || null };
  } catch {
    return { clienteId: null };
  }
}

export function leerPortalLocal(uid) {
  if (!uid) return null;
  return getls(cacheKey(uid))?.datos || null;
}

export async function cargarPortalCliente(uid, forzar = false) {
  const vacio = { uid: uid || '', perfil: null, clienteId: null, emailVerified: false, isGoogle: false, reservas: [] };
  if (!uid) return vacio;

  if (!forzar) {
    const cached = getls(cacheKey(uid));
    if (cached?.ts && Date.now() - cached.ts < CACHE_TTL_MS && cached.datos) return cached.datos;
  }

  try {
    const [db, fs] = await Promise.all([getDb(), getFs()]);
    if (!db) return leerPortalLocal(uid) || vacio;
    await auth?.authStateReady?.().catch(() => {});
    const user = auth?.currentUser;
    if (!user || user.uid !== uid) return leerPortalLocal(uid) || vacio;

    const emailLower = String(user.email || '').trim().toLowerCase();
    const isGoogle = (user.providerData || []).some((p) => p?.providerId === 'google.com');

    const [smileRes, resUidRes, resMailRes, crmRes] = await Promise.allSettled([
      fs.getDoc(fs.doc(db, COLECCION_USUARIOS, uid)),
      fs.getDocs(fs.query(fs.collection(db, COLECCION_RESERVAS), fs.where('userId', '==', uid))),
      user.emailVerified && emailLower
        ? fs.getDocs(fs.query(fs.collection(db, COLECCION_RESERVAS), fs.where('clienteEmail', '==', emailLower)))
        : Promise.resolve(null),
      vincularClienteCrm(db, fs, user)
    ]);

    const smileData = smileRes.status === 'fulfilled' && smileRes.value?.exists() ? smileRes.value.data() : {};
    const mapRes = new Map();
    for (const r of [resUidRes, resMailRes]) {
      if (r.status !== 'fulfilled' || !r.value?.docs) continue;
      for (const docSnap of r.value.docs) {
        if (docSnap.id === 'ajustes') continue;
        mapRes.set(docSnap.id, normReserva(docSnap.id, docSnap.data()));
      }
    }

    const clienteId = smileData.clienteId ?? (crmRes.status === 'fulfilled' ? crmRes.value?.clienteId : null) ?? null;
    const datos = {
      uid,
      clienteId,
      emailVerified: Boolean(user.emailVerified),
      isGoogle,
      perfil: {
        uid,
        email: user.email || smileData.email || '',
        nombre: smileData.nombre || '',
        apellidos: smileData.apellidos || '',
        usuario: smileData.usuario || '',
        whatsapp: smileData.whatsapp || '',
        idioma: smileData.idioma || 'es',
        avatar: smileData.avatar || user.photoURL || '/smile.avif',
        rol: smileData.rol || 'cliente'
      },
      reservas: ordenarReservasViajero([...mapRes.values()])
    };

    savels(cacheKey(uid), { ts: Date.now(), datos }, 1);
    return datos;
  } catch (err) {
    console.warn('[dataCliente]', err?.message || err);
    return leerPortalLocal(uid) || vacio;
  }
}

export async function guardarPerfilCliente(uid, cambios = {}) {
  if (!uid) throw new Error('Sesión no disponible.');
  const [db, fs] = await Promise.all([getDb(), getFs()]);
  const nombre = String(cambios.nombre || '').trim().slice(0, 80);
  const apellidos = String(cambios.apellidos || '').trim().slice(0, 80);
  const usuario = String(cambios.usuario || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  const whatsapp = String(cambios.whatsapp || '').trim().slice(0, 35);
  const idioma = getCliLang(cambios.idioma || 'es');
  const avatar = String(cambios.avatar || '').trim().slice(0, 300) || '/smile.avif';

  const patch = {
    nombre,
    apellidos,
    ...(usuario ? { usuario } : {}),
    whatsapp,
    idioma,
    avatar,
    iniciales: calcIniciales(`${nombre} ${apellidos}`.trim() || usuario || 'V'),
    actualizado: fs.serverTimestamp()
  };

  await fs.updateDoc(fs.doc(db, COLECCION_USUARIOS, uid), patch);

  const prev = getls('wismile') || {};
  const nextSmile = { ...prev, nombre, apellidos, ...(usuario ? { usuario } : {}), whatsapp, idioma, avatar, iniciales: patch.iniciales };
  savels('wismile', nextSmile, 12);
  window.dispatchEvent(new CustomEvent('wi-auth-cambio', { detail: nextSmile }));

  const cached = getls(cacheKey(uid));
  if (cached?.datos) {
    savels(cacheKey(uid), {
      ts: Date.now(),
      datos: { ...cached.datos, perfil: { ...(cached.datos.perfil || {}), nombre, apellidos, usuario, whatsapp, idioma, avatar } }
    }, 1);
  }
  return nextSmile;
}

export async function reenviarVerificacionCorreo() {
  await auth?.authStateReady?.().catch(() => {});
  if (!auth?.currentUser) throw new Error('Inicia sesión nuevamente.');
  const { sendEmailVerification } = await import('firebase/auth');
  await sendEmailVerification(auth.currentUser);
  return true;
}

export async function cambiarPasswordCliente(actual, nueva) {
  if (!nueva || nueva.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
  await auth?.authStateReady?.().catch(() => {});
  const user = auth?.currentUser;
  if (!user || !user.email) throw new Error('Sesión expirada. Inicia sesión nuevamente.');
  const { EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await import('firebase/auth');
  const cred = EmailAuthProvider.credential(user.email, actual);
  await reauthenticateWithCredential(user, cred);
  await updatePassword(user, nueva);
  return true;
}
