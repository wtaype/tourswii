// src/feature/auth/sesion.js
// 🔐 Gestor de sesión local ('wismile') y perfil limpio en colección Firestore 'smiles'
// Imports directos a @widev/*.js (cero barril @widev)

import { getls, savels, removels } from '@widev/storage.js';
import { Mensaje } from '@widev/mensajes.js';
import { cerrarTodos } from '@widev/modales.js';
import { avatar as calcIniciales } from '@widev/nombre.js';
import { getIdioma, buildRuta } from '@idioma';
import { loadAuth, loadDb } from './firebaseLoader.js';

export const COLECCION_USUARIOS = 'smiles';
export const HORAS_SESION_CORTA = 12;
const ALIAS_CACHE_KEY = 'tw_alias';
const KEEP_KEYS = ['witema', 'wimoneda', 'wiSmart', 'cookiesPrivacidad', ALIAS_CACHE_KEY];

export const ROL_PATH = {
  personal: '/personal',
  gestor: '/personal',
  admin: '/personal'
};

export const leerAliasLocal = (usuario) => {
  if (!usuario) return '';
  const map = getls(ALIAS_CACHE_KEY);
  return map && typeof map === 'object' ? (map[usuario] || '') : '';
};

export const guardarAliasLocal = (usuario, email) => {
  if (!usuario || !email) return;
  const prev = getls(ALIAS_CACHE_KEY);
  const next = prev && typeof prev === 'object' ? { ...prev } : {};
  if (next[usuario] === email) return;
  next[usuario] = email;
  savels(ALIAS_CACHE_KEY, next, null);
};

export const limpiarAliasLocal = (usuario) => {
  if (!usuario) return;
  const prev = getls(ALIAS_CACHE_KEY);
  if (!prev || typeof prev !== 'object' || !(usuario in prev)) return;
  const next = { ...prev };
  delete next[usuario];
  savels(ALIAS_CACHE_KEY, next, null);
};

const bus = new Set();

if (typeof window !== 'undefined') {
  document.addEventListener('astro:before-preparation', () => bus.clear());
}

export const wiAuth = {
  get user() {
    return getls('wismile');
  },

  on(fn) {
    if (typeof fn !== 'function') return () => {};
    bus.add(fn);
    const u = this.user;
    if (u) {
      try { fn(u); } catch (e) { console.error('[wiAuth init]', e); }
    }
    return () => bus.delete(fn);
  },

  emit(wi) {
    bus.forEach((fn) => {
      try { fn(wi); } catch (e) { console.error('[wiAuth emit]', e); }
    });
  },

  login(wi, h = HORAS_SESION_CORTA, keep = []) {
    removels.except([...KEEP_KEYS, ...keep]);
    savels('wismile', wi, h);
    guardarAliasLocal(wi?.usuario, wi?.email);
    this.emit(wi);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wi-auth-cambio', { detail: wi }));
    }
  },

  logout(keep = []) {
    removels.except([...KEEP_KEYS, ...keep]);
    this.emit(null);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wi-auth-cambio', { detail: null }));
    }
  }
};

function _actualizarTimestamp(uid) {
  if (!uid) return;
  loadDb()
    .then(({ db, doc, updateDoc, serverTimestamp }) =>
      updateDoc(doc(db, COLECCION_USUARIOS, uid), { actualizado: serverTimestamp() }).catch(() => {})
    )
    .catch(() => {});
}

export function buildSmileProfile(user, extra = {}, smileId = '') {
  const email = user?.email || extra.email || '';
  const emailPrefix = email ? email.split('@')[0] : 'viajero';
  const partes = (user?.displayName || '').trim().split(/\s+/).filter(Boolean);
  const nombre = extra.nombre || partes[0] || emailPrefix;
  const apellidos = extra.apellidos || partes.slice(1).join(' ');
  const usuario = (extra.usuario || emailPrefix).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const langActual = typeof window !== 'undefined' ? getIdioma(window.location.pathname) : 'es';

  return {
    uid: user?.uid || '',
    smileId: smileId || extra.smileId || '',
    email,
    usuario,
    nombre,
    apellidos,
    avatar: user?.photoURL || extra.avatar || '/smile.avif',
    iniciales: extra.iniciales || calcIniciales(`${nombre} ${apellidos}`.trim() || usuario),
    idioma: extra.idioma || langActual,
    rol: extra.rol || 'cliente',
    estado: extra.estado || 'activo',
    origen: extra.origen || 'correo',
    terminos: true,
    terminosFecha: new Date().toISOString()
  };
}

export const entrar = (wi, recordar = true, saludo = '') => {
  const horas = recordar === true || recordar === 'true' ? null : HORAS_SESION_CORTA;
  wiAuth.login(wi, horas);

  const modal = document.getElementById('wi_auth_modal');
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => modal.remove(), 180);
  }
  cerrarTodos();

  if (saludo) Mensaje(`${saludo} ${wi?.nombre || wi?.usuario || ''}`.trim(), 'success');
  _actualizarTimestamp(wi?.uid);

  const rolDestino = ROL_PATH[wi?.rol];
  const redirect = new URLSearchParams(window.location.search).get('redirect');
  const enLoginPage = window.location.pathname.includes('/login');

  if (redirect || rolDestino) {
    setTimeout(() => {
      window.location.href = redirect || rolDestino;
    }, 180);
  } else if (enLoginPage) {
    setTimeout(() => {
      window.location.href = buildRuta('/', getIdioma(window.location.pathname));
    }, 180);
  }
};

export const salir = async (keep = []) => {
  try {
    const { auth, signOut } = await loadAuth();
    await signOut(auth);
  } catch (e) {
    console.warn('[auth salir]', e);
  }
  wiAuth.logout(keep);
  if (window.location.pathname.startsWith('/personal') || window.location.pathname.startsWith('/cliente')) {
    window.location.replace('/');
  }
};
