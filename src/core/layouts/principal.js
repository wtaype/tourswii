// src/core/layouts/principal.js
// ⚡ Orquestador único de cliente (Principal + cargador de features vía wiSmart)
// Imports directos a @widev/*.js (cero barril @widev)

import { configurar } from '@semillas';
import { obtenerTema, aplicarTema, alternarTema, escucharTemaSistema } from '@widev/tema.js';
import { wiSmart } from '@widev/wismart.js';
import { getIdioma } from '@idioma';

const TEMA_DEFECTO = configurar.temaDefecto || 'luz';
const featureScripts = import.meta.glob('../../feature/*/*.js');

function syncTemaUI() {
  const tema = document.documentElement.dataset.theme || obtenerTema(TEMA_DEFECTO);
  document.documentElement.classList.toggle('noche', tema === 'noche');
  document.querySelectorAll('[data-tema-ico]').forEach((ico) => {
    ico.className = tema === 'noche' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  });
}

function despacharModulo() {
  const root = document.getElementById('twModuloRoot');
  const mod = root?.dataset.modulo;
  const ruta = mod ? `../../feature/${mod}/${mod}.js` : '';
  if (ruta && featureScripts[ruta]) {
    wiSmart({ js: [() => featureScripts[ruta]()] });
  }
}

function initPrincipal() {
  document.documentElement.lang = getIdioma(window.location.pathname);
  syncTemaUI();
  despacharModulo();
}

if (typeof window !== 'undefined' && !window.__twPrincipalReady) {
  window.__twPrincipalReady = true;

  escucharTemaSistema(() => syncTemaUI());

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="toggle-tema"]');
    if (btn) {
      alternarTema();
      syncTemaUI();
    }
  });

  document.addEventListener('astro:after-swap', () => {
    aplicarTema(obtenerTema(TEMA_DEFECTO), false);
    syncTemaUI();
  });

  document.addEventListener('astro:page-load', initPrincipal);
}
