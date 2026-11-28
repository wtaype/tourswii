// src/semillas/tourswii.js
// 🏜️ Semilla Maestra de Entidad e Identidad — Sandboard Evolution Huacachina
// Fuente única de datos base: Marca, Contacto, Horarios, Monedas, Ubicación, Canales y SEO.

import { id, app, slogan, by, version, linkweb } from '@wii';

export const COLECCION_APP = 'tourswii';
export const DOC_APP_ID = 'principal';
export const STORAGE_KEY = 'tw_app_cache';
export const EVENTO_APP_ACTUALIZADO = 'wi:app-actualizado';

const WHATSAPP = '51985496463';
const CORREO = 'contacto@seowii.com';
const DIRECCION = 'Av. Ángela Perotti s/n, Balneario de Huacachina 11000, Ica, Perú';
const MAPS_URL = 'https://maps.google.com/?q=Huacachina+Oasis+Ica+Peru';
const MAPS_EMBED = 'https://www.google.com/maps?q=Huacachina+Lagoon+Ica+Peru&output=embed';

export const tourswii = {
  id: DOC_APP_ID,
  appId: id,
  principal: true,
  userId: '',
  app,
  nombre: app,
  subtitulo: 'HUACACHINA · ICA',
  slogan,
  by,
  version,
  linkweb,
  langPrincipal: 'es',
  langs: ['es', 'en', 'pt', 'fr', 'de', 'nl', 'it', 'ja', 'zh', 'ko'],

  marca: {
    nombre: app,
    subtitulo: 'HUACACHINA · ICA',
    logo: '/favicon.ico',
    favicon: '/favicon.ico',
    imagenHero: '/repowii/01_portada_bodyboarding.webp',
    precioDesdeUsd: 19,
    precioDesdePen: 70
  },

  contacto: {
    whatsapp: WHATSAPP,
    correo: CORREO,
    direccion: DIRECCION,
    horario: 'Lunes a Domingo: 3:00 p.m. (Turno Sunset)',
    mapsUrl: MAPS_URL,
    mapsEmbed: MAPS_EMBED,
    reviewsUrl: MAPS_URL
  },

  monedas: {
    defecto: 'usd',
    storageKey: 'wimoneda',
    lista: [
      { id: 'usd', label: 'USD', simbolo: '$' },
      { id: 'pen', label: 'S/', simbolo: 'S/' }
    ]
  },

  kpis: {
    rating: '4.9',
    resenas: '584',
    viajeros: '15,000+',
    experienciaAnos: '10+'
  }
};

export default tourswii;
