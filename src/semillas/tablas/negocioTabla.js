// src/semillas/tablas/negocioTabla.js
// Capa D1 plana para 'negocio' (1 fila id = 'tourswii' · 43 columnas · 0% JSON · 0 vacíos)

import { CATALOGO_REDES } from '../tourswii.js';
import { ahoraUtc, objetoAFila, filaAObjeto, defsDesdeMapa } from './tablaBase.js';

export const TABLA_NEGOCIO = 'negocio';
export const ID_NEGOCIO = 'tourswii';

export const NEGOCIO_MAP = [
  ['nombreComercial', ['marca', 'nombreComercial']],
  ['sede', ['marca', 'sede']],
  ['nombreHeader', ['marca', 'nombreHeader']],
  ['etiquetaHeader', ['marca', 'etiquetaHeader']],
  ['linkweb', ['marca', 'linkweb']],
  ['fechaLanzamiento', ['marca', 'fechaLanzamiento']],
  ['logo', ['marca', 'logo']],
  ['logoFull', ['marca', 'logoFull']],
  ['favicon', ['marca', 'favicon']],
  ['icono', ['marca', 'icono']],
  ['portadaImg', ['portada', 'imagen']],
  ['monedaPrincipal', ['tarifas', 'monedaPrincipal']],
  ['precioUsd', ['tarifas', 'usd'], 'num'],
  ['precioPen', ['tarifas', 'pen'], 'num'],
  ['rating', ['tarifas', 'rating'], 'num'],
  ['reservasQ', ['tarifas', 'reservasQ'], 'int'],
  ['whatsapp', ['contacto', 'whatsapp']],
  ['correo', ['contacto', 'correo']],
  ['direccion', ['contacto', 'direccion']],
  ['direccionReferencia', ['contacto', 'referencia']],
  ['direccionImg', ['contacto', 'referenciaImg']],
  ['mapsUrl', ['contacto', 'mapsUrl']],
  ['mapsEmbed', ['contacto', 'mapsEmbed']],
  ['bioImg', ['redesBio', 'img']],
  ['bioUsuario', ['redesBio', 'usuario']],
  ['bioTexto', ['redesBio', 'bio']],
  ['bioMetrica1', ['redesBio', 'metricas', 0]],
  ['bioMetrica2', ['redesBio', 'metricas', 1]],
  ['bioMetrica3', ['redesBio', 'metricas', 2]],
  ['usarIconoHeader', ['ajustes', 'usarIconoHeader'], 'bool'],
  ['langPrincipal', ['ajustes', 'langPrincipal']]
];

export const AJUSTES_NEGOCIO_MAP = [
  ['toursWhatsapp', ['whatsappOverride']],
  ['toursHorarios', ['horariosDefecto'], 'lines'],
  ['toursVerMas', ['mostrarVerMas'], 'bool'],
  ['toursReservaRapida', ['mostrarReservaRapida'], 'bool']
];

export const AJUSTES_NEGOCIO_COLS = AJUSTES_NEGOCIO_MAP.map(([c]) => c);

const REDES_COLS = [
  ['whatsapp', 'redWhatsapp'],
  ['instagram', 'redInstagram'],
  ['tiktok', 'redTiktok'],
  ['facebook', 'redFacebook'],
  ['youtube', 'redYoutube'],
  ['maps', 'redMaps'],
  ['web', 'redWeb'],
  ['email', 'redEmail']
];

const RED_COL_BY_ID = Object.fromEntries(REDES_COLS);
const fromCsv = (s = '') => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);

export const NEGOCIO_COLS = [
  'id',
  ...NEGOCIO_MAP.map(([c]) => c),
  'redesOrden',
  ...REDES_COLS.map(([, c]) => c),
  'langs',
  'userId',
  'creado',
  'actualizado'
];

export const DEF_NEGOCIO = {
  nombre: TABLA_NEGOCIO,
  columnas: {
    id: 'TEXT PRIMARY KEY',
    ...defsDesdeMapa(NEGOCIO_MAP, {
      favicon: "TEXT NOT NULL DEFAULT '/favicon.ico'",
      monedaPrincipal: "TEXT NOT NULL DEFAULT 'usd'",
      usarIconoHeader: 'INTEGER NOT NULL DEFAULT 1',
      langPrincipal: "TEXT NOT NULL DEFAULT 'es'"
    }),
    ...defsDesdeMapa(AJUSTES_NEGOCIO_MAP, {
      toursVerMas: 'INTEGER NOT NULL DEFAULT 1',
      toursReservaRapida: 'INTEGER NOT NULL DEFAULT 1'
    }),
    redesOrden: "TEXT NOT NULL DEFAULT ''",
    ...Object.fromEntries(REDES_COLS.map(([, c]) => [c, "TEXT NOT NULL DEFAULT ''"])),
    langs: "TEXT NOT NULL DEFAULT 'es'",
    userId: "TEXT NOT NULL DEFAULT ''",
    creado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
    actualizado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'
  }
};

export function negocioAFila(appData = {}, userId = '', ts = ahoraUtc()) {
  const fila = objetoAFila(appData, NEGOCIO_MAP, {
    id: ID_NEGOCIO,
    langs: (appData.langs || ['es']).join(','),
    userId: String(userId || ''),
    creado: ts,
    actualizado: ts
  });
  const activas = (appData.redes || []).filter((r) => r?.id && r.visible !== false);
  const urlById = Object.fromEntries(activas.map((r) => [r.id, String(r.url || '')]));
  fila.redesOrden = activas.map((r) => r.id).filter((id) => id in RED_COL_BY_ID).join(',');
  for (const [redId, col] of REDES_COLS) fila[col] = urlById[redId] || '';
  return fila;
}

export function filaANegocio(row = {}) {
  const out = filaAObjeto(row, NEGOCIO_MAP);
  const langs = fromCsv(row.langs);
  if (langs.length) {
    out.langs = langs;
    out.ajustes = { ...(out.ajustes || {}), langs };
  }
  out.langPrincipal = out.ajustes?.langPrincipal || 'es';

  const orden = fromCsv(row.redesOrden);
  const ids = [...orden];
  for (const [redId, col] of REDES_COLS) {
    if (String(row[col] || '').trim() && !ids.includes(redId)) ids.push(redId);
  }
  out.redes = ids
    .filter((id) => id in RED_COL_BY_ID)
    .map((id) => {
      const cat = CATALOGO_REDES.find((c) => c.id === id);
      return { id, nombre: cat?.nombre || id, icono: cat?.icono || 'fa-solid fa-link', url: String(row[RED_COL_BY_ID[id]] || ''), visible: true };
    });
  return out;
}
