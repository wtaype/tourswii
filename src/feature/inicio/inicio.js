// src/feature/inicio/inicio.js
// ⚡ Orquestador Diferido de Portada — Fase 1 Instantánea (0ms · 0 reads en PROD) + IntersectionObserver

import {
  EVENTO_APP_ACTUALIZADO,
  obtenerAppLocal,
  sincronizarAppFirestore,
  normalizarApp,
  getAppLang
} from '@feature/personal/modulos/app/dataApp.js';
import { buildWaUrl, formatearTarifa } from '@semillas/tourswii.js';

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

export function initInicio() {
  const root = document.getElementById('hero');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  sincronizarHero();
  sincronizarAppFirestore(false)
    .then((fresh) => { if (fresh) sincronizarHero(fresh); })
    .catch(() => {});

  if (!window.__twHeroEvt) {
    window.__twHeroEvt = true;
    window.addEventListener(EVENTO_APP_ACTUALIZADO, (e) => sincronizarHero(e?.detail || null));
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

initInicio();
