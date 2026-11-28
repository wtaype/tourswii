// src/semillas/configurar.js
// 🛠️ Tablero Maestro de Configuración — tourswii-web
// Solo estructura, rutas y claves de almacenamiento. Los textos viven en core/idioma/*.json.

import { id, app, slogan, by, version, linkweb } from '@wii';
import { tourswii } from '@semillas/tourswii.js';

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
    moneda: tourswii.monedas.storageKey
  },

  rutas: {
    inicio: '/',
    login: '/login',
    nosotros: '/nosotros',
    contacto: '/contacto',
    feedback: '/feedback',
    privacidad: '/privacidad',
    terminos: '/terminos',
    cookies: '/cookies'
  },

  // 7 anclas de navegación en Header.astro
  navPrincipal: [
    { id: 'tours', href: '#tours', icono: 'fa-solid fa-person-snowboarding' },
    { id: 'confianza', href: '#confianza', icono: 'fa-solid fa-shield-halved' },
    { id: 'que-llevar', href: '#que-llevar', icono: 'fa-solid fa-suitcase-rolling' },
    { id: 'blog', href: '#blog', icono: 'fa-solid fa-newspaper' },
    { id: 'resenas', href: '#resenas', icono: 'fa-solid fa-star' },
    { id: 'ubicacion', href: '#ubicacion', icono: 'fa-solid fa-location-dot' },
    { id: 'faq', href: '#faq', icono: 'fa-solid fa-circle-question' }
  ],

  // 5 accesos en Mobile.astro (dock fijo inferior <= 960px)
  navMobile: [
    { id: 'inicio', href: '#hero', icono: 'fa-solid fa-house' },
    { id: 'tours', href: '#tours', icono: 'fa-solid fa-person-snowboarding' },
    { id: 'ubicacion', href: '#ubicacion', icono: 'fa-solid fa-location-dot' },
    { id: 'blog', href: '#blog', icono: 'fa-solid fa-newspaper' },
    { id: 'reservar', tipo: 'whatsapp', icono: 'fa-brands fa-whatsapp' }
  ],

  enlacesAcerca: [
    { id: 'nosotros', href: '/nosotros', icono: 'fa-solid fa-users' },
    { id: 'contacto', href: '/contacto', icono: 'fa-solid fa-envelope' },
    { id: 'feedback', href: '/feedback', icono: 'fa-solid fa-comment-dots' },
    { id: 'privacidad', href: '/privacidad', icono: 'fa-solid fa-shield-halved' },
    { id: 'terminos', href: '/terminos', icono: 'fa-solid fa-file-contract' },
    { id: 'cookies', href: '/cookies', icono: 'fa-solid fa-cookie-bite' }
  ]
};

export { id, app, slogan, by, version, linkweb };
export default configurar;
