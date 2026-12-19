// src/feature/inicio/inicio.js
// ⚡ Orquestador Ligero de Portada (0 KB dataProductos/Firebase en PROD · Refresh automático en DEV)

import { wiVista } from '@widev/animacion.js';
import { getls, savels } from '@widev/storage.js';
import { wicopy } from '@widev/copy.js';
import '@widev/witip.js';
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

const observarSeccion = (sel, cargar) => {
  const el = document.querySelector(sel);
  if (!el) return;
  if (!('IntersectionObserver' in window)) {
    cargar().catch(() => {});
    return;
  }
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) {
      io.disconnect();
      cargar().catch(() => {});
    }
  }, { rootMargin: '260px' });
  io.observe(el);
};

export function initInicio() {
  const root = document.getElementById('hero');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  actualizarEnlacesWhatsAppTours();
  wiVista('#tours .sb-tour-card', null, { anim: 'wi_fadeUp', stagger: 110 });
  syncResumenReviewsInicio();
  observarSeccion('#tours', () => import('./secciones/tours/toursLikes.js').then((m) => m.initToursLikes()));
  observarSeccion('#blog', () => import('./secciones/blog/blogHome.js').then((m) => m.initBlogHome()));
  observarSeccion('#confianza', () => import('./secciones/confianza/confianza.js').then((m) => m.initConfianza()));
  observarSeccion('#que-llevar', () => import('./secciones/cosas/cosas.js').then((m) => m.initCosas()));
  observarSeccion('#ubicacion', async () => {
    const ifr = document.querySelector('#ubicacion iframe[data-map-src]');
    if (ifr && !ifr.getAttribute('src')) ifr.setAttribute('src', ifr.getAttribute('data-map-src') || '');
  });

  const copyBtn = document.querySelector('#ubicacion [data-copy-addr]');
  if (copyBtn instanceof HTMLElement && !copyBtn.dataset.bound) {
    copyBtn.dataset.bound = '1';
    copyBtn.addEventListener('click', () => {
      const addr = copyBtn.dataset.copyAddr || '';
      const msg = copyBtn.dataset.copiedTxt || '¡Copiado!';
      wicopy(addr, copyBtn, msg);
      copyBtn.classList.add('is-copied');
      const ico = copyBtn.querySelector('i');
      if (ico) ico.className = 'fa-solid fa-check';
      clearTimeout(Number(copyBtn.dataset.tm || 0));
      copyBtn.dataset.tm = String(setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        if (ico) ico.className = 'fa-regular fa-copy';
      }, 1800));
    });
  }

  if (import.meta.env.DEV) {
    Promise.all([
      import('@feature/personal/modulos/app/dataApp.js'),
      import('@feature/personal/modulos/productos/dataProductos.js')
    ]).then(([a, p]) => {
      a.sincronizarAppD1(false).catch(() => {});
      p.sincronizarToursD1(false).catch(() => {});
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

function syncResumenReviewsInicio() {
  const grid = document.getElementById('twToursGrid');
  if (!grid) return;

  const pintar = (res) => {
    if (!res || typeof res !== 'object') return;
    grid.querySelectorAll('.sb-tour-card[data-slug]').forEach((card) => {
      const info = res[card.getAttribute('data-slug') || ''];
      if (!info || Number(info.total) <= 0) return;
      const prom = Number(info.promedio || 5).toFixed(1);
      const top = card.querySelector('[data-rev-top]');
      if (top) {
        top.hidden = false;
        const b = top.querySelector('b');
        if (b) b.textContent = prom;
      }
      const meta = card.querySelector('[data-rev-meta]');
      if (meta) {
        meta.hidden = false;
        const b = meta.querySelector('b');
        const sp = meta.querySelector('span');
        if (b) b.textContent = prom;
        if (sp) sp.textContent = `(${info.total} ${meta.getAttribute('data-lbl') || 'reseñas'})`;
      }
    });
  };

  const cache = getls('tw_rev_resumen_cache');
  if (cache) pintar(cache);

  let pedido = false;
  const revalidar = () => {
    if (pedido) return;
    pedido = true;
    fetch('/api/reviews')
      .then((r) => r.json().catch(() => null))
      .then((data) => {
        const res = data?.ok ? data.resumen : null;
        if (!res) return;
        savels('tw_rev_resumen_cache', res, 0.25);
        pintar(res);
      })
      .catch(() => {});
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        io.disconnect();
        revalidar();
      }
    }, { rootMargin: '300px' });
    io.observe(grid);
  }
  if ('requestIdleCallback' in window) {
    requestIdleCallback(revalidar, { timeout: 2200 });
  } else {
    setTimeout(revalidar, 900);
  }
}
