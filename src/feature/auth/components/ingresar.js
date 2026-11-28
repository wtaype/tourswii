// src/feature/auth/components/ingresar.js
// Formulario de inicio de sesión, plantillas localizadas y llamadas de autenticación bajo demanda
// Capa de Autenticación Universal

import { wiSpin, Mensaje } from '@widev';
import { entrar } from '../sesion.js';
import { t } from '../idioma/idioma.js';
import { loadFirebaseAuth, loadFirebaseDb } from '../firebaseAuthLoader.js';
import { configurarSistema } from '@semillas';
import googleSvg from '../lib/google-color.svg?raw';

export const getLogoFull = () => {
  if (typeof window !== 'undefined') {
    try {
      const cache = JSON.parse(localStorage.getItem('wi_seowii') || '{}');
      if (cache?.marca?.logoFull) return cache.marca.logoFull;
      if (cache?.marca?.logo) return cache.marca.logo;
    } catch (e) {}
  }
  return '/repowii/logo_full.webp';
};
export const getLogoSquare = () => {
  if (typeof window !== 'undefined') {
    try {
      const cache = JSON.parse(localStorage.getItem('wi_seowii') || '{}');
      if (cache?.marca?.logo) return cache.marca.logo;
    } catch (e) {}
  }
  return '/repowii/logo5.png';
};
export const getRutaTerminos = () => configurarSistema?.rutas?.terminos || '/terminos';
export const getColeccionUsuarios = () => configurarSistema?.colecciones?.usuarios || 'smiles';
export const getAvatarDefault = () => '/smile.avif';

// Mapeo de errores Firebase — claves del JSON, sin exponer códigos internos
export const mapearErrorAuth = (e) => {
  const txt = t();
  const map = {
    'auth/invalid-credential':    txt.err_invalid_credential,
    'auth/wrong-password':        txt.err_wrong_password,
    'auth/user-not-found':        txt.err_user_not_found,
    'auth/email-already-in-use':  txt.err_email_in_use,
    'auth/weak-password':         txt.err_weak_password,
    'auth/invalid-email':         txt.err_invalid_email,
    'auth/too-many-requests':     txt.err_too_many,
    'auth/popup-closed-by-user':  txt.err_popup_closed,
    'auth/network-request-failed':txt.err_network
  };
  return map[e?.code || ''] || txt.err_unexpected;
};

// Helper para dibujar campos de formulario
export const campo = (ico, tipo, id, place, ojo = false, col = 'half') => `
  <div class="wilg_grupo ${col === 'full' ? 'wilg_col_full' : ''}">
    <i class="fa-solid fa-${ico}"></i>
    <input type="${tipo}" id="${id}" placeholder="${place}" autocomplete="off">
    ${ojo ? '<i class="fa-solid fa-eye wilg_ojo"></i>' : ''}
  </div>`;

// Template HTML del formulario de ingreso
export const tplLogin = () => {
  const txt = t();
  return `
  <div class="wilg_head">
    <img src="${getLogoFull()}" alt="Logo" class="wilg_brand_logo" onerror="this.src='/favicon.ico'">
    <h2>${txt.bienvenido_de_vuelta}</h2>
    <p>${txt.bienvenido_sub}</p>
  </div>
  <button type="button" class="wilg_btn_google" id="btnGoogle">
    ${googleSvg} <span>${txt.btn_google}</span>
  </button>
  <div class="wilg_or"><span>${txt.o_usa_email}</span></div>
  ${campo('envelope', 'text', 'email', txt.usuario_o_correo_ph, false, 'full')}
  ${campo('lock', 'password', 'password', txt.pass_ph, true, 'full')}
  <label class="wilg_recordar_check">
    <input type="checkbox" id="checkRecordarSesion" checked>
    <span>${txt.recordar_sesion || 'Recordar mi sesión'}</span>
  </label>
  <button type="button" id="Login" class="wilg_btn inactivo" disabled>
    <i class="fa-solid fa-right-to-bracket"></i> ${txt.btn_login}
  </button>
  <div class="wilg_links_col">
    <p class="wilg_foot_row">
      <span>${txt.no_tienes_cuenta}</span>
      <span class="wilg_reg">${txt.crear_cuenta_gratis}</span>
    </p>
    <span class="wilg_rec"><i class="fa-solid fa-key"></i> ${txt.link_olvidaste}</span>
  </div>`;
};

// Estado en memoria para usuario nuevo de Google SSO
let pendingGoogleUser = null;

// Template HTML para completar usuario nuevo de Google SSO
export const tplUsername = () => {
  const txt = t();
  const u = pendingGoogleUser;
  const sugerenciaUser = (u?.email?.split('@')[0] || 'usuario').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return `
  <div class="wilg_head">
    <img src="${getLogoSquare()}" alt="Logo" class="wilg_brand_logo" onerror="this.src='/favicon.ico'">
    <h2>${txt.casi_listo}</h2>
    <p>${txt.casi_listo_sub}</p>
  </div>
  ${u ? `
  <div class="wilg_user_preview">
    <strong>${u.displayName || 'Usuario'}</strong>
    <small>${u.email}</small>
  </div>` : ''}
  <div class="wilg_grupo">
    <i class="fa-solid fa-at"></i>
    <input type="text" id="regUsuarioGoogle" placeholder="${txt.usuario_ph_google}" autocomplete="off" value="${sugerenciaUser}">
  </div>
  <label class="wilg_terminos_check">
    <input type="checkbox" id="checkTerminosGoogle">
    <span>${txt.acepto_terminos_1} <a href="${getRutaTerminos()}" target="_blank" rel="noopener noreferrer">${txt.acepto_terminos_link}</a> ${txt.acepto_terminos_2}</span>
  </label>
  <button type="button" id="CompletarGoogle" class="wilg_btn inactivo" disabled>
    <i class="fa-solid fa-rocket"></i> ${txt.completar_registro}
  </button>`;
};

// Activar o desactivar botón de login según inputs
export const checkLoginBtn = () => {
  const loginBtn = document.getElementById('Login');
  if (!loginBtn) return;
  const ok = (document.getElementById('email')?.value.trim().length || 0) > 0
          && (document.getElementById('password')?.value.length || 0) >= 6;
  loginBtn.classList.toggle('inactivo', !ok);
  loginBtn.disabled = !ok;
};

// Validar botón de completar registro con Google
export const checkGoogleBtn = () => {
  const btn = document.getElementById('CompletarGoogle');
  if (!btn) return;
  const userInput = document.getElementById('regUsuarioGoogle')?.value.trim() || '';
  const terminos = document.getElementById('checkTerminosGoogle')?.checked || false;
  const ok = userInput.length >= 3 && terminos;
  btn.classList.toggle('inactivo', !ok);
  btn.disabled = !ok;
};

// Iniciar sesión ordinaria (Soporta Email y Usuario con Firebase Real)
export const iniciarSesionOrdinaria = async (btn) => {
  const input = document.getElementById('email')?.value.trim() || '';
  const pass  = document.getElementById('password')?.value || '';
  if (!input || pass.length < 6) return;

  const txt = t();
  wiSpin(btn, true, txt.signing_in);
  let origenDetectado = null;
  try {
    let email = input;

    // Resolver username → email solo si no contiene '@'
    if (!input.includes('@')) {
      const { db, query, collection, where, limit, getDocs } = await loadFirebaseDb();
      const q = query(collection(db, getColeccionUsuarios()), where('usuario', '==', input.toLowerCase()), limit(1));
      const snap = await getDocs(q);
      if (snap.empty) throw { code: 'auth/user-not-found' };
      const docData = snap.docs[0].data();
      email = docData.email;
      origenDetectado = docData.origen; // ⚡ 0 lecturas adicionales
    }

    const { auth, signInWithEmailAndPassword } = await loadFirebaseAuth();
    const { user } = await signInWithEmailAndPassword(auth, email, pass);

    // Leer perfil de Firestore
    const { db, doc, getDoc, setDoc, serverTimestamp } = await loadFirebaseDb();
    const docSnap = await getDoc(doc(db, getColeccionUsuarios(), user.uid));
    const imgEmail = getAvatarDefault();
    const { avatar: calcIniciales } = await import('@widev');

    let profile;
    if (docSnap.exists()) {
      profile = docSnap.data();
    } else {
      const { generarSiguienteSmileId } = await import('../lib/smileId.js');
      const smileId = await generarSiguienteSmileId(db, getColeccionUsuarios());
      const partes = (user.displayName || '').trim().split(/\s+/);
      const nombre = partes[0] || email.split('@')[0];
      const apellidos = partes.slice(1).join(' ');
      profile = {
        uid: user.uid,
        smileId,
        email: user.email || email,
        usuario: (email.split('@')[0] || 'usuario').toLowerCase().replace(/[^a-z0-9_-]/g, ''),
        nombre,
        apellidos,
        avatar: user.photoURL || imgEmail,
        iniciales: calcIniciales(user.displayName || email.split('@')[0]),
        celular: '',
        rol: 'cliente',
        estado: 'activo',
        direcciones: {
          linea1: '',
          linea2: '',
          ciudad: '',
          estado: '',
          zipCode: '',
          pais: '',
          paisNombre: ''
        },
        origen: 'correo',
        terminos: true,
        terminosFecha: new Date().toISOString()
      };
      setDoc(doc(db, getColeccionUsuarios(), user.uid), {
        ...profile,
        terminosFecha: serverTimestamp(),
        creado: serverTimestamp(),
        actualizado: serverTimestamp()
      }).catch(() => {});
    }

    const recordar = document.getElementById('checkRecordarSesion')?.checked ?? true;
    entrar(profile, recordar);
  } catch (e) {
    console.error('Login error:', e);
    const esErrorCredenciales = e?.code === 'auth/invalid-credential' || e?.code === 'auth/wrong-password';

    // Si falló por credenciales y se ingresó correo directo, comprobamos origen si no lo teníamos
    if (esErrorCredenciales && !origenDetectado && input.includes('@')) {
      try {
        const { db, query, collection, where, limit, getDocs } = await loadFirebaseDb();
        const q = query(collection(db, getColeccionUsuarios()), where('email', '==', input.toLowerCase()), limit(1));
        const snap = await getDocs(q);
        if (!snap.empty) origenDetectado = snap.docs[0].data()?.origen;
      } catch {}
    }

    if (esErrorCredenciales && origenDetectado === 'google') {
      Mensaje(txt.err_cuenta_google || "Tu cuenta fue creada con Google. Haz clic en 'Continuar con Google' para ingresar.", 'info');
      const btnG = document.getElementById('btnGoogle');
      if (btnG) {
        btnG.classList.add('wilg_pulse_google');
        btnG.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => btnG.classList.remove('wilg_pulse_google'), 3000);
      }
    } else {
      Mensaje(mapearErrorAuth(e), 'error');
    }
  } finally {
    wiSpin(btn, false);
  }
};

// Iniciar sesión con Google SSO (Flujo Limpio de 2 Pasos)
export const iniciarGoogleSSO = async (btn, onNuevoUsuario) => {
  wiSpin(btn, true, t().connecting);
  try {
    const { auth, googleProvider, signInWithPopup } = await loadFirebaseAuth();
    const res  = await signInWithPopup(auth, googleProvider);
    const user = res.user;

    const { db, doc, getDoc } = await loadFirebaseDb();
    const docRef  = doc(db, getColeccionUsuarios(), user.uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      // ✅ Usuario recurrente: Entra directo sin fricción
      const recordar = document.getElementById('checkRecordarSesion')?.checked ?? true;
      entrar(docSnap.data(), recordar);
    } else {
      // 🚀 Usuario nuevo: Guardar referencia y solicitar que elija @usuario y acepte términos
      pendingGoogleUser = user;
      if (typeof onNuevoUsuario === 'function') {
        onNuevoUsuario('username');
      } else {
        const ev = new CustomEvent('auth:swap', { detail: 'username' });
        document.dispatchEvent(ev);
      }
    }
  } catch (e) {
    if (e?.code !== 'auth/popup-closed-by-user') {
      console.error('Google SSO error:', e);
      Mensaje(mapearErrorAuth(e), 'error');
    }
  } finally {
    wiSpin(btn, false);
  }
};

// Completar registro del usuario nuevo de Google
export const completarRegistroGoogle = async (btn) => {
  const { auth } = await loadFirebaseAuth();
  const user = pendingGoogleUser || auth?.currentUser;
  const txt = t();
  if (!user) {
    Mensaje(txt.err_unexpected, 'error');
    return;
  }

  const userEl = document.getElementById('regUsuarioGoogle');
  const userInput = userEl?.value.trim() || '';
  const terminos = document.getElementById('checkTerminosGoogle')?.checked || false;

  if (userInput.length < 3) {
    wiTip(userEl, txt.val_min3, 'error', 2500);
    return;
  }

  if (!terminos) {
    const termEl = document.getElementById('checkTerminosGoogle');
    if (termEl) wiTip(termEl, txt.val_terminos_requeridos, 'error', 2500);
    else Mensaje(txt.val_terminos_requeridos, 'error');
    return;
  }

  wiSpin(btn, true, txt.completar_registro + '...');
  try {
    const { db, doc, setDoc, query, collection, where, limit, getDocs, serverTimestamp } = await loadFirebaseDb();
    const usernameLimpio = userInput.toLowerCase().replace(/[^a-z0-9_-]/g, '');

    // Comprobar unicidad de username
    const q = query(collection(db, getColeccionUsuarios()), where('usuario', '==', usernameLimpio), limit(1));
    const snap = await getDocs(q);
    if (!snap.empty && snap.docs[0].id !== user.uid) {
      wiTip(userEl, txt.tip_user_exists, 'error', 2500);
      return;
    }

    const docRef = doc(db, getColeccionUsuarios(), user.uid);
    const imgEmail = getAvatarDefault();
    const { avatar: calcIniciales } = await import('@widev');
    const { generarSiguienteSmileId } = await import('../lib/smileId.js');
    const iniciales = calcIniciales(user.displayName || usernameLimpio);

    const partes = (user.displayName || '').trim().split(/\s+/);
    const nombre = partes[0] || (user.email ? user.email.split('@')[0] : '');
    const apellidos = partes.slice(1).join(' ');
    const smileId = await generarSiguienteSmileId(db, getColeccionUsuarios());

    const profile = {
      uid: user.uid,
      smileId: smileId,
      email: user.email || '',
      usuario: usernameLimpio,
      nombre: nombre,
      apellidos: apellidos,
      avatar: user.photoURL || imgEmail,
      iniciales: iniciales,
      celular: '',
      rol: 'cliente',
      estado: 'activo',
      direcciones: {
        linea1: '',
        linea2: '',
        ciudad: '',
        estado: '',
        zipCode: '',
        pais: '',
        paisNombre: ''
      },
      origen: 'google',
      terminos: true,
      terminosFecha: new Date().toISOString()
    };

    await setDoc(docRef, {
      ...profile,
      terminosFecha: serverTimestamp(),
      creado: serverTimestamp(),
      actualizado: serverTimestamp()
    });

    pendingGoogleUser = null;
    entrar(profile);
  } catch (e) {
    console.error('Completar Google error:', e);
    Mensaje(mapearErrorAuth(e), 'error');
  } finally {
    wiSpin(btn, false);
  }
};
