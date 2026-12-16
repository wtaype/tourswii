// src/feature/personal/modulos/perfil/perfil.js
// Controlador Real de /personal/perfil: Firestore smiles/{uid} y Firebase Auth Password

import { getls, savels } from '@widev/storage.js';
import { wiSpin } from '@widev/spin.js';
import { Notificacion } from '@widev/mensajes.js';
import { avatar as calcIniciales } from '@widev/nombre.js';
import { COLECCION_USUARIOS, guardarAliasLocal, limpiarAliasLocal } from '@feature/auth/sesion.js';
import { buscarSmilePorUsuario } from '@feature/auth/vistas/login.js';
import { loadAuth, loadDb } from '@feature/auth/firebaseLoader.js';

function pintarAvatar(el, src, alt, ini) {
  if (!el) return;
  const clean = typeof src === 'string' ? src.trim() : '';
  if (clean && /^(https?:\/\/|\/(?!\/))/i.test(clean)) {
    const img = document.createElement('img');
    img.src = clean;
    img.alt = alt;
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => { el.textContent = ini; };
    el.replaceChildren(img);
  } else {
    el.textContent = ini;
  }
}

function guardarSmileConservandoExpiry(updated) {
  try {
    const raw = localStorage.getItem('wismile');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && 'expiry' in parsed) {
        localStorage.setItem('wismile', JSON.stringify({ value: updated, expiry: parsed.expiry }));
        window.dispatchEvent(new CustomEvent('wi-auth-cambio', { detail: updated }));
        return;
      }
    }
  } catch {}
  savels('wismile', updated, null);
  window.dispatchEvent(new CustomEvent('wi-auth-cambio', { detail: updated }));
}

export function inicializarPerfil() {
  const panel = document.getElementById('panel-perfil');
  if (!panel || panel.dataset.perfilInit === '1') return;
  panel.dataset.perfilInit = '1';

  const $ = (id) => document.getElementById(id);

  const inNombre = $('pfInpNombre');
  const inApellidos = $('pfInpApellidos');
  const inUsuario = $('pfInpUsuario');
  const inEmail = $('pfInpEmail');
  const inAvatar = $('pfInpAvatar');
  const formDatos = $('formPfDatos');
  const btnGuardarDatos = $('btnPfGuardar');

  const formPass = $('formPfPassword');
  const inPassAct = $('pfInpPassActual');
  const inPassNew = $('pfInpPassNuevo');
  const inPassConf = $('pfInpPassConf');
  const btnGuardarPass = $('btnPfGuardarPass');
  const noteGoogle = $('pfGooglePassNote');

  const idAva = $('pfIdAva');
  const idNombre = $('pfIdNombre');
  const idHandle = $('pfIdHandle');
  const idEmail = $('pfIdEmail');
  const idRol = $('pfIdRol');

  let sesionOriginal = getls('wismile') || {};

  const syncHeaderCard = () => {
    const u = getls('wismile') || sesionOriginal;
    const nom = (inNombre?.value || u.nombre || '').trim();
    const ape = (inApellidos?.value || u.apellidos || '').trim();
    const usr = (inUsuario?.value || u.usuario || '').trim().toLowerCase();
    const mail = (inEmail?.value || u.email || '-').trim();
    const avt = (inAvatar?.value || u.avatar || '/smile.avif').trim();
    const full = [nom, ape].filter(Boolean).join(' ') || usr || 'Gestor';
    const ini = calcIniciales(full);

    if (idNombre) idNombre.textContent = full;
    if (idHandle) idHandle.textContent = usr ? `@${usr}` : '';
    if (idEmail) idEmail.textContent = mail;
    if (idRol) idRol.textContent = (u.rol || 'gestor').toLowerCase();
    pintarAvatar(idAva, avt, full, ini);
  };

  if (inNombre) inNombre.value = sesionOriginal.nombre || '';
  if (inApellidos) inApellidos.value = sesionOriginal.apellidos || '';
  if (inUsuario) inUsuario.value = sesionOriginal.usuario || '';
  if (inEmail) inEmail.value = sesionOriginal.email || '';
  if (inAvatar) inAvatar.value = sesionOriginal.avatar || '/smile.avif';
  syncHeaderCard();

  [inNombre, inApellidos, inUsuario, inAvatar].forEach((el) => {
    el?.addEventListener('input', syncHeaderCard);
  });

  loadAuth()
    .then(({ auth }) => {
      const user = auth?.currentUser;
      const usaPass = user ? user.providerData?.some((p) => p.providerId === 'password') : true;
      if (noteGoogle) noteGoogle.hidden = Boolean(usaPass);
      if (formPass) formPass.hidden = !usaPass;
    })
    .catch(() => {});

  // 1. Actualizar Perfil (smiles/{uid} + Auth displayName)
  formDatos?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = (inNombre?.value || '').replace(/[<>="'`;/\\$}{]/g, '').trim();
    const apellidos = (inApellidos?.value || '').replace(/[<>="'`;/\\$}{]/g, '').trim();
    const usuario = (inUsuario?.value || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').trim();
    const avatar = (inAvatar?.value || '/smile.avif').trim() || '/smile.avif';

    if (!nombre || !apellidos) return Notificacion('Ingresa nombre y apellidos válidos.', 'warning');
    if (usuario.length < 3) return Notificacion('El usuario requiere al menos 3 caracteres.', 'warning');
    if (!/^(https?:\/\/|\/(?!\/))/i.test(avatar)) {
      return Notificacion('La URL de avatar debe comenzar con / o https://', 'warning');
    }

    wiSpin(btnGuardarDatos, true, 'Guardando...');
    try {
      const [{ auth, updateProfile }, { db, doc, updateDoc, serverTimestamp }] = await Promise.all([
        loadAuth(),
        loadDb()
      ]);
      const uid = auth?.currentUser?.uid || sesionOriginal?.uid;
      if (!uid) throw new Error('Sesión inválida.');

      if (usuario !== (sesionOriginal.usuario || '').toLowerCase()) {
        const ocupado = await buscarSmilePorUsuario(usuario);
        if (ocupado && ocupado._docId !== uid) {
          Notificacion('Ese nombre de usuario ya está en uso.', 'warning');
          return;
        }
      }

      const nombreCompleto = `${nombre} ${apellidos}`.trim();
      const iniciales = calcIniciales(nombreCompleto || usuario);

      const tareas = [
        updateDoc(doc(db, COLECCION_USUARIOS, uid), {
          nombre, apellidos, usuario, avatar, iniciales, actualizado: serverTimestamp()
        })
      ];
      if (auth?.currentUser) tareas.push(updateProfile(auth.currentUser, { displayName: nombreCompleto }));
      await Promise.all(tareas);

      const usuarioPrevio = sesionOriginal.usuario;
      sesionOriginal = { ...sesionOriginal, nombre, apellidos, usuario, avatar, iniciales };
      if (usuarioPrevio && usuarioPrevio !== usuario) limpiarAliasLocal(usuarioPrevio);
      guardarAliasLocal(usuario, sesionOriginal.email);
      guardarSmileConservandoExpiry(sesionOriginal);
      if (inUsuario) inUsuario.value = usuario;
      syncHeaderCard();
      Notificacion('¡Perfil sincronizado en Firestore!', 'success');
    } catch (err) {
      console.error('[perfil save]', err);
      Notificacion(err?.message || 'Error al actualizar el perfil.', 'error');
    } finally {
      wiSpin(btnGuardarDatos, false);
    }
  });

  // 2. Cambio Real de Contraseña (Firebase Auth)
  formPass?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const actual = inPassAct?.value || '';
    const nueva = inPassNew?.value || '';
    const conf = inPassConf?.value || '';

    if (nueva.length < 6) return Notificacion('La nueva contraseña debe tener al menos 6 caracteres.', 'warning');
    if (nueva !== conf) return Notificacion('Las nuevas contraseñas no coinciden.', 'warning');

    wiSpin(btnGuardarPass, true, 'Actualizando...');
    try {
      const { auth, EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await loadAuth();
      const user = auth?.currentUser;
      if (!user?.email) throw new Error('No hay sesión activa en Firebase Auth.');

      const cred = EmailAuthProvider.credential(user.email, actual);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, nueva);

      formPass.reset();
      Notificacion('¡Contraseña actualizada en Firebase Auth!', 'success');
    } catch (err) {
      console.error('[perfil pass]', err);
      const code = err?.code || '';
      const msg = code === 'auth/wrong-password' || code === 'auth/invalid-credential'
        ? 'La contraseña actual es incorrecta.'
        : code === 'auth/too-many-requests'
          ? 'Demasiados intentos. Espera unos minutos.'
          : 'No se pudo cambiar la contraseña.';
      Notificacion(msg, 'error');
    } finally {
      wiSpin(btnGuardarPass, false);
    }
  });

  // Eye toggles en contraseñas de cuenta
  panel.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-toggle-pass]') : null;
    if (!btn) return;
    const inp = $(btn.getAttribute('data-toggle-pass'));
    if (!inp) return;
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    const ico = btn.querySelector('i');
    if (ico) ico.className = `fa-solid ${show ? 'fa-eye-slash' : 'fa-eye'}`;
  });

  if (!window.__twPerfilSaveListen) {
    window.__twPerfilSaveListen = true;
    window.addEventListener('wi:guardar-modulo', (e) => {
      if (e.detail === 'perfil') $('btnPfGuardar')?.click();
    });
  }
}
