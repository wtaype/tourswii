// src/feature/auth/vistas/registro.js
// 📝 Vista Registro con sanitización, validación en vivo y rollback atómico en Firebase

import { wiSpin } from '@widev/spin.js';
import { Mensaje } from '@widev/mensajes.js';
import { wiTip } from '@widev/witip.js';
import { wiRateLimit } from '@widev/ratelimit.js';
import { COLECCION_USUARIOS, buildSmileProfile, entrar } from '../sesion.js';
import { loadAuth, loadDb } from '../firebaseLoader.js';
import {
  GOOGLE_SVG,
  authHeaderHtml,
  buscarSmilePorUsuario,
  campo,
  getAuthText,
  getRutaTerminos,
  mapearErrorAuth
} from './login.js';

export const sanName = (v) => v.replace(/[<>="'`;/\\$}{]/g, '').replace(/\s{2,}/g, ' ');
export const sanEmail = (v) => v.replace(/[<>="'`;/\\$}{ ]/g, '').toLowerCase().trim();
export const sanUser = (v) => v.toLowerCase().replace(/[^a-z0-9_-]/g, '').trim();

const sans = { sanName, sanEmail, sanUser };

export const reglas = {
  regEmail: [sanEmail, (v) => /^[\w.+-]+@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(v) || getAuthText().val_invalid_email],
  regUsuario: [sanUser, (v) => v.length >= 3 || getAuthText().val_min3],
  regNombre: [sanName, (v) => v.length > 0 || getAuthText().val_nombre_requerido],
  regApellidos: [sanName, (v) => v.length > 0 || getAuthText().val_apellidos_requerido],
  regPassword: [(v) => v, (v) => v.length >= 6 || getAuthText().val_min6],
  regPassword1: [(v) => v, (v) => v === (document.getElementById('regPassword')?.value || '') || getAuthText().val_pass_no_match]
};

export const camposRegistro = [
  { id: 'regEmail', name: 'email', ac: 'username', inputmode: 'email', ico: 'envelope', tipo: 'email', key_ph: 'correo_ph', san: 'sanEmail', regla: 'regEmail', col: 'half' },
  { id: 'regUsuario', name: 'nickname', ac: 'nickname', ico: 'at', tipo: 'text', key_ph: 'usuario_ph', san: 'sanUser', regla: 'regUsuario', col: 'half' },
  { id: 'regNombre', name: 'given-name', ac: 'given-name', ico: 'user', tipo: 'text', key_ph: 'nombre_ph', san: 'sanName', regla: 'regNombre', col: 'half' },
  { id: 'regApellidos', name: 'family-name', ac: 'family-name', ico: 'user-tag', tipo: 'text', key_ph: 'apellidos_ph', san: 'sanName', regla: 'regApellidos', col: 'half' },
  { id: 'regPassword', name: 'new-password', ac: 'new-password', ico: 'lock', tipo: 'password', key_ph: 'pass_ph', san: null, regla: 'regPassword', col: 'half', ojo: true },
  { id: 'regPassword1', name: 'confirm-password', ac: 'new-password', ico: 'shield-halved', tipo: 'password', key_ph: 'pass_confirm_ph', san: null, regla: 'regPassword1', col: 'half', ojo: true }
];

export const tplRegistrar = () => {
  const txt = getAuthText();
  const inputs = camposRegistro
    .map((c) => campo(c.ico, c.tipo, c.id, txt[c.key_ph], c.ojo, c.col, { name: c.name, ac: c.ac, inputmode: c.inputmode }))
    .join('');
  return `
  ${authHeaderHtml(txt.registro_titulo, txt.registro_sub)}
  <button type="button" class="wilg_btn_google" id="btnGoogle">
    ${GOOGLE_SVG} <span>${txt.google_registro}</span>
  </button>
  <div class="wilg_or"><span>${txt.o_completa_datos}</span></div>
  <div class="wilg_grid">${inputs}</div>
  <label class="wilg_terminos_check">
    <input type="checkbox" id="checkTerminosRegistro">
    <span>${txt.acepto_terminos_1} <a href="${getRutaTerminos()}" target="_blank" rel="noopener noreferrer">${txt.acepto_terminos_link}</a> ${txt.acepto_terminos_2}</span>
  </label>
  <button type="button" id="Registrar" class="wilg_btn inactivo" disabled>
    <i class="fa-solid fa-user-plus" aria-hidden="true"></i> ${txt.btn_registro}
  </button>
  <div class="wilg_links_col">
    <p class="wilg_foot_row">
      <span>${txt.ya_tengo_cuenta}</span>
      <span class="wilg_log">${txt.link_ya_tengo_cuenta}</span>
    </p>
  </div>`;
};

export const checkRegisterBtn = () => {
  const btn = document.getElementById('Registrar');
  if (!btn) return;
  const camposOk = camposRegistro.every((c) => {
    const el = document.getElementById(c.id);
    return (el?.value.trim().length || 0) > 0 && !el?.classList.contains('error');
  });
  const terminosOk = document.getElementById('checkTerminosRegistro')?.checked || false;
  const ok = camposOk && terminosOk;
  btn.classList.toggle('inactivo', !ok);
  btn.disabled = !ok;
};

export const checkField = (el, force = false) => {
  if (!el) return true;
  const [san, rule] = reglas[el.id] || [];
  if (!san || !rule) return true;
  const val = san(el.value);
  if (val !== el.value) el.value = val;
  const result = rule(val);

  if (result !== true) {
    el.dataset.ok = 'false';
    el.classList.add('error');
    if (force) wiTip(el, result, 'error', 2500);
    checkRegisterBtn();
    return false;
  }

  el.classList.remove('error');
  el.dataset.ok = 'true';
  wiTip.ocultar();
  checkRegisterBtn();
  return true;
};

export const registrarUsuario = async (btn) => {
  const txt = getAuthText();
  const terminos = document.getElementById('checkTerminosRegistro')?.checked || false;
  if (!terminos) {
    const termEl = document.getElementById('checkTerminosRegistro');
    return termEl ? wiTip(termEl, txt.val_terminos_requeridos, 'error', 2500) : Mensaje(txt.val_terminos_requeridos, 'error');
  }

  const datos = Object.fromEntries(
    camposRegistro.map((c) => {
      const el = document.getElementById(c.id);
      const san = c.san ? sans[c.san] : (v) => v;
      return [c.id, san(el?.value.trim() || '')];
    })
  );

  for (const c of camposRegistro) {
    const rule = reglas[c.regla];
    if (!rule) continue;
    const el = document.getElementById(c.id);
    const result = rule[1](datos[c.id] || '');
    if (result !== true) {
      if (el) {
        el.focus();
        wiTip(el, result, 'error', 2500);
      }
      return;
    }
  }

  if (!wiRateLimit('registro', 3, 60)) return Mensaje(txt.err_too_many, 'error');

  wiSpin(btn, true, `${txt.btn_registro}...`);
  try {
    const { auth, hasFirebaseConfig, createUserWithEmailAndPassword, updateProfile, deleteUser } = await loadAuth();
    if (!hasFirebaseConfig()) {
      Mensaje(txt.err_config, 'error');
      return;
    }

    const existeUsuario = await buscarSmilePorUsuario(datos.regUsuario);
    if (existeUsuario) {
      const userEl = document.getElementById('regUsuario');
      userEl?.focus();
      wiTip(userEl, txt.tip_user_exists, 'error', 2500);
      return;
    }

    const { db, doc, setDoc, serverTimestamp } = await loadDb();
    const { generarSiguienteSmileId } = await import('../lib/smileId.js');
    const { user } = await createUserWithEmailAndPassword(auth, datos.regEmail, datos.regPassword);

    const nombreCompleto = `${datos.regNombre} ${datos.regApellidos}`.trim();
    const smileId = await generarSiguienteSmileId(db, COLECCION_USUARIOS);
    const profile = buildSmileProfile(
      user,
      {
        email: datos.regEmail,
        usuario: datos.regUsuario,
        nombre: datos.regNombre,
        apellidos: datos.regApellidos,
        origen: 'correo'
      },
      smileId
    );

    try {
      await Promise.all([
        updateProfile(user, { displayName: nombreCompleto }),
        setDoc(doc(db, COLECCION_USUARIOS, user.uid), {
          ...profile,
          terminosFecha: serverTimestamp(),
          creado: serverTimestamp(),
          actualizado: serverTimestamp()
        })
      ]);
    } catch (dbError) {
      console.error('[auth registro rollback]', dbError);
      try { await deleteUser(user); } catch {}
      throw dbError;
    }

    entrar(profile, true, txt.saludo_bienvenido);
  } catch (e) {
    console.error('[auth registro]', e);
    Mensaje(mapearErrorAuth(e), 'error');
  } finally {
    wiSpin(btn, false);
  }
};
