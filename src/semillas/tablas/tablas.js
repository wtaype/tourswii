// src/semillas/tablas/tablas.js
// Índice unificado de capas D1 + esquema auto-migrable sin DDL duplicado

import { asegurarEsquemaD1 } from './tablaBase.js';
import { DEF_NEGOCIO } from './negocioTabla.js';
import { DEF_TOURSWII } from './tourswiiTabla.js';
import { DEF_REVIEWS } from './reviewsTabla.js';

export const ESQUEMA_D1 = [DEF_NEGOCIO, DEF_TOURSWII, DEF_REVIEWS];
export const prepararBaseD1 = (db) => asegurarEsquemaD1(db, ESQUEMA_D1);

export * from './tablaBase.js';
export * from './negocioTabla.js';
export * from './tourswiiTabla.js';
export * from './reviewsTabla.js';
