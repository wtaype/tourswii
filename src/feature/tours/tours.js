// src/feature/tours/tours.js
// 🏜️ Controlador Cliente Detalle de Tour — Galería (@widev/galeria.js), Calculadora WA & wimoneda (0 KB dataProductos)

import { wiGaleria, abrirGaleria } from '@widev/galeria.js';
import { wiVista } from '@widev/animacion.js';
import { getls } from '@widev/storage.js';
import { configurar, STORAGE_KEY, WHATSAPP_DEFECTO, formatearTarifa, buildWaUrl } from '@semillas';

const $ = (id) => document.getElementById(id);

function getMoneda() {
  try {
    const c = localStorage.getItem(configurar.storageKeys.moneda);
    return c === 'pen' || c === 'usd' ? c : (getls(STORAGE_KEY)?.tarifas?.monedaPrincipal || 'usd');
  } catch {
    return 'usd';
  }
}

function construirUrlWa({ pen, usd, titulo, tpl, tel, moneda, pax, fecha, horario }) {
  const p = Math.max(1, Number(pax) || 1);
  const precioUnit = formatearTarifa(pen, usd, moneda, 1);
  const totalFmt = formatearTarifa(pen, usd, moneda, p);
  const msg = String(tpl || 'Hola, quiero reservar "{tour}" ({precio}).')
    .replace(/\{tour\}/g, titulo || 'Tour Huacachina')
    .replace(/\{precio\}/g, precioUnit)
    .replace(/\{fecha\}/g, fecha || 'Por definir')
    .replace(/\{pax\}/g, String(p))
    .replace(/\{horario\}/g, horario || '3:00 PM')
    .replace(/\{total\}/g, totalFmt);
  return buildWaUrl(msg, tel || WHATSAPP_DEFECTO);
}

export function initTours() {
  const root = $('tourDetallePage');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const docId = root.dataset.docId || '';
  const slug = root.dataset.slug || '';
  const lang = document.documentElement?.lang || 'es';

  const cacheTours = getls('tw_tours_cache');
  const cachedTour = Array.isArray(cacheTours) ? cacheTours.find((t) => t.docId === docId || t.slug === slug) : null;
  const cacheAj = getls('tw_tours_ajustes_cache');
  const cacheApp = getls(STORAGE_KEY);

  const pen = Number(cachedTour?.precios?.pen ?? root.dataset.pen ?? 0);
  const usd = Number(cachedTour?.precios?.usd ?? root.dataset.usd ?? 0);
  const tLang = cachedTour?.idiomas?.[lang] || cachedTour?.idiomas?.es || {};
  const titulo = tLang?.detalle?.tituloLargo || tLang?.titulo || root.dataset.titulo || slug;
  const horarioDef = cachedTour?.horaSalida || root.dataset.horarioDef || '3:00 PM';
  const waTpl = cacheAj?.idiomas?.[lang]?.waPlantillaDetalle || cacheAj?.idiomas?.es?.waPlantillaDetalle || root.dataset.waTpl || '';
  const waTel = cacheAj?.whatsappOverride || cacheApp?.contacto?.whatsapp || root.dataset.waTel || '';

  if (!window.__twTourPageGaleria) {
    window.__twTourPageGaleria = wiGaleria('.tw-tp-gal-img', { altFallback: slug });
  }

  let galIdxActivo = 0;
  const heroImg = $('tpGalHeroImg');
  const thumbs = Array.from(root.querySelectorAll('.tw-tp-thumb'));

  thumbs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      galIdxActivo = idx;
      thumbs.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      const img = btn.querySelector('img');
      if (img && heroImg instanceof HTMLImageElement) {
        const realSrc = img.dataset.src || img.getAttribute('src') || img.src || '';
        if (realSrc) {
          if (img.dataset.src) {
            img.src = realSrc;
            delete img.dataset.src;
          }
          heroImg.src = realSrc;
        }
        heroImg.alt = img.alt;
      }
    });
  });

  const abrirLightboxActual = () => {
    const imgs = Array.from(root.querySelectorAll('.tw-tp-gal-img'));
    const target = imgs[galIdxActivo] || imgs[0];
    if (target instanceof HTMLImageElement) {
      abrirGaleria(target, '.tw-tp-gal-img', heroImg?.alt || slug);
    }
  };

  $('tpGalMain')?.addEventListener('click', abrirLightboxActual);
  $('tpGalMain')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirLightboxActual(); }
  });

  const fechaInp = $('tpFecha');
  const horarioSel = $('tpHorario');
  const paxValEl = $('tpPaxVal');
  const totalEl = $('tpTotal');
  const waBtn = $('tpWaBtn');
  const stickyBar = $('tpStickyBar');
  const stickyPriceEl = $('tpStickyPrice');
  const stickyMetaEl = $('tpStickyMetaTxt');
  const stickyWaBtn = $('tpStickyWaBtn');
  const bookCard = $('tpBookCard');

  const fmtIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (fechaInp instanceof HTMLInputElement) {
    const h = new Date();
    const manana = new Date(h.getFullYear(), h.getMonth(), h.getDate() + 1);
    fechaInp.min = fmtIso(h);
    if (!fechaInp.value) fechaInp.value = fmtIso(manana);
  }

  let pax = 1;
  const actualizarCalculo = (moneda = getMoneda()) => {
    if (paxValEl) paxValEl.textContent = String(pax);
    const totalTxt = formatearTarifa(pen, usd, moneda, pax);
    [totalEl, stickyPriceEl].forEach((el) => {
      if (!el) return;
      el.setAttribute('data-price-pax', String(pax));
      el.textContent = totalTxt;
    });
    const rawFecha = fechaInp instanceof HTMLInputElement ? fechaInp.value : '';
    if (stickyMetaEl) {
      const [, mm, dd] = rawFecha.split('-');
      stickyMetaEl.textContent = dd && mm ? `${dd}/${mm} · ${pax} pax` : `${pax} pax`;
    }
    const fechaTxt = rawFecha ? rawFecha.replace(/-/g, '/') : '';
    const horaTxt = horarioSel instanceof HTMLSelectElement ? horarioSel.value : horarioDef;
    const waUrl = construirUrlWa({ pen, usd, titulo, tpl: waTpl, tel: waTel, moneda, pax, fecha: fechaTxt, horario: horaTxt });
    waBtn?.setAttribute('href', waUrl);
    stickyWaBtn?.setAttribute('href', waUrl);
  };

  $('tpStickyGoForm')?.addEventListener('click', () => {
    bookCard?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  if (stickyBar && bookCard && 'IntersectionObserver' in window) {
    const ioBook = new IntersectionObserver(
      (entries) => stickyBar.classList.toggle('is-hidden', Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.15 }
    );
    ioBook.observe(bookCard);
  }

  $('tpPaxMinus')?.addEventListener('click', () => { if (pax > 1) { pax--; actualizarCalculo(); } });
  $('tpPaxPlus')?.addEventListener('click', () => { if (pax < 20) { pax++; actualizarCalculo(); } });
  fechaInp?.addEventListener('change', () => actualizarCalculo());
  horarioSel?.addEventListener('change', () => actualizarCalculo());
  actualizarCalculo();

  window.__twTourMonedaHandler && window.removeEventListener('wimoneda-changed', window.__twTourMonedaHandler);
  window.__twTourMonedaHandler = (e) => actualizarCalculo(e?.detail || getMoneda());
  window.addEventListener('wimoneda-changed', window.__twTourMonedaHandler);

  root.querySelectorAll('.tw-tp-faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.tw-tp-faq');
      if (item) btn.setAttribute('aria-expanded', String(item.classList.toggle('is-open')));
    });
  });

  wiVista('#tourDetallePage .tw-tp-anim', null, { anim: 'wi_fadeUp', stagger: 90 });
}

export const init = initTours;
initTours();
