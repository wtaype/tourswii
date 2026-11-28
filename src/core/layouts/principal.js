// src/core/layouts/principal.js
// ⚡ Orquestador único cliente (0 CSS externos, 2 JS iniciales, sin barril @widev)
// Controla: Tema (witema), Moneda (wimoneda), Dropdown 10 idiomas, Scroll sticky/TopFloat y wiSmart

import { configurar } from '@semillas';
import { tourswii, formatearTarifa } from '@semillas/tourswii.js';
import { obtenerTema, aplicarTema, alternarTema, escucharTemaSistema } from '@widev/tema.js';
import { wiSmart } from '@widev/wismart.js';
import { getIdioma } from '@idioma';

const TEMA_DEFECTO = configurar.temaDefecto || 'luz';
const MONEDA_KEY = configurar.storageKeys.moneda || 'wimoneda';
const MONEDA_DEFECTO = tourswii.monedas.defecto || 'usd';
const featureScripts = import.meta.glob('../../feature/*/*.js');

let toastTimer = null;

function getMoneda() {
  try {
    const c = localStorage.getItem(MONEDA_KEY);
    return c === 'pen' || c === 'usd' ? c : MONEDA_DEFECTO;
  } catch {
    return MONEDA_DEFECTO;
  }
}

function syncMonedaUI(curr = getMoneda()) {
  document.documentElement.dataset.currency = curr;
  document.querySelectorAll('.sb-curr-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.curr === curr);
  });
  document.querySelectorAll('[data-price-pen][data-price-usd]').forEach((el) => {
    const pax = Number(el.dataset.pricePax || 1);
    el.textContent = formatearTarifa(el.dataset.pricePen, el.dataset.priceUsd, curr, pax);
  });
}

function setMoneda(curr) {
  const next = curr === 'pen' ? 'pen' : 'usd';
  try { localStorage.setItem(MONEDA_KEY, next); } catch {}
  syncMonedaUI(next);
  window.dispatchEvent(new CustomEvent('wimoneda-changed', { detail: next }));
}

function syncTemaUI() {
  const tema = document.documentElement.dataset.theme || obtenerTema(TEMA_DEFECTO);
  document.documentElement.classList.toggle('noche', tema === 'noche');
  document.querySelectorAll('[data-tema-ico]').forEach((ico) => {
    ico.className = tema === 'noche' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  });
}

function showToast(msg) {
  const el = document.getElementById('twToast');
  if (!el || !msg) return;
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2600);
}

function despacharModulo() {
  const root = document.getElementById('twModuloRoot');
  const mod = root?.dataset.modulo;
  const ruta = mod ? `../../feature/${mod}/${mod}.js` : '';
  if (ruta && featureScripts[ruta]) {
    wiSmart({ js: [() => featureScripts[ruta]()] });
  }
}

function syncScrollUI() {
  const y = window.scrollY;
  document.getElementById('sbHeader')?.classList.toggle('is-scrolled', y > 40);
  document.getElementById('twTopFloat')?.classList.toggle('is-visible', y > 420);
}

function initPrincipal() {
  document.documentElement.lang = getIdioma(window.location.pathname);
  syncTemaUI();
  syncMonedaUI();
  syncScrollUI();
  despacharModulo();
}

if (typeof window !== 'undefined' && !window.__twPrincipalReady) {
  window.__twPrincipalReady = true;

  escucharTemaSistema(() => syncTemaUI());

  window.addEventListener('scroll', syncScrollUI, { passive: true });

  document.addEventListener('click', (e) => {
    const langDrop = document.getElementById('sbLangDrop');
    const langBtn = document.getElementById('sbLangBtn');

    if (langBtn && langBtn.contains(e.target)) {
      e.stopPropagation();
      const open = langDrop?.classList.toggle('is-open');
      langBtn.setAttribute('aria-expanded', String(Boolean(open)));
      return;
    }

    if (langDrop && !langDrop.contains(e.target)) {
      langDrop.classList.remove('is-open');
      langBtn?.setAttribute('aria-expanded', 'false');
    }

    const currBtn = e.target.closest('.sb-curr-btn');
    if (currBtn) {
      setMoneda(currBtn.dataset.curr);
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      const action = actionBtn.getAttribute('data-action');
      if (action === 'toggle-tema') {
        alternarTema();
        syncTemaUI();
        return;
      }
      if (action === 'open-auth') {
        showToast(actionBtn.getAttribute('aria-label') || 'Acceso · Fase 3');
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('sbLangDrop')?.classList.remove('is-open');
      document.getElementById('sbLangBtn')?.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('astro:after-swap', () => {
    aplicarTema(obtenerTema(TEMA_DEFECTO), false);
    syncTemaUI();
    syncMonedaUI();
  });

  document.addEventListener('astro:page-load', initPrincipal);
}
