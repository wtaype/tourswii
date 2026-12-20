// src/semillas/configurar.js
// 🛠️ Tablero Maestro de Configuración — tourswii-web
// Solo estructura, rutas y claves de almacenamiento. Los textos viven en core/idioma/*.json.

import { id, app, slogan, by, version, linkweb } from '../wii.js';

export const STORAGE_KEY = 'tw_app_cache';
export const EVENTO_APP_ACTUALIZADO = 'wi:app-actualizado';
export const WHATSAPP_DEFECTO = '51985496463';

export function formatearTarifa(pen = 0, usd = 0, moneda = 'usd', pax = 1) {
  const n = Math.max(1, Number(pax) || 1);
  const raw = (moneda === 'pen' ? Number(pen) : Number(usd)) * n;
  const val = Math.round((Number.isFinite(raw) ? raw : 0) * 100) / 100;
  const txt = Number.isInteger(val) ? String(val) : val.toFixed(2);
  return moneda === 'pen' ? `S/ ${txt}` : `$${txt} USD`;
}

export function buildWaUrl(texto = '', numero = WHATSAPP_DEFECTO) {
  const num = String(numero || WHATSAPP_DEFECTO).replace(/\D/g, '');
  const base = `https://wa.me/${num}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

export const configurar = {
  id,
  app,
  slogan,
  by,
  version,
  linkweb,
  dominioOficial: new URL(linkweb).hostname,
  temaDefecto: 'luz',
  storageKeys: {
    tema: 'witema',
    moneda: 'wimoneda'
  },

  rutas: {
    inicio: '/',
    tours: '/tours',
    blogs: '/blogs',
    noticias: '/noticias',
    reservar: '/reservar',
    login: '/login',
    personal: '/personal',
    cliente: '/cliente',
    nosotros: '/nosotros',
    contacto: '/contacto',
    feedback: '/feedback',
    privacidad: '/privacidad',
    terminos: '/terminos',
    cookies: '/cookies',
    reclamos: '/libro-de-reclamaciones',
    redes: '/redes'
  },

  canalesOficiales: {
    googleReviewsUrl: 'https://share.google/z7Pdf2erjNqK8YM97',
    getYourGuideUrl: 'https://www.getyourguide.com/es-es/sand-board-evolution-s796215/',
    getYourGuideRating: '5.0',
    getYourGuideLabel: 'Partner Oficial'
  },

  disqusShortname: 'superwii',

  // 6 enlaces limpios en Header.astro (+ botón Reservar a la derecha)
  navPrincipal: [
    { id: 'tours', href: '/tours', tipo: 'route', icono: 'fa-solid fa-person-snowboarding' },
    { id: 'blogs', href: '/blogs', tipo: 'route', icono: 'fa-solid fa-newspaper' },
    { id: 'noticias', href: '/noticias', tipo: 'route', icono: 'fa-solid fa-bullhorn' },
    { id: 'ubicacion', href: '#ubicacion', icono: 'fa-solid fa-location-dot' },
    { id: 'nosotros', href: '/nosotros', tipo: 'route', icono: 'fa-solid fa-users' },
    { id: 'contacto', href: '/contacto', tipo: 'route', icono: 'fa-solid fa-envelope' }
  ],

  // 5 accesos en Mobile.astro (dock fijo inferior <= 960px)
  navMobile: [
    { id: 'inicio', href: '#hero', icono: 'fa-solid fa-house' },
    { id: 'tours', href: '/tours', tipo: 'route', icono: 'fa-solid fa-person-snowboarding' },
    { id: 'ubicacion', href: '#ubicacion', icono: 'fa-solid fa-location-dot' },
    { id: 'blogs', href: '/blogs', tipo: 'route', icono: 'fa-solid fa-newspaper' },
    { id: 'whatsapp', tipo: 'whatsapp', icono: 'fa-brands fa-whatsapp' }
  ],

  enlacesAcerca: [
    { id: 'nosotros', href: '/nosotros', icono: 'fa-solid fa-users' },
    { id: 'contacto', href: '/contacto', icono: 'fa-solid fa-envelope' },
    { id: 'feedback', href: '/feedback', icono: 'fa-solid fa-comment-dots' },
    { id: 'privacidad', href: '/privacidad', icono: 'fa-solid fa-shield-halved' },
    { id: 'terminos', href: '/terminos', icono: 'fa-solid fa-file-contract' },
    { id: 'cookies', href: '/cookies', icono: 'fa-solid fa-cookie-bite' },
    { id: 'reclamos', href: '/libro-de-reclamaciones', icono: 'fa-solid fa-book-open' }
  ]
};

export function resolverIcono(icono = '') {
  if (!icono) return 'fa-solid fa-circle';
  if (icono.startsWith('fa-')) return icono;
  if (icono.startsWith('fab:')) return `fa-brands fa-${icono.slice(4)}`;
  return `fa-solid fa-${icono}`;
}

export const configurarPersonal = {
  moduloDefecto: 'dashboard',
  rutaBase: '/personal',
  sidebarKey: 'wi_sidebar_collapsed',
  rolesValidos: ['personal', 'gestor', 'admin'],
  modulos: [
    { id: 'dashboard', nombre: 'Dashboard',  icono: 'gauge-high',          mostrar: true,  posicion: 'arriba' },
    { id: 'app',       nombre: 'Mi Negocio', icono: 'umbrella-beach',      mostrar: true,  posicion: 'arriba' },
    { id: 'productos', nombre: 'Tours',      icono: 'person-snowboarding', mostrar: true,  posicion: 'arriba' },
    { id: 'clientes',  nombre: 'Clientes',   icono: 'address-book',        mostrar: true,  posicion: 'arriba' },
    { id: 'blogs',     nombre: 'Blogs',      icono: 'newspaper',           mostrar: true,  posicion: 'arriba' },
    { id: 'noticias',  nombre: 'Noticias',   icono: 'bullhorn',            mostrar: true,  posicion: 'arriba' },
    { id: 'galeria',   nombre: 'Galería',    icono: 'images',              mostrar: true,  posicion: 'arriba' },
    { id: 'personal',  nombre: 'Equipo',     icono: 'users',               mostrar: false, posicion: 'arriba' },
    { id: 'perfil',    nombre: 'Mi Perfil',  icono: 'user-gear',           mostrar: true,  posicion: 'arriba' },
    { id: 'ajustes',   nombre: 'Ajustes',    icono: 'sliders',             mostrar: false, posicion: 'abajo'  },
    { id: 'soporte',   nombre: 'Soporte',    icono: 'headset',             mostrar: false, posicion: 'abajo'  }
  ]
};

export const getModulosPersonal = (soloActivos = true) =>
  configurarPersonal.modulos
    .filter((m) => (soloActivos ? m.mostrar : true))
    .map((m) => ({
      ...m,
      posicion: m.posicion || 'arriba',
      icono: resolverIcono(m.icono),
      href: m.id === configurarPersonal.moduloDefecto
        ? configurarPersonal.rutaBase
        : `${configurarPersonal.rutaBase}/${m.id}`
    }));

export const configurarCliente = {
  moduloDefecto: 'inicio',
  rutaBase: '/cliente',
  sidebarKey: 'wi_cli_sidebar_collapsed',
  modulos: [
    { id: 'inicio',    nombre: 'Inicio',       icono: 'house',          mostrar: true },
    { id: 'reservas',  nombre: 'Mis Reservas', icono: 'ticket',         mostrar: true },
    { id: 'favoritos', nombre: 'Favoritos',    icono: 'heart',          mostrar: true },
    { id: 'perfil',    nombre: 'Mi Perfil',    icono: 'user-gear',      mostrar: true }
  ]
};

export const getModulosCliente = (soloActivos = true) =>
  configurarCliente.modulos
    .filter((m) => (soloActivos ? m.mostrar : true))
    .map((m) => ({
      ...m,
      icono: resolverIcono(m.icono),
      href: m.id === configurarCliente.moduloDefecto
        ? configurarCliente.rutaBase
        : `${configurarCliente.rutaBase}/${m.id}`
    }));

export { id, app, slogan, by, version, linkweb };
export default configurar;
