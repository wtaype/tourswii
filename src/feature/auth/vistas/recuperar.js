// src/feature/auth/vistas/recuperar.js
// 🔑 Vista Recuperar Contraseña (carga Firebase Auth bajo demanda)

import { wiSpin } from '@widev/spin.js';
import { Mensaje } from '@widev/mensajes.js';
import { loadAuth } from '../firebaseLoader.js';
import { authHeaderHtml, campo, getAuthText, mapearErrorAuth } from './login.js';

export const tplRestablecer = () => {
  const txt = getAuthText();
  return `
  ${authHeaderHtml(txt.recuperar_titulo, txt.recuperar_sub)}
  ${campo('envelope', 'email', 'recEmail', txt.correo_ph, false, 'full', { name: 'email', ac: 'email', inputmode: 'email' })}
  <button type="button" id="Recuperar" class="wilg_btn">
    <i class="fa-solid fa-paper-plane" aria-hidden="true"></i> ${txt.btn_recuperar}
  </button>
  <div class="wilg_links_col">
    <span class="wilg_log wilg_foot_back"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> ${txt.volver_login}</span>
  </div>`;
};

export const enviarEnlaceRecuperacion = async (btn) => {
  const email = document.getElementById('recEmail')?.value.trim() || '';
  if (!email) return;

  const txt = getAuthText();
  wiSpin(btn, true, txt.sending_link);
  try {
    const { auth, hasFirebaseConfig, sendPasswordResetEmail } = await loadAuth();
    if (!hasFirebaseConfig()) {
      Mensaje(txt.err_config, 'error');
      return;
    }

    await sendPasswordResetEmail(auth, email);
    Mensaje(`${txt.reset_sent} ${email}!`, 'success');
  } catch (e) {
    console.error('[auth recuperar]', e);
    Mensaje(mapearErrorAuth(e), 'error');
  } finally {
    wiSpin(btn, false);
  }
};
