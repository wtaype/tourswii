// src/feature/personal/modulos/perfil/perfil.js
// 🛡️ Controlador Real de /personal/perfil: Firestore smiles/{uid}, Firebase Auth Password y Bóveda AES-GCM
// Cero simulaciones · Imports directos @widev/*.js (0 barril @widev)

import { getls, savels } from '@widev/storage.js';
import { wiSpin } from '@widev/spin.js';
import { Notificacion } from '@widev/mensajes.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { avatar as calcIniciales } from '@widev/nombre.js';
import { COLECCION_USUARIOS, guardarAliasLocal, limpiarAliasLocal } from '@feature/auth/sesion.js';
import { buscarSmilePorUsuario } from '@feature/auth/vistas/login.js';
import { loadAuth, loadDb } from '@feature/auth/firebaseLoader.js';
import {
  SERVICIOS_PRESETS,
  obtenerEstadoPin,
  validarPinMaestro,
  guardarPinMaestro,
  restablecerPinVerificandoAuth,
  listarServicios,
  guardarServicio,
  eliminarServicio,
  probarServicio
} from './boveda.js';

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

  // Inputs cuenta y contraseña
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

  // Header widget
  const idAva = $('pfIdAva');
  const idNombre = $('pfIdNombre');
  const idHandle = $('pfIdHandle');
  const idEmail = $('pfIdEmail');
  const idRol = $('pfIdRol');

  // Bóveda DOM
  const vaultLockIco = $('pfVaultStatusIcon');
  const vaultActions = $('pfVaultHeaderActions');
  const selAgregar = $('pfSelAgregarServicio');
  const secCrearPin = $('pfSecCrearPin');
  const secBloqueada = $('pfSecBloqueada');
  const secDesbloqueada = $('pfSecDesbloqueada');
  const inNuevoPin = $('pfInpNuevoPinMaster');
  const btnCrearPin = $('btnPfCrearPinMaster');
  const txtCrearMsg = $('pfTxtCrearPinMsg');
  const inPinVal = $('pfInpPinValidar');
  const btnDesbloquear = $('btnPfDesbloquear');
  const txtPinErr = $('pfTxtPinError');
  const btnToggleRec = $('btnPfToggleRecuperar');
  const boxRec = $('pfBoxRecuperarPin');
  const inPassRec = $('pfInpPassRecuperar');
  const btnRestPin = $('btnPfRestablecerPin');
  const txtRecMsg = $('pfTxtRecuperarMsg');
  const srvLista = $('pfServiciosLista');
  const cardNuevo = $('pfCardNuevoServicio');
  const inNuevoId = $('pfInpNuevoId');
  const inNuevoNom = $('pfInpNuevoNombre');
  const inNuevoKey = $('pfInpNuevoKey');
  const btnGuardarNuevo = $('btnPfGuardarNuevo');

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

  // Cargar datos iniciales desde wismile
  if (inNombre) inNombre.value = sesionOriginal.nombre || '';
  if (inApellidos) inApellidos.value = sesionOriginal.apellidos || '';
  if (inUsuario) inUsuario.value = sesionOriginal.usuario || '';
  if (inEmail) inEmail.value = sesionOriginal.email || '';
  if (inAvatar) inAvatar.value = sesionOriginal.avatar || '/smile.avif';
  syncHeaderCard();

  [inNombre, inApellidos, inUsuario, inAvatar].forEach((el) => {
    el?.addEventListener('input', syncHeaderCard);
  });

  // Comprobar proveedor Auth para tarjeta Contraseña / Recuperar PIN
  loadAuth()
    .then(({ auth }) => {
      const user = auth?.currentUser;
      const usaPass = user ? user.providerData?.some((p) => p.providerId === 'password') : true;
      if (noteGoogle) noteGoogle.hidden = Boolean(usaPass);
      if (formPass) formPass.hidden = !usaPass;
      if (inPassRec) inPassRec.hidden = !usaPass;
      const hintRec = $('pfRecoverHint');
      if (hintRec && !usaPass) {
        hintRec.textContent = 'Verifica tu identidad con Google para restablecer tu PIN de 4 dígitos:';
      }
    })
    .catch(() => {});

  // ─── 1. ACTUALIZAR PERFIL REAL (smiles/{uid} + Auth displayName) ───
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
          nombre,
          apellidos,
          usuario,
          avatar,
          iniciales,
          actualizado: serverTimestamp()
        })
      ];
      if (auth?.currentUser) {
        tareas.push(updateProfile(auth.currentUser, { displayName: nombreCompleto }));
      }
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

  // ─── 2. CAMBIO REAL DE CONTRASEÑA (Firebase Auth) ───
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

  // ─── 3. BÓVEDA DE SERVICIOS (PIN + AES-GCM) ───
  function mostrarEstadoBoveda(estado) {
    if (secCrearPin) secCrearPin.hidden = estado !== 'crear';
    if (secBloqueada) secBloqueada.hidden = estado !== 'bloqueada';
    if (secDesbloqueada) secDesbloqueada.hidden = estado !== 'desbloqueada';
    if (vaultActions) vaultActions.hidden = estado !== 'desbloqueada';

    if (vaultLockIco) {
      const unlocked = estado === 'desbloqueada';
      vaultLockIco.className = `pf-vault-lock ${unlocked ? 'is-unlocked' : 'is-locked'}`;
      vaultLockIco.innerHTML = `<i class="fa-solid ${unlocked ? 'fa-lock-open' : 'fa-lock'}" aria-hidden="true"></i>`;
    }
  }

  function crearTarjetaServicio(srv) {
    const card = document.createElement('div');
    card.className = 'pf-subcard';
    card.dataset.srvId = srv.id;

    const head = document.createElement('div');
    head.className = 'pf-sub-head';

    const left = document.createElement('div');
    left.className = 'pf-srv-id';
    const icoBox = document.createElement('span');
    icoBox.className = 'pf-srv-ico';
    icoBox.innerHTML = `<i class="${srv.icono || 'fa-solid fa-key'}" aria-hidden="true"></i>`;
    const meta = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = srv.nombre;
    const desc = document.createElement('small');
    desc.textContent = srv.descripcion;
    meta.append(title, desc);
    left.append(icoBox, meta);

    const pill = document.createElement('span');
    pill.className = `pf-srv-pill ${srv.activo ? '' : 'is-off'}`;
    pill.textContent = srv.activo ? 'ACTIVO' : 'PAUSADO';
    head.append(left, pill);

    const passWrap = document.createElement('div');
    passWrap.className = 'pf-pass-wrap';
    const inp = document.createElement('input');
    inp.type = 'password';
    inp.className = 'pf-input';
    inp.value = srv.keyServicio || '';
    inp.placeholder = srv.placeholder || 'Clave o token...';
    inp.autocomplete = 'off';

    const eyeBtn = document.createElement('button');
    eyeBtn.type = 'button';
    eyeBtn.className = 'pf-eye-btn';
    eyeBtn.ariaLabel = 'Mostrar/Ocultar clave';
    eyeBtn.innerHTML = '<i class="fa-solid fa-eye" aria-hidden="true"></i>';
    eyeBtn.addEventListener('click', () => {
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      eyeBtn.innerHTML = `<i class="fa-solid ${show ? 'fa-eye-slash' : 'fa-eye'}" aria-hidden="true"></i>`;
    });
    passWrap.append(inp, eyeBtn);

    const foot = document.createElement('div');
    foot.className = 'pf-srv-foot';

    const lblChk = document.createElement('label');
    lblChk.className = 'pf-chk';
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = Boolean(srv.activo);
    chk.addEventListener('change', () => {
      pill.textContent = chk.checked ? 'ACTIVO' : 'PAUSADO';
      pill.classList.toggle('is-off', !chk.checked);
    });
    const spanChk = document.createElement('span');
    spanChk.textContent = 'Consumir activamente';
    lblChk.append(chk, spanChk);

    const btns = document.createElement('div');
    btns.className = 'pf-srv-btns';

    if (srv.permiteTest) {
      const btnTest = document.createElement('button');
      btnTest.type = 'button';
      btnTest.className = 'ps-btn pf-btn-sm';
      btnTest.innerHTML = '<i class="fa-solid fa-bolt" aria-hidden="true"></i><span>Probar</span>';
      btnTest.addEventListener('click', async () => {
        wiSpin(btnTest, true, 'Probando...');
        try {
          const r = await probarServicio(srv.id, inp.value);
          Notificacion(r.mensaje, 'success');
        } catch (err) {
          Notificacion(err?.message || 'Prueba fallida.', 'error');
        } finally {
          wiSpin(btnTest, false);
        }
      });
      btns.appendChild(btnTest);
    }

    const btnSave = document.createElement('button');
    btnSave.type = 'button';
    btnSave.className = 'ps-btn ps-btn-primary pf-btn-sm';
    btnSave.innerHTML = '<i class="fa-solid fa-circle-check" aria-hidden="true"></i><span>Guardar</span>';
    btnSave.addEventListener('click', async () => {
      const val = inp.value.trim();
      if (!val) return Notificacion('Ingresa la credencial antes de guardar.', 'warning');
      wiSpin(btnSave, true, 'Cifrando...');
      try {
        await guardarServicio(srv.id, {
          keyPlana: val,
          activo: chk.checked,
          nombre: srv.nombre,
          descripcion: srv.descripcion,
          icono: srv.icono
        });
        Notificacion(`${srv.nombre} guardado y cifrado (AES-GCM).`, 'success');
      } catch (err) {
        console.error('[boveda save]', err);
        Notificacion('No se pudo guardar la credencial.', 'error');
      } finally {
        wiSpin(btnSave, false);
      }
    });
    btns.appendChild(btnSave);

    const btnDel = document.createElement('button');
    btnDel.type = 'button';
    btnDel.className = 'ps-btn pf-btn-sm pf-btn-del';
    btnDel.title = 'Eliminar servicio';
    btnDel.innerHTML = '<i class="fa-solid fa-trash" aria-hidden="true"></i>';
    btnDel.addEventListener('click', async () => {
      const ok = await wiConfirmar(`¿Eliminar <strong>${srv.nombre}</strong> de tu bóveda cifrada?`, {
        titulo: 'Eliminar Credencial',
        tipo: 'danger',
        siTexto: 'Eliminar',
        noTexto: 'Cancelar'
      });
      if (!ok) return;
      try {
        await eliminarServicio(srv.id);
        await cargarListaServicios();
        Notificacion(`${srv.nombre} eliminado.`, 'info');
      } catch (err) {
        Notificacion('Error al eliminar el servicio.', 'error');
      }
    });
    btns.appendChild(btnDel);

    foot.append(lblChk, btns);
    card.append(head, passWrap, foot);
    return card;
  }

  async function cargarListaServicios() {
    if (!srvLista) return;
    const lista = await listarServicios();
    srvLista.replaceChildren(...lista.map(crearTarjetaServicio));
  }

  obtenerEstadoPin()
    .then((est) => {
      mostrarEstadoBoveda(est.tienePin ? 'bloqueada' : 'crear');
      if (est.bloqueado && txtPinErr) {
        txtPinErr.textContent = 'Bóveda bloqueada por intentos fallidos. Usa "¿Olvidaste tu PIN?" para restablecerlo.';
      }
    })
    .catch(() => mostrarEstadoBoveda('crear'));

  btnCrearPin?.addEventListener('click', async () => {
    const pin = (inNuevoPin?.value || '').trim();
    if (!/^\d{4}$/.test(pin)) {
      if (txtCrearMsg) {
        txtCrearMsg.className = 'pf-msg is-err';
        txtCrearMsg.textContent = 'El PIN debe ser de 4 dígitos numéricos.';
      }
      return;
    }
    wiSpin(btnCrearPin, true, 'Guardando...');
    try {
      await guardarPinMaestro(pin);
      if (inNuevoPin) inNuevoPin.value = '';
      if (txtCrearMsg) txtCrearMsg.textContent = '';
      mostrarEstadoBoveda('desbloqueada');
      await cargarListaServicios();
      Notificacion('PIN Maestro guardado en seguridad/pin.', 'success');
    } catch (err) {
      Notificacion(err?.message || 'No se pudo guardar el PIN.', 'error');
    } finally {
      wiSpin(btnCrearPin, false);
    }
  });

  btnDesbloquear?.addEventListener('click', async () => {
    const pin = (inPinVal?.value || '').trim();
    if (!/^\d{4}$/.test(pin)) {
      if (txtPinErr) txtPinErr.textContent = 'Ingresa tu PIN de 4 dígitos.';
      return;
    }
    wiSpin(btnDesbloquear, true, 'Validando...');
    try {
      const res = await validarPinMaestro(pin);
      if (!res.ok) {
        if (txtPinErr) txtPinErr.textContent = res.mensaje;
        return;
      }
      if (inPinVal) inPinVal.value = '';
      if (txtPinErr) txtPinErr.textContent = '';
      mostrarEstadoBoveda('desbloqueada');
      await cargarListaServicios();
    } finally {
      wiSpin(btnDesbloquear, false);
    }
  });

  inPinVal?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); btnDesbloquear?.click(); } });
  inNuevoPin?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); btnCrearPin?.click(); } });

  btnToggleRec?.addEventListener('click', () => {
    if (boxRec) boxRec.hidden = !boxRec.hidden;
  });

  btnRestPin?.addEventListener('click', async () => {
    wiSpin(btnRestPin, true, 'Verificando...');
    try {
      const r = await restablecerPinVerificandoAuth(inPassRec?.value || '');
      if (txtRecMsg) {
        txtRecMsg.className = `pf-msg ${r.ok ? 'is-ok' : 'is-err'}`;
        txtRecMsg.textContent = r.mensaje;
      }
      if (r.ok) {
        if (inPassRec) inPassRec.value = '';
        if (boxRec) boxRec.hidden = true;
        mostrarEstadoBoveda('crear');
      }
    } finally {
      wiSpin(btnRestPin, false);
    }
  });

  selAgregar?.addEventListener('change', async () => {
    const id = selAgregar.value;
    selAgregar.value = '';
    if (!id) return;
    if (id === 'custom') {
      if (cardNuevo) cardNuevo.hidden = false;
      inNuevoId?.focus();
      return;
    }
    if (srvLista?.querySelector(`[data-srv-id="${id}"]`)) {
      Notificacion(`${SERVICIOS_PRESETS[id]?.nombre || id} ya está en tu bóveda.`, 'info');
      return;
    }
    const preset = SERVICIOS_PRESETS[id];
    if (preset && srvLista) {
      srvLista.prepend(crearTarjetaServicio({ ...preset, keyServicio: '', activo: true }));
    }
  });

  $('btnPfCancelarNuevo')?.addEventListener('click', () => {
    if (cardNuevo) cardNuevo.hidden = true;
  });

  btnGuardarNuevo?.addEventListener('click', async () => {
    const id = (inNuevoId?.value || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    const nombre = (inNuevoNom?.value || '').trim() || id;
    const key = (inNuevoKey?.value || '').trim();
    if (!id || !key) return Notificacion('Completa el ID y la credencial.', 'warning');

    wiSpin(btnGuardarNuevo, true, 'Cifrando...');
    try {
      await guardarServicio(id, { keyPlana: key, nombre, activo: true });
      if (cardNuevo) cardNuevo.hidden = true;
      if (inNuevoId) inNuevoId.value = '';
      if (inNuevoNom) inNuevoNom.value = '';
      if (inNuevoKey) inNuevoKey.value = '';
      await cargarListaServicios();
      Notificacion(`${nombre} guardado en tu bóveda.`, 'success');
    } catch {
      Notificacion('Error al guardar el servicio personalizado.', 'error');
    } finally {
      wiSpin(btnGuardarNuevo, false);
    }
  });

  $('btnPfBloquearBoveda')?.addEventListener('click', () => {
    if (srvLista) srvLista.replaceChildren();
    mostrarEstadoBoveda('bloqueada');
    Notificacion('Bóveda bloqueada.', 'info');
  });

  $('btnPfCambiarPin')?.addEventListener('click', () => {
    mostrarEstadoBoveda('crear');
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

  // Ctrl+S desde personal.js dispara guardar perfil si estamos en /personal/perfil
  if (!window.__twPerfilSaveListen) {
    window.__twPerfilSaveListen = true;
    window.addEventListener('wi:guardar-modulo', (e) => {
      if (e.detail === 'perfil') $('btnPfGuardar')?.click();
    });
  }
}
