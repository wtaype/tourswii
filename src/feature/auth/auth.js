// src/feature/auth/auth.js
// 🔐 Orquestador del modal de Auth (cargado bajo demanda) y vista /login

import authCss from './auth.css?inline';
import { wiTip } from '@widev/witip.js';
import { ROL_PATH, wiAuth } from './sesion.js';
import {
  checkGoogleBtn,
  checkLoginBtn,
  completarRegistroGoogle,
  iniciarGoogleSSO,
  iniciarSesion,
  tplLogin,
  tplUsername
} from './vistas/login.js';
import {
  checkField,
  checkRegisterBtn,
  reglas,
  registrarUsuario,
  tplRegistrar
} from './vistas/registro.js';
import { enviarEnlaceRecuperacion, tplRestablecer } from './vistas/recuperar.js';

let vTimeout = null;
let listenersIniciados = false;

const tpls = {
  login: tplLogin,
  registrar: tplRegistrar,
  restablecer: tplRestablecer,
  username: tplUsername
};

function setupFormState(v) {
  const form = document.getElementById('liForm');
  if (!form) return;
  form.querySelector('input')?.focus();

  const syncBtn = () => {
    if (v === 'login') checkLoginBtn();
    else if (v === 'registrar') checkRegisterBtn();
    else if (v === 'username') checkGoogleBtn();
  };

  if (v === 'login') {
    const btn = document.getElementById('Login');
    if (btn) { btn.classList.add('inactivo'); btn.disabled = true; }
  } else if (v === 'registrar') {
    const btn = document.getElementById('Registrar');
    if (btn) { btn.classList.add('inactivo'); btn.disabled = true; }
  } else if (v === 'username') {
    const btn = document.getElementById('CompletarGoogle');
    if (btn) { btn.classList.add('inactivo'); btn.disabled = true; }
  }
  requestAnimationFrame(syncBtn);
  setTimeout(syncBtn, 150);
}

export const swap = (v) => {
  wiTip.ocultar();
  const form = document.getElementById('liForm');
  if (!form || !tpls[v]) return;
  form.innerHTML = tpls[v]();
  form.setAttribute('data-vista', v);
  form.closest('.wilg_card')?.classList.toggle('modo-registro', v === 'registrar');
  setTimeout(() => setupFormState(v), 25);
};

export const cerrarModalAuth = () => {
  wiTip.ocultar();
  const modal = document.getElementById('wi_auth_modal');
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => modal.remove(), 180);
  }
};

export const initListeners = () => {
  if (listenersIniciados || typeof window === 'undefined') return;
  listenersIniciados = true;

  document.addEventListener('submit', (e) => {
    if (e.target.closest?.('#liForm')) e.preventDefault();
  });

  document.addEventListener('click', async (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    if (target.matches('.modalX') || target.closest('.modalX')) {
      e.preventDefault();
      return cerrarModalAuth();
    }

    const modal = document.getElementById('wi_auth_modal');
    if (modal && target === modal) return cerrarModalAuth();

    const ojo = target.closest('.wilg_ojo');
    if (ojo) {
      const input = ojo.previousElementSibling;
      if (input) {
        const esPass = input.getAttribute('type') === 'password';
        input.setAttribute('type', esPass ? 'text' : 'password');
        ojo.classList.toggle('fa-eye', !esPass);
        ojo.classList.toggle('fa-eye-slash', esPass);
      }
      return;
    }

    if (target.closest('.wilg_reg')) { e.preventDefault(); return swap('registrar'); }
    if (target.closest('.wilg_rec')) { e.preventDefault(); return swap('restablecer'); }
    if (target.closest('.wilg_log')) { e.preventDefault(); return swap('login'); }

    const btnGoogle = target.closest('#btnGoogle');
    if (btnGoogle) { e.preventDefault(); return iniciarGoogleSSO(btnGoogle, (v) => swap(v)); }

    const btnCompletar = target.closest('#CompletarGoogle');
    if (btnCompletar) { e.preventDefault(); return completarRegistroGoogle(btnCompletar); }

    const btnLogin = target.closest('#Login');
    if (btnLogin) { e.preventDefault(); return iniciarSesion(btnLogin); }

    const btnReg = target.closest('#Registrar');
    if (btnReg) { e.preventDefault(); return registrarUsuario(btnReg); }

    const btnRec = target.closest('#Recuperar');
    if (btnRec) { e.preventDefault(); return enviarEnlaceRecuperacion(btnRec); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarModalAuth();
  });

  document.addEventListener('keyup', (e) => {
    const t = e.target;
    if (e.key !== 'Enter' || !(t instanceof Element) || !t.closest('#liForm input')) return;
    const id = t.id;
    if (id === 'password') document.getElementById('Login')?.click();
    if (id === 'regPassword1') document.getElementById('Registrar')?.click();
    if (id === 'recEmail') document.getElementById('Recuperar')?.click();
    if (id === 'regUsuarioGoogle') document.getElementById('CompletarGoogle')?.click();
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (!(t instanceof Element) || !t.closest('#liForm input')) return;
    const { id } = t;
    if (id === 'email' || id === 'password') checkLoginBtn();
    if (id === 'regUsuarioGoogle') checkGoogleBtn();
    if (reglas[id]) {
      checkRegisterBtn();
      clearTimeout(vTimeout);
      vTimeout = setTimeout(() => checkField(t), 280);
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!(t instanceof Element) || !t.closest('#liForm')) return;
    const id = t.id;
    if (id === 'email' || id === 'password') checkLoginBtn();
    if (id === 'checkTerminosRegistro' || reglas[id]) checkRegisterBtn();
    if (id === 'checkTerminosGoogle' || id === 'regUsuarioGoogle') checkGoogleBtn();
  });

  document.addEventListener('auth:swap', (e) => {
    if (e.detail) swap(e.detail);
  });

  document.addEventListener('blur', (e) => {
    const t = e.target;
    if (t instanceof Element && t.closest('#liForm input') && reglas[t.id]) checkField(t, true);
  }, true);
};

export const abrirModalAuth = (vista = 'login') => {
  if (!document.getElementById('wiAuthModalCss')) {
    const s = document.createElement('style');
    s.id = 'wiAuthModalCss';
    s.textContent = authCss;
    document.head.appendChild(s);
  }
  initListeners();
  document.getElementById('wi_auth_modal')?.remove();

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div id="wi_auth_modal" class="active" role="dialog" aria-modal="true">
      <div class="wilg_card ${vista === 'registrar' ? 'modo-registro' : ''}">
        <button class="modalX wilg_cerrar" type="button" aria-label="Cerrar">&times;</button>
        <form id="liForm" data-vista="${vista}">${tpls[vista]()}</form>
      </div>
    </div>`;
  document.body.appendChild(wrapper.firstElementChild);
  setTimeout(() => setupFormState(vista), 30);
};

export const initAuth = () => {
  initListeners();
  const form = document.getElementById('liForm');
  if (!form || form.closest('#wi_auth_modal')) return;
  const wi = wiAuth.user;
  if (wi?.rol && ROL_PATH[wi.rol]) {
    window.location.replace(ROL_PATH[wi.rol]);
    return;
  }
  swap('login');
};

export const init = initAuth;
initAuth();
