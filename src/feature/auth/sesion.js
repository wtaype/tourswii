// src/feature/auth/sesion.js
// Gestor unificado del ciclo de vida de la sesión, bus de eventos reactivo y guards de seguridad
// Local-First con TTL de 144 horas y carga diferida de Firebase Auth

import { getls, savels, removels, Mensaje, cerrarTodos } from '@widev';

export const ROL_PATH = {
  cliente: '/cliente',
  personal: '/personal',
  gestor: '/personal',
  admin: '/personal'
};

const COLECCION_USUARIOS = 'smiles';
const bus = new Set();

if (typeof window !== 'undefined') {
  document.addEventListener('astro:before-preparation', () => { bus.clear(); });
}

export const wiAuth = {
  get user() { return getls('wismile'); },

  on(fn) {
    if (typeof fn !== 'function') return () => {};
    bus.add(fn);
    const u = this.user;
    if (u) { try { fn(u); } catch (e) { console.error('wiAuth init:', e); } }
    return () => bus.delete(fn);
  },

  emit(wi) {
    bus.forEach(fn => { try { fn(wi); } catch (e) { console.error('wiAuth emit:', e); } });
  },

  login(wi, h = 144, keep = []) {
    try {
      localStorage.removeItem('wi_theme_cliente');
    } catch {}
    removels.except(['witema', 'cookiesPrivacidad', 'wiSmart', ...keep]);
    savels('wismile', wi, h);
    this.emit(wi);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wi-auth-cambio', { detail: wi }));
    }
  },

  logout(keep = []) {
    try {
      localStorage.removeItem('wi_theme_cliente');
    } catch {}
    removels.except(['witema', 'cookiesPrivacidad', 'wiSmart', ...keep]);
    this.emit(null);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wi-auth-cambio', { detail: null }));
    }
  }
};

// Fire-and-forget: actualiza timestamp en Firestore sin bloquear el redirect
const _actualizarTimestamp = (uid) => {
  if (!uid) return;
  Promise.all([
    import('@servicios/firebase.js'),
    import('firebase/firestore')
  ]).then(([{ db }, { doc, updateDoc, serverTimestamp }]) =>
    updateDoc(doc(db, COLECCION_USUARIOS, uid), { actualizado: serverTimestamp() }).catch(() => {})
  ).catch(() => {});
};

// Redirección y bienvenida al ingresar — soporta recordar sesión (infinito vs 144h)
export const entrar = (wi, recordar = true) => {
  // recordar = true -> null (sesión permanente/infinita en LocalStorage)
  // recordar = false -> 144 (expiración estricta de 6 días)
  const horas = (recordar === true || recordar === 'true') ? null : 144;
  wiAuth.login(wi, horas, ['wiSmart', 'cookiesPrivacidad']);

  const modal = document.querySelector('#wi_auth_modal.active') || document.querySelector('#modalLogin');
  if (modal) cerrarTodos();

  Mensaje(`<i class="fa-solid fa-hand-wave"></i> ¡Bienvenido, ${wi?.nombre || wi?.usuario || 'Usuario'}!`, 'success');

  _actualizarTimestamp(wi?.uid);

  setTimeout(() => {
    const dest = new URLSearchParams(window.location.search).get('redirect') || ROL_PATH[wi?.rol] || '/';
    window.location.href = dest;
  }, 150);
};

// Cierre de sesión seguro
export const salir = async (keep = []) => {
  try {
    const { auth } = await import('@servicios/firebase.js');
    const { signOut } = await import('firebase/auth');
    await signOut(auth);
  } catch (e) {
    console.warn('Error al cerrar sesión:', e);
  }
  wiAuth.logout(keep);
  window.location.replace('/');
};

// Sincroniza el perfil del usuario con Firestore y actualiza localStorage
// Auto-healing automático: si el usuario existe en Auth pero no en Firestore, se autogenera en 0ms
export const sincronizarSmile = async (user, extraData = {}) => {
  if (!user?.uid) return null;
  const { db } = await import('@servicios/firebase.js');
  const { doc, getDoc, setDoc, updateDoc, serverTimestamp } = await import('firebase/firestore');

  const docRef = doc(db, COLECCION_USUARIOS, user.uid);
  let docSnap = null;
  try { docSnap = await getDoc(docRef); } catch (e) { console.warn('Firestore offline:', e); }

  const imgEmail = '/smile.avif';
  const { avatar: calcIniciales } = await import('@widev');

  const direccionBase = {
    linea1: '',
    linea2: '',
    ciudad: '',
    estado: '',
    zipCode: '',
    pais: '',
    paisNombre: ''
  };

  let smileData;
  if (docSnap?.exists()) {
    const ex = docSnap.data();
    const rawAv = user.photoURL || extraData.avatar || ex.avatar;
    const avatar = (!rawAv || rawAv.includes('smile.webp')) ? imgEmail : rawAv;
    const rolFinal = ex.rol || extraData.rol || 'cliente';
    const iniciales = extraData.iniciales || ex.iniciales || calcIniciales(ex.nombre || user.displayName || ex.usuario || '');

    const direccionesValidas = (ex.direcciones && typeof ex.direcciones === 'object' && !Array.isArray(ex.direcciones))
      ? ex.direcciones
      : {
          ...direccionBase,
          linea1: (Array.isArray(ex.direcciones) && ex.direcciones[0]?.calle) || ex.direccion || '',
          ciudad: (Array.isArray(ex.direcciones) && ex.direcciones[0]?.distrito) || ''
        };

    smileData = {
      uid: user.uid,
      smileId: ex.smileId || extraData.smileId || '',
      email: ex.email || user.email || '',
      usuario: ex.usuario || extraData.usuario || (user.email ? user.email.split('@')[0] : ''),
      nombre: ex.nombre || extraData.nombre || user.displayName || '',
      apellidos: ex.apellidos || extraData.apellidos || '',
      avatar,
      iniciales,
      celular: ex.celular || extraData.celular || '',
      rol: rolFinal,
      estado: ex.estado || 'activo',
      direcciones: direccionesValidas,
      origen: (ex.origen === 'web' ? 'correo' : ex.origen) || extraData.origen || 'correo',
      terminos: ex.terminos ?? true,
      terminosFecha: ex.terminosFecha || ex.creado || new Date().toISOString(),
      creado: ex.creado || new Date().toISOString(),
      actualizado: new Date().toISOString()
    };

    const payload = {
      ...extraData,
      rol: rolFinal,
      avatar,
      iniciales,
      direcciones: direccionesValidas,
      actualizado: serverTimestamp()
    };
    delete payload.puntos;
    delete payload.plan;
    delete payload.documento;
    delete payload.documentoTipo;
    delete payload.empresa;
    delete payload.servicio;
    delete payload.faseProyecto;
    delete payload.inversion;
    delete payload.estadoPago;
    delete payload.notas;
    delete payload.proyectoWeb;
    delete payload.activo;
    Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);
    updateDoc(docRef, payload).catch(() => {});
  } else {
    // 🛡️ AUTO-HEALING: Autogenera el documento en Firestore si el usuario estaba huérfano en Auth
    const { generarSiguienteSmileId } = await import('./lib/smileId.js');
    const smileId = await generarSiguienteSmileId(db, COLECCION_USUARIOS);
    const emailPrefix = user.email ? user.email.split('@')[0] : '';
    const nombre = extraData.nombre || user.displayName || emailPrefix;
    const usuario = extraData.usuario || (emailPrefix || 'usuario').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const avatar = user.photoURL || extraData.avatar || imgEmail;
    const iniciales = extraData.iniciales || calcIniciales(nombre);
    const rolAsignado = extraData.rol || 'cliente';

    smileData = {
      uid: user.uid,
      smileId,
      email: user.email || '',
      usuario,
      nombre,
      apellidos: extraData.apellidos || '',
      avatar,
      iniciales,
      celular: extraData.celular || '',
      rol: rolAsignado,
      estado: 'activo',
      direcciones: (extraData.direcciones && typeof extraData.direcciones === 'object' && !Array.isArray(extraData.direcciones))
        ? extraData.direcciones
        : direccionBase,
      origen: extraData.origen || 'correo',
      terminos: true,
      terminosFecha: new Date().toISOString(),
      creado: new Date().toISOString(),
      actualizado: new Date().toISOString()
    };

    await setDoc(docRef, {
      ...smileData,
      terminosFecha: serverTimestamp(),
      creado: serverTimestamp(),
      actualizado: serverTimestamp()
    });
  }

  savels('wismile', smileData);
  return smileData;
};

// Sincroniza la UI del Header (botón Ingresar vs Perfil VIP) de forma reactiva y sin duplicación
export const sincronizarSesionHeader = () => {
  if (typeof document === 'undefined') return;
  const u = wiAuth.user;
  const loginBtn = document.getElementById('headerLoginBtn');
  const userWrap = document.getElementById('userProfileWrap');
  if (!loginBtn || !userWrap) return;

  if (u && (u.uid || u.email || u.nombre || u.usuario)) {
    loginBtn.style.display = 'none';
    userWrap.style.display = 'inline-flex';
    const nombreCompleto = u.nombre || u.usuario || '';
    const primerNombre = nombreCompleto.split(' ')[0];
    const avSrc = u.avatar || u.foto || '/smile.avif';

    const elNom = document.getElementById('headerUserName');
    if (elNom) elNom.textContent = primerNombre;
    const elImg = document.getElementById('headerUserImg');
    if (elImg) elImg.src = avSrc;

    const popNom = document.getElementById('popoverUserName');
    if (popNom) popNom.textContent = nombreCompleto;
    const popRole = document.getElementById('popoverUserRole');
    if (popRole) popRole.textContent = (u.rol || 'USUARIO').toUpperCase();
    const popEmail = document.getElementById('popoverUserEmail');
    if (popEmail) popEmail.textContent = u.email || '';
    const popImg = document.getElementById('popoverUserImg');
    if (popImg) popImg.src = avSrc;
  } else {
    loginBtn.style.display = 'inline-flex';
    userWrap.style.display = 'none';
  }
};
