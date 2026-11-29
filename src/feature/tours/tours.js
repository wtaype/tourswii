// src/feature/tours/tours.js
// 🏜️ Controlador Cliente Detalle de Tour — Galería (@widev/galeria.js), Calculadora WhatsApp, FAQs & wimoneda

import { wiGaleria, abrirGaleria } from '@widev/galeria.js';
import { wiVista } from '@widev/animacion.js';
import { formatearTarifa } from '@semillas/tourswii.js';
import { obtenerAppLocal } from '@feature/personal/modulos/app/dataApp.js';
import {
  obtenerToursLocal,
  obtenerAjustesToursLocal,
  construirUrlWhatsAppTour
} from '@feature/personal/modulos/productos/dataProductos.js';

const $ = (id) => document.getElementById(id);

function getMoneda() {
  try {
    const c = localStorage.getItem('wimoneda');
    return c === 'pen' || c === 'usd' ? c : (obtenerAppLocal().tarifas?.monedaPrincipal || 'usd');
  } catch {
    return 'usd';
  }
}

export function initTours() {
  const root = $('tourDetallePage');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const docId = root.dataset.docId || '';
  const slug = root.dataset.slug || '';
  const lang = document.documentElement?.lang || 'es';
  const tours = obtenerToursLocal();
  const tour = tours.find((t) => t.docId === docId || t.slug === slug) || {
    docId,
    slug,
    precios: {
      pen: Number(root.dataset.pen || 0),
      usd: Number(root.dataset.usd || 0)
    }
  };
  const ajustes = obtenerAjustesToursLocal();
  const appContacto = obtenerAppLocal().contacto;

  // 1. Galería + Lightbox único desde @widev/galeria.js
  if (!window.__twTourPageGaleria) {
    window.__twTourPageGaleria = wiGaleria('.tw-tp-gal-img', { altFallback: slug });
  }

  let galIdxActivo = 0;
  const heroImg = $('tpGalHeroImg');
  const capEl = $('tpGalCap');
  const thumbs = Array.from(root.querySelectorAll('.tw-tp-thumb'));

  thumbs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      galIdxActivo = idx;
      thumbs.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      const img = btn.querySelector('img');
      if (img && heroImg instanceof HTMLImageElement) {
        heroImg.src = img.src;
        heroImg.alt = img.alt;
        if (capEl) capEl.textContent = img.alt || '';
      }
    });
  });

  const abrirLightboxActual = () => {
    const imgs = Array.from(root.querySelectorAll('.tw-tp-gal-img'));
    const target = imgs[galIdxActivo] || imgs[0];
    if (target instanceof HTMLImageElement) {
      abrirGaleria(target, '.tw-tp-gal-img', capEl?.textContent || slug);
    }
  };

  $('tpGalOpenBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    abrirLightboxActual();
  });
  $('tpGalMain')?.addEventListener('click', abrirLightboxActual);
  $('tpGalMain')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      abrirLightboxActual();
    }
  });

  // 2. Calculadora de Reserva + WhatsApp
  const fechaInp = $('tpFecha');
  const horarioSel = $('tpHorario');
  const paxValEl = $('tpPaxVal');
  const totalEl = $('tpTotal');
  const waBtn = $('tpWaBtn');

  if (fechaInp instanceof HTMLInputElement && !fechaInp.value) {
    const h = new Date();
    fechaInp.min = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
  }

  let pax = 1;
  const actualizarCalculo = (moneda = getMoneda()) => {
    const pen = Number(tour.precios?.pen || root.dataset.pen || 0);
    const usd = Number(tour.precios?.usd || root.dataset.usd || 0);
    if (paxValEl) paxValEl.textContent = String(pax);
    if (totalEl) {
      totalEl.setAttribute('data-price-pax', String(pax));
      totalEl.textContent = formatearTarifa(pen, usd, moneda, pax);
    }
    const fechaTxt = fechaInp instanceof HTMLInputElement && fechaInp.value ? fechaInp.value.replace(/-/g, '/') : '';
    const horaTxt = horarioSel instanceof HTMLSelectElement ? horarioSel.value : '';
    if (waBtn) {
      waBtn.setAttribute('href', construirUrlWhatsAppTour({
        tour,
        ajustes,
        appContacto,
        lang,
        moneda,
        pax,
        fecha: fechaTxt,
        horario: horaTxt,
        detalle: true
      }));
    }
  };

  $('tpPaxMinus')?.addEventListener('click', () => {
    if (pax > 1) { pax--; actualizarCalculo(); }
  });
  $('tpPaxPlus')?.addEventListener('click', () => {
    if (pax < 20) { pax++; actualizarCalculo(); }
  });
  fechaInp?.addEventListener('change', () => actualizarCalculo());
  horarioSel?.addEventListener('change', () => actualizarCalculo());

  actualizarCalculo();

  window.__twTourMonedaHandler && window.removeEventListener('wimoneda-changed', window.__twTourMonedaHandler);
  window.__twTourMonedaHandler = (e) => actualizarCalculo(e?.detail || getMoneda());
  window.addEventListener('wimoneda-changed', window.__twTourMonedaHandler);

  // 3. Acordeón FAQs
  root.querySelectorAll('.tw-tp-faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.tw-tp-faq');
      if (!item) return;
      const open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // 4. Animaciones suaves progresivas
  wiVista('#tourDetallePage .tw-tp-anim', null, { anim: 'wi_fadeUp', stagger: 90 });
}

if (typeof document !== 'undefined' && !window.__twToursPageEvt) {
  window.__twToursPageEvt = true;
  document.addEventListener('astro:page-load', initTours);
}

initTours();
