// src/semillas/tourswii.js
// 🏜️ Semilla Maestra de Entidad e Identidad — Sandboard Evolution Huacachina
// Estructura organizada en map{} sin duplicar traducciones (los textos viven en idioma/*.json).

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

export function formatearTarifa(pen = 0, usd = 0, moneda = 'usd', pax = 1) {
  const n = Math.max(1, Number(pax) || 1);
  return moneda === 'pen'
    ? `S/ ${Number(pen) * n}.00`
    : `$ ${Number(usd) * n}.00 USD`;
}

export function buildWaUrl(texto = '', numero = WHATSAPP) {
  const base = `https://wa.me/${numero}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

export const tourswii = {
  id: DOC_APP_ID,
  appId: id,
  principal: true,
  userId: '',
  app,
  nombre: 'Sand Board Evolution',
  subtitulo: 'HUACACHINA · ICA',
  slogan,
  by,
  version,
  linkweb,
  langPrincipal: 'es',
  langs: ['es', 'en', 'pt', 'fr', 'de', 'nl', 'it', 'ja', 'zh', 'ko'],

  marca: {
    nombre: 'Sand Board Evolution',
    subtitulo: 'HUACACHINA · ICA',
    icono: 'fa-solid fa-person-snowboarding',
    logo: '/favicon.ico',
    favicon: '/favicon.ico'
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

  // Mapa estructurado Hero (1 sola fuente de datos técnicos + íconos para Hero.astro y Fase 4 Firestore)
  hero: {
    imagen: '/repowii/01_portada_bodyboarding.webp',
    pos: 'center 35%',
    width: 620,
    height: 440,
    tarifaDesde: {
      usd: 19,
      pen: 70
    },
    rating: '4.9',
    resenasCount: '584',
    perks: {
      fogata: { id: 'fogata', icono: 'fa-solid fa-fire' },
      coctel: { id: 'coctel', icono: 'fa-solid fa-martini-glass-citrus' },
      fotos:  { id: 'fotos',  icono: 'fa-solid fa-camera' },
      grupo:  { id: 'grupo',  icono: 'fa-solid fa-users' }
    },
    tarjetas: {
      diaria: {
        id: 'diaria',
        tono: 'green',
        badgeIco: 'fa-solid fa-bolt',
        icono: 'fa-brands fa-whatsapp',
        btnCls: 'sb-btn-wa',
        btnIco: 'fa-brands fa-whatsapp'
      },
      vip: {
        id: 'vip',
        tono: 'gold',
        badgeIco: 'fa-solid fa-crown',
        icono: 'fa-solid fa-gem',
        btnCls: 'sb-btn-gold',
        btnIco: 'fa-regular fa-comments'
      }
    },
    kpis: {
      rating:  { id: 'rating',  valor: '4.9 / 5.0', icono: 'fa-solid fa-star' },
      hd:      { id: 'hd',      valor: '100% HD',   icono: 'fa-solid fa-camera' },
      directo: { id: 'directo', valor: '0%',        icono: 'fa-solid fa-handshake' }
    }
  }
};

export default tourswii;
