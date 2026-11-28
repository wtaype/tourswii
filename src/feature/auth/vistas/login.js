// src/feature/auth/vistas/login.js
// 🔐 Vista Login + Google SSO + Completar Usuario (carga Firebase bajo demanda)

import { wiSpin } from '@widev/spin.js';
import { Mensaje } from '@widev/mensajes.js';
import { wiTip } from '@widev/witip.js';
import { getIdioma, getFeatureLang, buildRuta } from '@idioma';
import { configurar } from '@semillas/configurar.js';
import { tourswii } from '@semillas/tourswii.js';
import {
  COLECCION_USUARIOS,
  buildSmileProfile,
  entrar,
  leerAliasLocal,
  limpiarAliasLocal
} from '../sesion.js';
import { loadAuth, loadDb } from '../firebaseLoader.js';

const authLocales = import.meta.glob('../idioma/*.json', { eager: true, import: 'default' });

export const getAuthText = () => {
  const lang = typeof window !== 'undefined' ? getIdioma(window.location.pathname) : 'es';
  return getFeatureLang(authLocales, lang);
};

export const GOOGLE_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/></svg>`;

export const getRutaTerminos = () => {
  const lang = typeof window !== 'undefined' ? getIdioma(window.location.pathname) : 'es';
  return buildRuta(configurar.rutas?.terminos || '/terminos', lang);
};

export const mapearErrorAuth = (e) => {
  const txt = getAuthText();
  const map = {
    'auth/invalid-credential': txt.err_invalid_credential,
    'auth/wrong-password': txt.err_wrong_password,
    'auth/user-not-found': txt.err_user_not_found,
    'auth/email-already-in-use': txt.err_email_in_use,
    'auth/weak-password': txt.err_weak_password,
    'auth/invalid-email': txt.err_invalid_email,
    'auth/too-many-requests': txt.err_too_many,
    'auth/popup-closed-by-user': txt.err_popup_closed,
    'auth/network-request-failed': txt.err_network
  };
  return map[e?.code || ''] || txt.err_unexpected;
};

export const campo = (ico, tipo, id, place, ojo = false, col = 'half', extra = {}) => {
  const name = extra.name || id;
  const ac = extra.ac || 'off';
  const im = extra.inputmode ? ` inputmode="${extra.inputmode}"` : '';
  return `
  <div class="wilg_grupo ${col === 'full' ? 'wilg_col_full' : ''}">
    <i class="fa-solid fa-${ico}" aria-hidden="true"></i>
    <input type="${tipo}" id="${id}" name="${name}" placeholder="${place}" autocomplete="${ac}"${im}>
    ${ojo ? '<i class="fa-solid fa-eye wilg_ojo" role="button" tabindex="0"></i>' : ''}
  </div>`;
};

export const authHeaderHtml = (titulo, sub) => `
  <div class="wilg_head">
    <span class="wilg_brand_badge" aria-hidden="true"><i class="${tourswii.marca.icono}"></i></span>
    <h2>${titulo}</h2>
    <p>${sub}</p>
  </div>`;

let pendingGoogleUser = null;

export const tplLogin = () => {
  const txt = getAuthText();
  return `
  ${authHeaderHtml(txt.bienvenido_de_vuelta, txt.bienvenido_sub)}
  <button type="button" class="wilg_btn_google" id="btnGoogle">
    ${GOOGLE_SVG} <span>${txt.btn_google}</span>
  </button>
  <div class="wilg_or"><span>${txt.o_usa_email}</span></div>
  ${campo('user', 'text', 'email', txt.usuario_o_correo_ph, false, 'full', { name: 'email', ac: 'username', inputmode: 'text' })}
  ${campo('lock', 'password', 'password', txt.pass_ph, true, 'full', { name: 'password', ac: 'current-password' })}
  <label class="wilg_recordar_check">
    <input type="checkbox" id="checkRecordarSesion" checked>
    <span>${txt.recordar_sesion}</span>
  </label>
  <button type="button" id="Login" class="wilg_btn inactivo" disabled>
    <i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i> ${txt.btn_login}
  </button>
  <div class="wilg_links_col">
    <p class="wilg_foot_row">
      <span>${txt.no_tienes_cuenta}</span>
      <span class="wilg_reg">${txt.crear_cuenta_gratis}</span>
    </p>
    <span class="wilg_rec"><i class="fa-solid fa-key" aria-hidden="true"></i> ${txt.link_olvidaste}</span>
  </div>`;
};

export const tplUsername = () => {
  const txt = getAuthText();
  const u = pendingGoogleUser;
  const sugerencia = (u?.email?.split('@')[0] || 'viajero').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return `
  ${authHeaderHtml(txt.casi_listo, txt.casi_listo_sub)}
  ${u ? `
  <div class="wilg_user_preview">
    <strong>${u.displayName || 'Viajero'}</strong>
    <small>${u.email}</small>
  </div>` : ''}
  <div class="wilg_grupo wilg_col_full">
    <i class="fa-solid fa-at" aria-hidden="true"></i>
    <input type="text" id="regUsuarioGoogle" name="nickname" placeholder="${txt.usuario_ph_google}" autocomplete="nickname" value="${sugerencia}">
  </div>
  <label class="wilg_terminos_check">
    <input type="checkbox" id="checkTerminosGoogle">
    <span>${txt.acepto_terminos_1} <a href="${getRutaTerminos()}" target="_blank" rel="noopener noreferrer">${txt.acepto_terminos_link}</a> ${txt.acepto_terminos_2}</span>
  </label>
  <button type="button" id="CompletarGoogle" class="wilg_btn inactivo" disabled>
    <i class="fa-solid fa-rocket" aria-hidden="true"></i> ${txt.completar_registro}
  </button>`;
};

export const checkLoginBtn = () => {
  const btn = document.getElementById('Login');
  if (!btn) return;
  const ok = (document.getElementById('email')?.value.trim().length || 0) > 0
    && (document.getElementById('password')?.value.length || 0) >= 6;
  btn.classList.toggle('inactivo', !ok);
  btn.disabled = !ok;
};

export const checkGoogleBtn = () => {
  const btn = document.getElementById('CompletarGoogle');
  if (!btn) return;
  const userInput = document.getElementById('regUsuarioGoogle')?.value.trim() || '';
  const terminos = document.getElementById('checkTerminosGoogle')?.checked || false;
  const ok = userInput.length >= 3 && terminos;
  btn.classList.toggle('inactivo', !ok);
  btn.disabled = !ok;
};

export async function buscarSmilePorUsuario(userKey) {
  const { db, query, collection, where, limit, getDocs } = await loadDb();
  const snap = await getDocs(
    query(collection(db, COLECCION_USUARIOS), where('usuario', '==', userKey), limit(1))
  );
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  return { _docId: docSnap.id, ...docSnap.data() };
}

export const iniciarSesion = async (btn) => {
  const raw = document.getElementById('email')?.value.trim() || '';
  const pass = document.getElementById('password')?.value || '';
  if (!raw || pass.length < 6) return;

  const txt = getAuthText();
  wiSpin(btn, true, txt.signing_in);
  try {
    const { auth, hasFirebaseConfig, signInWithEmailAndPassword } = await loadAuth();
    if (!hasFirebaseConfig()) {
      Mensaje(txt.err_config, 'error');
      return;
    }

    const esEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(raw);
    const userKey = esEmail ? '' : raw.toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9_-]/g, '').trim();
    let email = esEmail ? raw.toLowerCase() : leerAliasLocal(userKey);
    const vieneDeCache = Boolean(!esEmail && email);
    let smilePreleido = null;

    if (!email) {
      if (userKey.length < 3) throw { code: 'auth/user-not-found' };
      smilePreleido = await buscarSmilePorUsuario(userKey);
      if (!smilePreleido?.email) throw { code: 'auth/user-not-found' };
      email = smilePreleido.email;
    }

    let userCred;
    try {
      userCred = await signInWithEmailAndPassword(auth, email, pass);
    } catch (authErr) {
      if (!vieneDeCache || authErr?.code !== 'auth/user-not-found') throw authErr;
      limpiarAliasLocal(userKey);
      smilePreleido = await buscarSmilePorUsuario(userKey);
      if (!smilePreleido?.email || smilePreleido.email === email) throw authErr;
      email = smilePreleido.email;
      userCred = await signInWithEmailAndPassword(auth, email, pass);
    }

    const { user } = userCred;
    let profile = null;
    if (smilePreleido && (smilePreleido.uid === user.uid || smilePreleido._docId === user.uid)) {
      const { _docId, ...limpio } = smilePreleido;
      profile = limpio;
    } else {
      const { db, doc, getDoc, setDoc, serverTimestamp } = await loadDb();
      const docSnap = await getDoc(doc(db, COLECCION_USUARIOS, user.uid));
      if (docSnap.exists()) {
        profile = docSnap.data();
      } else {
        const { generarSiguienteSmileId } = await import('../lib/smileId.js');
        const smileId = await generarSiguienteSmileId(db, COLECCION_USUARIOS);
        profile = buildSmileProfile(user, { email, origen: 'correo' }, smileId);
        setDoc(doc(db, COLECCION_USUARIOS, user.uid), {
          ...profile,
          terminosFecha: serverTimestamp(),
          creado: serverTimestamp(),
          actualizado: serverTimestamp()
        }).catch(() => {});
      }
    }

    const recordar = document.getElementById('checkRecordarSesion')?.checked ?? true;
    entrar(profile, recordar, txt.saludo_bienvenido);
  } catch (e) {
    console.error('[auth login]', e);
    Mensaje(mapearErrorAuth(e), 'error');
  } finally {
    wiSpin(btn, false);
  }
};

export const iniciarGoogleSSO = async (btn, onNuevoUsuario) => {
  const txt = getAuthText();
  wiSpin(btn, true, txt.connecting);
  try {
    const { auth, googleProvider, hasFirebaseConfig, signInWithPopup } = await loadAuth();
    if (!hasFirebaseConfig()) {
      Mensaje(txt.err_config, 'error');
      return;
    }

    const res = await signInWithPopup(auth, googleProvider);
    const user = res.user;

    const { db, doc, getDoc } = await loadDb();
    const docSnap = await getDoc(doc(db, COLECCION_USUARIOS, user.uid));

    if (docSnap.exists()) {
      const recordar = document.getElementById('checkRecordarSesion')?.checked ?? true;
      entrar(docSnap.data(), recordar, txt.saludo_bienvenido);
    } else {
      pendingGoogleUser = user;
      if (typeof onNuevoUsuario === 'function') onNuevoUsuario('username');
      else document.dispatchEvent(new CustomEvent('auth:swap', { detail: 'username' }));
    }
  } catch (e) {
    if (e?.code !== 'auth/popup-closed-by-user') {
      console.error('[auth google]', e);
      Mensaje(mapearErrorAuth(e), 'error');
    }
  } finally {
    wiSpin(btn, false);
  }
};

export const completarRegistroGoogle = async (btn) => {
  const txt = getAuthText();
  const { auth } = await loadAuth();
  const user = pendingGoogleUser || auth?.currentUser;
  if (!user) return Mensaje(txt.err_unexpected, 'error');

  const userEl = document.getElementById('regUsuarioGoogle');
  const userInput = userEl?.value.trim() || '';
  const terminos = document.getElementById('checkTerminosGoogle')?.checked || false;

  if (userInput.length < 3) return wiTip(userEl, txt.val_min3, 'error', 2500);
  if (!terminos) {
    const termEl = document.getElementById('checkTerminosGoogle');
    return termEl ? wiTip(termEl, txt.val_terminos_requeridos, 'error', 2500) : Mensaje(txt.val_terminos_requeridos, 'error');
  }

  wiSpin(btn, true, `${txt.completar_registro}...`);
  try {
    const usernameLimpio = userInput.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const existente = await buscarSmilePorUsuario(usernameLimpio);
    if (existente && existente._docId !== user.uid) {
      return wiTip(userEl, txt.tip_user_exists, 'error', 2500);
    }

    const { db, doc, setDoc, serverTimestamp } = await loadDb();
    const { generarSiguienteSmileId } = await import('../lib/smileId.js');
    const smileId = await generarSiguienteSmileId(db, COLECCION_USUARIOS);
    const profile = buildSmileProfile(user, { usuario: usernameLimpio, origen: 'google' }, smileId);

    await setDoc(doc(db, COLECCION_USUARIOS, user.uid), {
      ...profile,
      terminosFecha: serverTimestamp(),
      creado: serverTimestamp(),
      actualizado: serverTimestamp()
    });

    pendingGoogleUser = null;
    entrar(profile, true, txt.saludo_bienvenido);
  } catch (e) {
    console.error('[auth google complete]', e);
    Mensaje(mapearErrorAuth(e), 'error');
  } finally {
    wiSpin(btn, false);
  }
};
