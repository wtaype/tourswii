// src/core/layouts/principal.js
// ⚡ Orquestador único cliente (0 CSS externos, 2 JS iniciales, sin barril @widev)
// Controla: Tema (witema), Moneda (wimoneda), Dropdown 10 idiomas, Scroll sticky/TopFloat y wiSmart

import { configurar, formatearTarifa, buildWaUrl, STORAGE_KEY, EVENTO_APP_ACTUALIZADO } from '@semillas';
import { obtenerTema, aplicarTema, alternarTema, escucharTemaSistema } from '@widev/tema.js';
import { getls } from '@widev/storage.js';
import { wiSmart } from '@widev/wismart.js';
import '@widev/imgwii.js';
import { getIdioma } from '@idioma';

const TEMA_DEFECTO = configurar.temaDefecto || 'luz';
const MONEDA_KEY = configurar.storageKeys.moneda || 'wimoneda';
const MONEDA_DEFECTO = 'usd';
const ROL_PATH = { personal: '/personal', gestor: '/personal', admin: '/personal' };
const MODULOS_PUBLICOS = {
  inicio: () => import('../../feature/inicio/inicio.js'),
  tours: () => import('../../feature/tours/tours.js'),
  auth: () => import('../../feature/auth/auth.js'),
  acercas: () => import('../../feature/acercas/acercas.js')
};

let toastTimer = null;

function syncShellEnVivo(rawApp = null) {
  const src = rawApp || getls(STORAGE_KEY);
  if (!src || typeof src !== 'object') return;
  const lang = document.documentElement?.lang || 'es';
  const m = src.marca || {};
  const c = src.contacto || {};
  const l = src.idiomas?.[lang] || src.idiomas?.es || {};

  if (m.nombreHeader && document.getElementById('twHeadBrand')) {
    document.getElementById('twHeadBrand').textContent = m.nombreHeader;
  }
  if (m.etiquetaHeader && document.getElementById('twHeadSub')) {
    document.getElementById('twHeadSub').textContent = m.etiquetaHeader;
  }
  const logoBox = document.getElementById('twHeadLogoBox');
  if (logoBox && (m.icono || m.logo)) {
    const usarIcono = Boolean(src.ajustes?.usarIconoHeader ?? true);
    if (!usarIcono && m.logo && m.logo !== '/favicon.ico') {
      const img = document.createElement('img');
      img.id = 'twHeadLogoImg';
      img.src = m.logo;
      img.alt = m.nombreHeader || '';
      img.width = 28;
      img.height = 28;
      img.style.cssText = 'width:100%;height:100%;object-fit:contain;border-radius:inherit;';
      logoBox.replaceChildren(img);
    } else if (m.icono) {
      const ico = document.createElement('i');
      ico.id = 'twHeadLogoIco';
      ico.className = m.icono;
      logoBox.replaceChildren(ico);
    }
  }
  if (c.direccion && document.getElementById('twTbDir')) {
    document.getElementById('twTbDir').textContent = c.direccion;
  }
  if (l.contacto?.horario && document.getElementById('twTbHora')) {
    document.getElementById('twTbHora').textContent = l.contacto.horario;
  }
  if (c.whatsapp) {
    const waHref = buildWaUrl(l.contacto?.waMsg || '', c.whatsapp);
    ['twHeadWa', 'twFloatWa'].forEach((id) => {
      document.getElementById(id)?.setAttribute('href', waHref);
    });
    document.querySelector('.sb-mobile-dock a.is-wa')?.setAttribute('href', waHref);
  }
  if (src.tarifas?.monedaPrincipal && !localStorage.getItem(MONEDA_KEY)) {
    syncMonedaUI(src.tarifas.monedaPrincipal);
  }
}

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
    const on = btn.dataset.curr === curr;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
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

function syncSesionUI() {
  const u = getls('wismile');
  const btn = document.getElementById('sbUserBtn');
  const wrap = document.getElementById('twUserWrap');
  if (!btn || !wrap) return;

  if (!u) {
    btn.hidden = false;
    wrap.hidden = true;
    wrap.classList.remove('is-open');
    document.getElementById('twUserBtn')?.setAttribute('aria-expanded', 'false');
    return;
  }

  btn.hidden = true;
  wrap.hidden = false;

  const nombreCorto = u.nombre || u.usuario || 'Viajero';
  const nombreFull = [u.nombre, u.apellidos].filter(Boolean).join(' ') || u.usuario || u.email || 'Viajero';
  const ini = (u.iniciales || nombreCorto.slice(0, 2)).toUpperCase();

  const avaEl = document.getElementById('twUserAva');
  const nameEl = document.getElementById('twUserName');
  const fullEl = document.getElementById('twUserFull');
  const rolEl = document.getElementById('twUserRol');
  const panelEl = document.getElementById('twPanelLink');
  const avatarSrc = typeof u.avatar === 'string' ? u.avatar.trim() : '';

  if (avaEl) {
    if (avatarSrc && /^(https?:\/\/|\/(?!\/))/i.test(avatarSrc)) {
      const img = document.createElement('img');
      img.src = avatarSrc;
      img.alt = nombreCorto;
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => { avaEl.textContent = ini; };
      avaEl.replaceChildren(img);
    } else {
      avaEl.textContent = ini;
    }
  }

  const rolLower = (u.rol || 'cliente').toLowerCase();
  if (nameEl) nameEl.textContent = nombreCorto;
  if (fullEl) fullEl.textContent = nombreFull;
  if (rolEl) rolEl.textContent = `@${u.usuario || 'viajero'} · ${rolLower}`;

  const panelRuta = ROL_PATH[rolLower] || '/cliente';
  const esStaff = Boolean(ROL_PATH[rolLower]);
  if (panelEl) {
    panelEl.hidden = false;
    panelEl.setAttribute('href', panelRuta);
    panelEl.setAttribute('target', '_blank');
    panelEl.setAttribute('rel', 'noopener noreferrer');
    const ico = document.getElementById('twPanelIco');
    const txtEl = document.getElementById('twPanelTxt');
    if (ico) ico.className = esStaff ? 'fa-solid fa-briefcase' : 'fa-solid fa-user-gear';
    if (txtEl) {
      txtEl.textContent = esStaff
        ? (panelEl.dataset.txtNegocio || 'Gestionar Negocio')
        : (panelEl.dataset.txtCliente || 'Gestionar tu cuenta');
    }
  }
}

function despacharModulo() {
  const root = document.getElementById('twModuloRoot');
  const mod = root?.dataset.modulo || '';
  const loader = MODULOS_PUBLICOS[mod];
  if (!loader) return;

  if (mod === 'auth' && document.querySelector('#liForm > *')) return;

  const run = () =>
    loader()
      .then((m) => (m.init || m.initTours || m.initInicio || m.initAuth || m.initAcercas)?.())
      .catch(console.error);

  if (mod === 'auth' || mod === 'tours' || getls('wiSmart')) {
    run();
    return;
  }

  wiSmart({ js: [run] });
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
  syncSesionUI();
  syncScrollUI();
  syncShellEnVivo();
  despacharModulo();
}

if (typeof window !== 'undefined' && !window.__twPrincipalReady) {
  window.__twPrincipalReady = true;

  escucharTemaSistema(() => syncTemaUI());

  window.addEventListener('scroll', syncScrollUI, { passive: true });
  window.addEventListener('wi-auth-cambio', () => syncSesionUI());
  window.addEventListener(EVENTO_APP_ACTUALIZADO, (e) => syncShellEnVivo(e?.detail || null));

  document.addEventListener('click', (e) => {
    const langDrop = document.getElementById('sbLangDrop');
    const langBtn = document.getElementById('sbLangBtn');
    const userWrap = document.getElementById('twUserWrap');
    const userBtn = document.getElementById('twUserBtn');

    if (langBtn && langBtn.contains(e.target)) {
      e.stopPropagation();
      userWrap?.classList.remove('is-open');
      userBtn?.setAttribute('aria-expanded', 'false');
      const open = langDrop?.classList.toggle('is-open');
      langBtn.setAttribute('aria-expanded', String(Boolean(open)));
      return;
    }

    if (userBtn && userBtn.contains(e.target)) {
      e.stopPropagation();
      langDrop?.classList.remove('is-open');
      langBtn?.setAttribute('aria-expanded', 'false');
      const open = userWrap?.classList.toggle('is-open');
      userBtn.setAttribute('aria-expanded', String(Boolean(open)));
      return;
    }

    if (langDrop && !langDrop.contains(e.target)) {
      langDrop.classList.remove('is-open');
      langBtn?.setAttribute('aria-expanded', 'false');
    }

    if (userWrap && !userWrap.contains(e.target)) {
      userWrap.classList.remove('is-open');
      userBtn?.setAttribute('aria-expanded', 'false');
    }

    if (e.target.closest('#twPanelLink')) {
      userWrap?.classList.remove('is-open');
      userBtn?.setAttribute('aria-expanded', 'false');
      return;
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
        import('@feature/auth/auth.js')
          .then((m) => m.abrirModalAuth('login'))
          .catch(() => showToast(actionBtn.getAttribute('aria-label') || 'Error cargando acceso'));
        return;
      }
      if (action === 'logout') {
        userWrap?.classList.remove('is-open');
        userBtn?.setAttribute('aria-expanded', 'false');
        import('@feature/auth/sesion.js')
          .then((m) => m.salir())
          .catch(console.error);
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('sbLangDrop')?.classList.remove('is-open');
      document.getElementById('sbLangBtn')?.setAttribute('aria-expanded', 'false');
      document.getElementById('twUserWrap')?.classList.remove('is-open');
      document.getElementById('twUserBtn')?.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('astro:after-swap', () => {
    aplicarTema(obtenerTema(TEMA_DEFECTO), false);
    syncTemaUI();
    syncMonedaUI();
    syncSesionUI();
  });

  document.addEventListener('astro:page-load', initPrincipal);
}
