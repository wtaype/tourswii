// src/feature/inicio/inicio.js
// ⚡ Orquestador Diferido de Portada — Fase 1 Instantánea (0ms · 0 reads en PROD) + IntersectionObserver

import {
  EVENTO_APP_ACTUALIZADO,
  obtenerAppLocal,
  sincronizarAppFirestore,
  normalizarApp,
  getAppLang
} from '@feature/personal/modulos/app/dataApp.js';
import {
  EVENTO_TOURS_ACTUALIZADO,
  EVENTO_TOURS_AJUSTES_ACTUALIZADO,
  STORAGE_KEY_TOURS,
  obtenerToursLocal,
  obtenerAjustesToursLocal,
  sincronizarToursFirestore,
  ordenarTours,
  getTourLang,
  construirUrlWhatsAppTour
} from '@feature/personal/modulos/productos/dataProductos.js';
import { buildWaUrl, formatearTarifa } from '@semillas/tourswii.js';
import { wiVista } from '@widev/animacion.js';
import { buildRuta } from '@idioma';

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const getMonedaActual = () => {
  try {
    const c = localStorage.getItem('wimoneda');
    return c === 'pen' || c === 'usd' ? c : (obtenerAppLocal().tarifas?.monedaPrincipal || 'usd');
  } catch {
    return 'usd';
  }
};

export function sincronizarHero(rawApp = null) {
  const src = rawApp || obtenerAppLocal();
  if (!src || typeof src !== 'object') return;

  const d = normalizarApp(src);
  const lang = document.documentElement?.lang || 'es';
  const appT = getAppLang(d, lang);
  const h = appT.hero || {};
  const { marca, tarifas, portada, contacto } = d;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== '') el.textContent = val;
  };

  const imgEl = document.getElementById('heroShowcaseImg');
  if (imgEl && portada.imagen) imgEl.setAttribute('src', portada.imagen);

  setText('heroFloatTl', h.floatTopLeft);
  setText('heroFloatTr', h.floatTopRight);
  setText('heroShowcaseTitle', h.showcaseTitle);
  setText('heroShowcaseSub', h.showcaseSub);
  setText('heroHeadlineStart', h.h1Start);
  setText('heroHeadlineHl', h.h1Highlight);
  setText('heroLead1', h.lead1);
  setText('heroLead2', h.lead2);

  const badgeTxt = document.querySelector('#heroBadgeTag span');
  if (badgeTxt && h.badge) badgeTxt.textContent = h.badge;

  const icoEl = document.getElementById('heroBrandIco');
  if (icoEl && marca.icono) icoEl.className = marca.icono;

  const ratingBar = document.getElementById('heroRatingBarBold');
  const opLbl = ratingBar?.dataset.opiniones || 'opiniones';
  const boldLbl = ratingBar?.dataset.bold || 'en Google';
  setText('heroRatingTxt', `${tarifas.rating} (${tarifas.reservasQ} ${opLbl})`);
  if (ratingBar) ratingBar.textContent = `${tarifas.rating}★ ${boldLbl} (${tarifas.reservasQ} ${opLbl})`;

  const priceEl = document.getElementById('sbShowcasePrice');
  if (priceEl) {
    priceEl.setAttribute('data-price-pen', String(tarifas.pen));
    priceEl.setAttribute('data-price-usd', String(tarifas.usd));
    const stored = localStorage.getItem('wimoneda');
    const curr = stored === 'pen' || stored === 'usd' ? stored : (tarifas.monedaPrincipal || 'usd');
    priceEl.textContent = formatearTarifa(tarifas.pen, tarifas.usd, curr);
    document.querySelectorAll('.sb-curr-btn').forEach((btn) => {
      const on = btn.dataset.curr === curr;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  const showWa = document.getElementById('heroShowcaseWa');
  if (showWa) {
    showWa.setAttribute('href', buildWaUrl(appT.contacto?.waMsg || h.showcaseTitle || '', contacto.whatsapp));
  }

  document.querySelectorAll('[data-perk-id]').forEach((li) => {
    const id = li.getAttribute('data-perk-id');
    const txt = id ? h.perks?.[id] : '';
    const sp = li.querySelector('span');
    if (sp && txt) sp.textContent = txt;
  });

  document.querySelectorAll('[data-card-id]').forEach((card) => {
    const id = card.getAttribute('data-card-id');
    const td = id ? h.tarjetas?.[id] : null;
    if (!td) return;
    const tagB = card.querySelector('.sb-act-tag b');
    const tit = card.querySelector('.sb-act-row strong');
    const sub = card.querySelector('.sb-act-row small');
    const btn = card.querySelector('a');
    const btnTxt = btn?.querySelector('span');
    if (tagB && td.tag) tagB.textContent = td.tag;
    if (tit && td.titulo) tit.textContent = td.titulo;
    if (sub && td.sub) sub.textContent = td.sub;
    if (btnTxt && td.btn) btnTxt.textContent = td.btn;
    if (btn) btn.setAttribute('href', buildWaUrl(td.waMsg || td.titulo || '', contacto.whatsapp));
  });
}

export function actualizarEnlacesWhatsAppTours(moneda = getMonedaActual()) {
  const grid = document.getElementById('twToursGrid');
  if (!grid) return;
  const lang = document.documentElement?.lang || 'es';
  const tours = obtenerToursLocal();
  const aj = obtenerAjustesToursLocal();
  const appContacto = obtenerAppLocal().contacto;

  grid.querySelectorAll('.sb-tour-card').forEach((card) => {
    const docId = card.getAttribute('data-doc-id');
    const tour = tours.find((t) => t.docId === docId || t.slug === card.getAttribute('data-slug'));
    const waEl = card.querySelector('[data-tc-wa]');
    if (!tour || !waEl) return;
    waEl.setAttribute('href', construirUrlWhatsAppTour({
      tour,
      ajustes: aj,
      appContacto,
      lang,
      moneda,
      detalle: false
    }));
  });
}

export function sincronizarSeccionTours({ reconstruir = false } = {}) {
  const grid = document.getElementById('twToursGrid');
  if (!grid) return;
  const lang = document.documentElement?.lang || 'es';
  const moneda = getMonedaActual();
  const tours = ordenarTours(obtenerToursLocal().filter((t) => t?.activo !== false));
  const aj = obtenerAjustesToursLocal();
  const ajLang = aj.idiomas?.[lang] || aj.idiomas?.es || {};
  const appContacto = obtenerAppLocal().contacto;

  const garUl = document.getElementById('twToursGarantias');
  if (garUl && Array.isArray(ajLang.garantias) && ajLang.garantias.length) {
    garUl.innerHTML = ajLang.garantias
      .map((g) => `<li><i class="fa-solid fa-circle-check" aria-hidden="true"></i><span>${esc(g)}</span></li>`)
      .join('');
  }

  const tieneCache = (() => {
    try { return Boolean(localStorage.getItem(STORAGE_KEY_TOURS)); } catch { return false; }
  })();

  if (!reconstruir && !tieneCache) {
    actualizarEnlacesWhatsAppTours(moneda);
    return;
  }

  const lblRev = grid.dataset.lblReviews || 'reseñas';
  const lblInc = grid.dataset.lblIncluye || 'TU TOUR INCLUYE:';
  const lblTarifa = grid.dataset.lblTarifa || 'TARIFA DESDE';
  const lblVer = ajLang.btnVerMas || grid.dataset.lblVer || 'Ver más';
  const lblRes = ajLang.btnReservar || grid.dataset.lblRes || 'Reservar';
  const tplMore = grid.dataset.lblMore || '+{n} más en Ver más';

  grid.innerHTML = tours.map((tour) => {
    const tl = getTourLang(tour, lang, true);
    const urlDetalle = buildRuta(`/${tour.slug}`, lang);
    const waHref = construirUrlWhatsAppTour({ tour, ajustes: aj, appContacto, lang, moneda, detalle: false });
    const precioTxt = formatearTarifa(tour.precios?.pen || 0, tour.precios?.usd || 0, moneda, 1);
    const lista = Array.isArray(tl.incluye) ? tl.incluye : [];
    const visibles = lista.slice(0, 5);
    const restantes = Math.max(0, lista.length - visibles.length);
    const chipIzq = tl.badgeIzq || tour.duracion || '';
    const chipDer = tl.badgeDer || '';
    const imgSrc = tour.imagen || '/repowii/01_portada_bodyboarding.webp';

    return `
      <article class="sb-tour-card" data-doc-id="${esc(tour.docId)}" data-slug="${esc(tour.slug)}">
        <a href="${esc(urlDetalle)}" class="sb-tc-media" aria-label="${esc(tl.titulo || tour.slug)}">
          <img src="${esc(imgSrc)}" alt="${esc(tl.titulo || tour.slug)}" width="480" height="300" loading="lazy" decoding="async" />
          ${tl.tag ? `<span class="sb-tc-tag">${esc(tl.tag)}</span>` : ''}
          ${Number(tour.rating) > 0 ? `<span class="sb-tc-rating"><i class="fa-solid fa-star" aria-hidden="true"></i><span>${Number(tour.rating).toFixed(1)}</span></span>` : ''}
          ${chipIzq ? `<span class="sb-tc-chip is-left"><i class="fa-regular fa-clock" aria-hidden="true"></i><span>${esc(chipIzq)}</span></span>` : ''}
          ${chipDer ? `<span class="sb-tc-chip is-right"><i class="fa-solid fa-camera" aria-hidden="true"></i><span>${esc(chipDer)}</span></span>` : ''}
        </a>
        <div class="sb-tc-body">
          <div class="sb-tc-meta">
            ${tour.duracion ? `<span class="sb-tc-meta-pill"><i class="fa-regular fa-clock" aria-hidden="true"></i><span>${esc(tour.duracion)}</span></span>` : ''}
            ${Number(tour.reservasQ) > 0 ? `<span class="sb-tc-meta-rev"><i class="fa-solid fa-star" aria-hidden="true"></i><b>${Number(tour.rating || 5).toFixed(1)}</b> (${Number(tour.reservasQ)} ${esc(lblRev)})</span>` : ''}
          </div>
          <h3 class="sb-tc-title"><a href="${esc(urlDetalle)}">${esc(tl.titulo)}</a></h3>
          ${tl.resumen ? `<p class="sb-tc-resumen">${esc(tl.resumen)}</p>` : ''}
          ${visibles.length ? `
            <div class="sb-tc-inc-wrap">
              <span class="sb-tc-inc-lbl">${esc(lblInc)}</span>
              <ul class="sb-tc-inc">
                ${visibles.map((item) => `<li><i class="fa-solid fa-circle-check" aria-hidden="true"></i><span>${esc(item)}</span></li>`).join('')}
              </ul>
              ${restantes > 0 ? `<a href="${esc(urlDetalle)}" class="sb-tc-more-inc">${esc(tplMore.replace('{n}', String(restantes)))}</a>` : ''}
            </div>` : ''}
          <footer class="sb-tc-foot">
            <div class="sb-tc-price-box">
              <small>${esc(lblTarifa)}</small>
              <strong class="sb-tc-price" data-price-pen="${Number(tour.precios?.pen || 0)}" data-price-usd="${Number(tour.precios?.usd || 0)}">${esc(precioTxt)}</strong>
            </div>
            <div class="sb-tc-actions">
              ${aj.mostrarVerMas !== false ? `<a href="${esc(urlDetalle)}" class="sb-btn-vermas" data-tc-ver><i class="fa-solid fa-circle-info" aria-hidden="true"></i><span>${esc(lblVer)}</span></a>` : ''}
              ${aj.mostrarReservaRapida !== false ? `<a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="sb-btn-wa" data-tc-wa><i class="fa-brands fa-whatsapp" aria-hidden="true"></i><span>${esc(lblRes)}</span></a>` : ''}
            </div>
          </footer>
        </div>
      </article>`;
  }).join('');
}

export function initInicio() {
  const root = document.getElementById('hero');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  sincronizarHero();
  sincronizarSeccionTours();
  wiVista('#tours .sb-tour-card', null, { anim: 'wi_fadeUp', stagger: 110 });

  sincronizarAppFirestore(false)
    .then((fresh) => {
      if (fresh) {
        sincronizarHero(fresh);
        actualizarEnlacesWhatsAppTours();
      }
    })
    .catch(() => {});

  sincronizarToursFirestore(false)
    .then((res) => {
      if (!import.meta.env.PROD && res?.hayRemotos) sincronizarSeccionTours({ reconstruir: true });
    })
    .catch(() => {});

  if (!window.__twHeroEvt) {
    window.__twHeroEvt = true;
    window.addEventListener(EVENTO_APP_ACTUALIZADO, (e) => {
      sincronizarHero(e?.detail || null);
      actualizarEnlacesWhatsAppTours();
    });
    window.addEventListener(EVENTO_TOURS_ACTUALIZADO, () => sincronizarSeccionTours({ reconstruir: true }));
    window.addEventListener(EVENTO_TOURS_AJUSTES_ACTUALIZADO, () => sincronizarSeccionTours({ reconstruir: true }));
    window.addEventListener('wimoneda-changed', (e) => actualizarEnlacesWhatsAppTours(e?.detail || getMonedaActual()));
  }

  const navLinks = [...document.querySelectorAll('.sb-nav a[data-nav-anchor]')];
  const mobLinks = [...document.querySelectorAll('.sb-mobile-dock a[data-mob-anchor]')];
  const sections = [...document.querySelectorAll('main section[id]')];

  if (sections.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const hash = `#${en.target.id}`;
          navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.navAnchor === hash));
          mobLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.mobAnchor === hash));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    sections.forEach((s) => io.observe(s));
  }
}

if (typeof document !== 'undefined' && !window.__twInicioPageEvt) {
  window.__twInicioPageEvt = true;
  document.addEventListener('astro:page-load', () => {
    if (document.getElementById('hero')) initInicio();
  });
}

initInicio();
