// src/feature/personal/modulos/dashboard/dashboard.js
// 📊 Hidratación ligera del Dashboard (Saludo horario + Usuario + Tema en vivo)

import { getls } from '@widev/storage.js';
import { obtenerTema } from '@widev/tema.js';

function syncSaludoYUsuario() {
  const greetEl = document.getElementById('dbGreetingText');
  const iconEl = document.getElementById('dbHeroTimeIcon');
  const nameEl = document.getElementById('dbHeroUserName');

  const h = new Date().getHours();
  let saludo = 'Buenas noches';
  let ico = 'fa-solid fa-moon';
  if (h >= 5 && h < 12) {
    saludo = 'Buenos días';
    ico = 'fa-solid fa-sun';
  } else if (h >= 12 && h < 19) {
    saludo = 'Buenas tardes';
    ico = 'fa-solid fa-cloud-sun';
  }

  if (greetEl) greetEl.textContent = saludo;
  if (iconEl) iconEl.className = ico;

  const u = getls('wismile');
  if (nameEl && (u?.nombre || u?.usuario)) {
    nameEl.textContent = u.nombre ? u.nombre.split(' ')[0] : u.usuario;
  }
}

function syncTemaTexto() {
  const el = document.getElementById('dbLiveTema');
  if (!el) return;
  const t = document.documentElement.dataset.theme || obtenerTema('luz');
  el.textContent = t === 'noche' ? 'Noche (Navy & Oro)' : 'Luz (Arena Huacachina)';
}

export function inicializarDashboard() {
  if (!document.getElementById('panel-dashboard')) return;
  syncSaludoYUsuario();
  syncTemaTexto();

  if (!window.__twDashTemaListen) {
    window.__twDashTemaListen = true;
    window.addEventListener('witema-changed', syncTemaTexto);
  }
}
