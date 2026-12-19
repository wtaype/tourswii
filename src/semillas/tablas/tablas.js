// src/semillas/tablas/tablas.js
// Índice unificado de capas D1 (1–5 Público) + esquema auto-migrable sin DDL duplicado

import { asegurarEsquemaD1 } from './tablaBase.js';
import { DEF_NEGOCIO } from './negocioTabla.js';
import { DEF_TOURSWII } from './tourswiiTabla.js';
import { DEF_REVIEWS } from './reviewsTabla.js';
import { DEF_TOURS, DEF_TOURS_IDIOMAS } from './toursTabla.js';
import { DEF_BLOGS, DEF_BLOGS_AJUSTES } from './blogsTabla.js';
import { DEF_NOTICIAS } from './noticiasTabla.js';
import { DEF_GALERIA } from './galeriaTabla.js';

export const ESQUEMA_D1 = [
  DEF_NEGOCIO,
  DEF_TOURSWII,
  DEF_TOURS,
  DEF_TOURS_IDIOMAS,
  DEF_BLOGS,
  DEF_BLOGS_AJUSTES,
  DEF_NOTICIAS,
  DEF_GALERIA,
  DEF_REVIEWS
];
export const prepararBaseD1 = (db) => asegurarEsquemaD1(db, ESQUEMA_D1);

export * from './tablaBase.js';
export * from './negocioTabla.js';
export * from './tourswiiTabla.js';
export * from './toursTabla.js';
export * from './blogsTabla.js';
export * from './noticiasTabla.js';
export * from './galeriaTabla.js';
export * from './reviewsTabla.js';
