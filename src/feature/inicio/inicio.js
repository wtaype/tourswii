// src/feature/inicio/inicio.js
// ⚡ Orquestador Ligero de Portada (0 KB dataProductos/Firebase en PROD · Refresh automático en DEV)

import { wiVista } from '@widev/animacion.js';
import { getls } from '@widev/storage.js';
import { configurar, STORAGE_KEY, formatearTarifa, buildWaUrl } from '@semillas';

const getMonedaActual = () => {
  try {
    const c = localStorage.getItem(configurar.storageKeys.moneda);
    return c === 'pen' || c === 'usd' ? c : (getls(STORAGE_KEY)?.tarifas?.monedaPrincipal || 'usd');
  } catch {
    return 'usd';
  }
};

export function actualizarEnlacesWhatsAppTours(moneda = getMonedaActual()) {
  const grid = document.getElementById('twToursGrid');
  if (!grid) return;
  grid.querySelectorAll('[data-tc-wa]').forEach((waEl) => {
    const pen = Number(waEl.getAttribute('data-pen') || 0);
    const usd = Number(waEl.getAttribute('data-usd') || 0);
    const titulo = waEl.getAttribute('data-titulo') || 'Tour Huacachina';
    const horario = waEl.getAttribute('data-horario') || '3:00 PM';
    const tpl = waEl.getAttribute('data-wa-tpl') || 'Hola, quiero reservar "{tour}" ({precio}).';
    const tel = waEl.getAttribute('data-wa-tel') || '';
    const precio = formatearTarifa(pen, usd, moneda, 1);
    const msg = tpl
      .replace(/\{tour\}/g, titulo)
      .replace(/\{precio\}/g, precio)
      .replace(/\{fecha\}/g, 'Por definir')
      .replace(/\{pax\}/g, '1')
      .replace(/\{horario\}/g, horario)
      .replace(/\{total\}/g, precio);
    waEl.setAttribute('href', buildWaUrl(msg, tel));
  });
}

export function initInicio() {
  const root = document.getElementById('hero');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  actualizarEnlacesWhatsAppTours();
  wiVista('#tours .sb-tour-card', null, { anim: 'wi_fadeUp', stagger: 110 });

  if (import.meta.env.DEV) {
    Promise.all([
      import('@feature/personal/modulos/app/dataApp.js'),
      import('@feature/personal/modulos/productos/dataProductos.js')
    ]).then(([a, p]) => {
      a.sincronizarAppFirestore(false).catch(() => {});
      p.sincronizarToursFirestore(false).catch(() => {});
      if (!window.__twDevSyncEvt) {
        window.__twDevSyncEvt = true;
        [a.EVENTO_APP_ACTUALIZADO, p.EVENTO_TOURS_ACTUALIZADO, p.EVENTO_TOURS_AJUSTES_ACTUALIZADO]
          .forEach((ev) => window.addEventListener(ev, () => location.reload()));
      }
    }).catch(() => {});
  }

  if (!window.__twHeroMonedaEvt) {
    window.__twHeroMonedaEvt = true;
    window.addEventListener('wimoneda-changed', (e) => actualizarEnlacesWhatsAppTours(e?.detail || getMonedaActual()));
  }

  const navLinks = [...document.querySelectorAll('.sb-nav a[data-nav-anchor]')];
  const mobLinks = [...document.querySelectorAll('.sb-mobile-dock a[data-mob-anchor]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  if (sections.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const hash = `#${en.target.id}`;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.navAnchor === hash));
        mobLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.mobAnchor === hash));
      }),
      { rootMargin: '-45% 0px -45% 0px' }
    );
    sections.forEach((s) => io.observe(s));
  }
}

export const init = initInicio;
initInicio();
