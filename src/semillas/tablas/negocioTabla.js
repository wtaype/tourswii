// src/semillas/tablas/negocioTabla.js
// Capa canónica D1: negocio (1 fila 'principal' · 0% JSON) + negocioIdiomas (10 filas 'es'..'ko')

import tourswiiSeed, { DOC_APP_ID, CATALOGO_REDES } from '../tourswii.js';
import { AJUSTES_TOURS_SEED, DOC_AJUSTES_ID } from '../tours.js';
import { ahoraUtc, leerRuta, escribirRuta, objetoAFila, filaAObjeto, upsertStmts, defsDesdeMapa } from './tablaBase.js';

export const TABLA_NEGOCIO = 'negocio';
export const TABLA_NEGOCIO_IDIOMAS = 'negocioIdiomas';
export const ID_NEGOCIO = DOC_APP_ID || 'principal';
export const ID_PRINCIPAL = ID_NEGOCIO;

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
  ['checkinHorario', ['contacto', 'checkinHorario']],
  ['mapsUrl', ['contacto', 'mapsUrl']],
  ['mapsEmbed', ['contacto', 'mapsEmbed']],
  ['tripAdvisorUrl', ['contacto', 'tripAdvisorUrl']],
  ['pagos', ['pagos']],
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

export const IDIOMA_MAP = [
  ['slogan', ['marca', 'slogan']],
  ['horario', ['contacto', 'horario']],
  ['direccionNota', ['contacto', 'direccionNota']],
  ['waMsg', ['contacto', 'waMsg']],
  ['seoTitulo', ['seo', 'titulo']],
  ['seoDescripcion', ['seo', 'descripcion']],
  ['seoKeywords', ['seo', 'keywords']],
  ['heroBadge', ['hero', 'badge']],
  ['heroH1Start', ['hero', 'h1Start']],
  ['heroH1Highlight', ['hero', 'h1Highlight']],
  ['heroLead1', ['hero', 'lead1']],
  ['heroLead2', ['hero', 'lead2']],
  ['heroShowcaseTitle', ['hero', 'showcaseTitle']],
  ['heroShowcaseSub', ['hero', 'showcaseSub']],
  ['heroFloatTopLeft', ['hero', 'floatTopLeft']],
  ['heroFloatTopRight', ['hero', 'floatTopRight']],
  ['perkFogata', ['hero', 'perks', 'fogata']],
  ['perkCoctel', ['hero', 'perks', 'coctel']],
  ['perkFotos', ['hero', 'perks', 'fotos']],
  ['perkGrupo', ['hero', 'perks', 'grupo']],
  ['diariaTag', ['hero', 'tarjetas', 'diaria', 'tag']],
  ['diariaTitulo', ['hero', 'tarjetas', 'diaria', 'titulo']],
  ['diariaSub', ['hero', 'tarjetas', 'diaria', 'sub']],
  ['diariaBtn', ['hero', 'tarjetas', 'diaria', 'btn']],
  ['diariaWaMsg', ['hero', 'tarjetas', 'diaria', 'waMsg']],
  ['vipTag', ['hero', 'tarjetas', 'vip', 'tag']],
  ['vipTitulo', ['hero', 'tarjetas', 'vip', 'titulo']],
  ['vipSub', ['hero', 'tarjetas', 'vip', 'sub']],
  ['vipBtn', ['hero', 'tarjetas', 'vip', 'btn']],
  ['vipWaMsg', ['hero', 'tarjetas', 'vip', 'waMsg']]
];

export const AJUSTES_IDIOMA_MAP = [
  ['btnReservar', ['btnReservar']],
  ['btnVerMas', ['btnVerMas']],
  ['btnDetalleWa', ['btnDetalleWa']],
  ['waPlantillaCard', ['waPlantillaCard']],
  ['waPlantillaDetalle', ['waPlantillaDetalle']],
  ['tasaAcrNota', ['tasaAcrNota']],
  ['garantias', ['garantias'], 'lines']
];

export const AJUSTES_IDIOMA_COLS = AJUSTES_IDIOMA_MAP.map(([c]) => c);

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
const num = (a, b) => Number(a ?? b ?? 0) || 0;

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

export const NEGOCIO_IDIOMAS_COLS = ['id', 'orden', ...IDIOMA_MAP.map(([c]) => c), 'userId', 'creado', 'actualizado'];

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

export const DEF_NEGOCIO_IDIOMAS = {
  nombre: TABLA_NEGOCIO_IDIOMAS,
  columnas: {
    id: 'TEXT PRIMARY KEY',
    orden: 'INTEGER NOT NULL DEFAULT 1',
    ...defsDesdeMapa(IDIOMA_MAP),
    ...defsDesdeMapa(AJUSTES_IDIOMA_MAP),
    userId: "TEXT NOT NULL DEFAULT ''",
    creado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP',
    actualizado: 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP'
  },
  indices: [`CREATE INDEX IF NOT EXISTS idx_negocio_idiomas_orden ON ${TABLA_NEGOCIO_IDIOMAS}(orden ASC)`]
};

export function normalizarLinkRed(id, raw = '') {
  const s = String(raw || '').trim();
  if (!s || /^(https?:\/\/|mailto:)/i.test(s)) return s;
  const cat = CATALOGO_REDES.find((c) => c.id === id);
  const clean = id === 'whatsapp' ? s.replace(/\D/g, '') : s.replace(/^@/, '');
  return `${cat?.prefix || 'https://'}${clean}`;
}

export function normalizarIdiomaNegocio(over = {}, seed = {}) {
  const out = {};
  for (const [, path] of IDIOMA_MAP) {
    escribirRuta(out, path, String(leerRuta(over, path) ?? leerRuta(seed, path) ?? ''));
  }
  return out;
}

export function normalizarNegocio(raw = {}, seed = tourswiiSeed) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const b = seed;
  const langs = Array.isArray(d.ajustes?.langs) && d.ajustes.langs.length
    ? d.ajustes.langs
    : Array.isArray(d.langs) && d.langs.length ? d.langs : [...(b.langs || ['es'])];
  const langPrincipal = d.ajustes?.langPrincipal || d.langPrincipal || b.langPrincipal || 'es';
  const monedaPrincipal = d.tarifas?.monedaPrincipal || b.tarifas?.monedaPrincipal || 'usd';
  const mRaw = Array.isArray(d.redesBio?.metricas) ? d.redesBio.metricas : (b.redesBio?.metricas || []);
  const redesSrc = Array.isArray(d.redes) ? d.redes : (b.redes || []);

  const marca = {
    nombreComercial: d.marca?.nombreComercial || b.marca?.nombreComercial || '',
    sede: d.marca?.sede || b.marca?.sede || '',
    nombreHeader: d.marca?.nombreHeader || b.marca?.nombreHeader || '',
    etiquetaHeader: d.marca?.etiquetaHeader || b.marca?.etiquetaHeader || '',
    linkweb: d.marca?.linkweb || b.marca?.linkweb || '',
    fechaLanzamiento: d.marca?.fechaLanzamiento || b.marca?.fechaLanzamiento || '',
    logo: d.marca?.logo ?? b.marca?.logo ?? '',
    logoFull: d.marca?.logoFull ?? b.marca?.logoFull ?? '',
    favicon: d.marca?.favicon ?? b.marca?.favicon ?? '/favicon.ico',
    icono: d.marca?.icono ?? b.marca?.icono ?? ''
  };
  const portada = { imagen: d.portada?.imagen || b.portada?.imagen || '' };
  const tarifas = {
    monedaPrincipal,
    usd: num(d.tarifas?.usd, b.tarifas?.usd),
    pen: num(d.tarifas?.pen, b.tarifas?.pen),
    rating: num(d.tarifas?.rating, b.tarifas?.rating),
    reservasQ: num(d.tarifas?.reservasQ, b.tarifas?.reservasQ)
  };
  const contacto = {
    whatsapp: d.contacto?.whatsapp ?? b.contacto?.whatsapp ?? '',
    correo: d.contacto?.correo ?? b.contacto?.correo ?? '',
    direccion: d.contacto?.direccion ?? b.contacto?.direccion ?? '',
    referencia: d.contacto?.referencia ?? b.contacto?.referencia ?? '',
    referenciaImg: d.contacto?.referenciaImg ?? b.contacto?.referenciaImg ?? '',
    checkinHorario: d.contacto?.checkinHorario ?? b.contacto?.checkinHorario ?? '',
    mapsUrl: d.contacto?.mapsUrl ?? b.contacto?.mapsUrl ?? '',
    mapsEmbed: d.contacto?.mapsEmbed ?? b.contacto?.mapsEmbed ?? '',
    tripAdvisorUrl: d.contacto?.tripAdvisorUrl ?? b.contacto?.tripAdvisorUrl ?? ''
  };
  const pagos = String(d.pagos ?? b.pagos ?? '').trim();
  const ajustes = { usarIconoHeader: Boolean(d.ajustes?.usarIconoHeader ?? b.ajustes?.usarIconoHeader ?? true), langPrincipal, langs: [...langs] };
  const redesBio = {
    img: d.redesBio?.img ?? b.redesBio?.img ?? '',
    usuario: d.redesBio?.usuario ?? b.redesBio?.usuario ?? '',
    bio: d.redesBio?.bio ?? b.redesBio?.bio ?? '',
    metricas: [mRaw[0] || '', mRaw[1] || '', mRaw[2] || '']
  };
  const redes = redesSrc.map((r) => {
    const cat = CATALOGO_REDES.find((c) => c.id === r.id);
    return { id: r.id || 'web', nombre: r.nombre || cat?.nombre || '', icono: r.icono || cat?.icono || 'fa-solid fa-link', url: r.url ?? '', visible: r.visible !== false };
  });

  const rawIdiomas = d.idiomas || {};
  const idiomas = {};
  for (const code of langs) idiomas[code] = normalizarIdiomaNegocio(rawIdiomas[code], b.idiomas?.[code]);

  return { id: ID_NEGOCIO, langPrincipal, langs: [...langs], monedas: { ...b.monedas, defecto: monedaPrincipal }, marca, redes, tarifas, portada, contacto, pagos, ajustes, redesBio, idiomas };
}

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

export function negocioIdiomasAFilas(appData = {}, userId = '', ts = ahoraUtc()) {
  const n = normalizarNegocio(appData);
  return n.langs.map((code, i) =>
    objetoAFila(n.idiomas[code] || {}, IDIOMA_MAP, { id: code, orden: i + 1, userId: String(userId || ''), creado: ts, actualizado: ts })
  );
}

export function normalizarAjustesTours(raw = {}, seed = AJUSTES_TOURS_SEED) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const langs = Object.keys(seed.idiomas || tourswiiSeed.langs || { es: 1 });
  const idiomas = {};
  for (const code of langs) {
    const o = d.idiomas?.[code] || {};
    const s = seed.idiomas?.[code] || seed.idiomas?.es || {};
    const gArr = Array.isArray(o.garantias) && o.garantias.length ? o.garantias : (s.garantias || []);
    idiomas[code] = {
      btnReservar: String(o.btnReservar || s.btnReservar || ''),
      btnVerMas: String(o.btnVerMas || s.btnVerMas || ''),
      btnDetalleWa: String(o.btnDetalleWa || s.btnDetalleWa || ''),
      waPlantillaCard: String(o.waPlantillaCard || s.waPlantillaCard || ''),
      waPlantillaDetalle: String(o.waPlantillaDetalle || s.waPlantillaDetalle || ''),
      tasaAcrNota: String(o.tasaAcrNota || s.tasaAcrNota || ''),
      garantias: gArr.map((x) => String(x || '').trim()).filter(Boolean)
    };
  }
  const horRaw = Array.isArray(d.horariosDefecto) && d.horariosDefecto.length ? d.horariosDefecto : (seed.horariosDefecto || []);
  return {
    id: DOC_AJUSTES_ID || 'ajustes',
    whatsappOverride: String(d.whatsappOverride ?? seed.whatsappOverride ?? '').replace(/\D/g, ''),
    horariosDefecto: horRaw.map((x) => String(x || '').trim()).filter(Boolean),
    mostrarVerMas: Boolean(d.mostrarVerMas ?? seed.mostrarVerMas ?? true),
    mostrarReservaRapida: Boolean(d.mostrarReservaRapida ?? seed.mostrarReservaRapida ?? true),
    idiomas
  };
}

export function extraerAjustesTours(negRow = null, langRows = []) {
  if (!negRow && !langRows.length) return normalizarAjustesTours(AJUSTES_TOURS_SEED);
  const raw = negRow ? filaAObjeto(negRow, AJUSTES_NEGOCIO_MAP) : {};
  raw.idiomas = Object.fromEntries(langRows.filter((r) => r?.id).map((r) => [r.id, filaAObjeto(r, AJUSTES_IDIOMA_MAP)]));
  return normalizarAjustesTours(raw);
}

export function negocioStmtsRead(db, lang = '') {
  return [
    db.prepare(`SELECT * FROM ${TABLA_NEGOCIO} WHERE id = ? LIMIT 1`).bind(ID_NEGOCIO),
    lang
      ? db.prepare(`SELECT * FROM ${TABLA_NEGOCIO_IDIOMAS} WHERE id = ? LIMIT 1`).bind(lang)
      : db.prepare(`SELECT * FROM ${TABLA_NEGOCIO_IDIOMAS} ORDER BY orden ASC`)
  ];
}

export function armarNegocioDesdeFilas(negRow = null, langRows = []) {
  if (!negRow || !langRows.length) {
    return {
      datos: normalizarNegocio(tourswiiSeed),
      ajustesTours: normalizarAjustesTours(AJUSTES_TOURS_SEED),
      enD1: false,
      enD1Ajustes: false,
      actualizado: '',
      filas: 0
    };
  }
  const raw = filaANegocio(negRow);
  raw.idiomas = Object.fromEntries(langRows.filter((r) => r?.id).map((r) => [r.id, filaAObjeto(r, IDIOMA_MAP)]));
  const actualizado = [negRow, ...langRows].reduce((max, r) => (r?.actualizado && r.actualizado > max ? r.actualizado : max), '');
  return {
    datos: normalizarNegocio(raw),
    ajustesTours: extraerAjustesTours(negRow, langRows),
    enD1: true,
    enD1Ajustes: langRows.some((r) => Boolean(String(r?.btnReservar || '').trim())),
    actualizado: actualizado || ahoraUtc(),
    filas: langRows.length + 1
  };
}

export async function leerNegocioD1(db, lang = '') {
  const [negBatch, langBatch] = await db.batch(negocioStmtsRead(db, lang));
  return armarNegocioDesdeFilas(negBatch?.results?.[0], langBatch?.results || []);
}

export async function guardarNegocioD1(db, payload = {}, { userId = '' } = {}) {
  const ts = ahoraUtc();
  const n = normalizarNegocio(payload);
  const stmts = [
    ...upsertStmts(db, TABLA_NEGOCIO, NEGOCIO_COLS, [negocioAFila(n, userId, ts)]),
    ...upsertStmts(db, TABLA_NEGOCIO_IDIOMAS, NEGOCIO_IDIOMAS_COLS, negocioIdiomasAFilas(n, userId, ts))
  ];
  await db.batch(stmts);
  return { datos: n, actualizado: ts, filas: stmts.length };
}
