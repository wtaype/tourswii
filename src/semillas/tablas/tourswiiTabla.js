// src/semillas/tablas/tourswiiTabla.js
// Capa única Canónica: tourswii en D1 (1 tabla · 11 filas: 'principal' + 'es'..'ko')
// Fuente única de esquema, normalización, hidratación D1 <-> DTO y auto-siembra sin duplicación

import tourswiiSeed, { DOC_APP_ID, CATALOGO_REDES } from '../tourswii.js';
import { ahoraUtc, safeJson, leerRuta, escribirRuta, batchUpsert, esErrorSinTabla, conTablaD1 } from './tablaBase.js';

export const TABLA_TOURSWII = 'tourswii';
export const ID_PRINCIPAL = DOC_APP_ID || 'principal';

const COLS_GLOBALES = ['marca', 'portada', 'tarifas', 'contacto', 'redes', 'redesBio', 'ajustes'];

const IDIOMA_STR_MAP = [
  ['slogan', ['marca', 'slogan']],
  ['horario', ['contacto', 'horario']],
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
  ['heroFloatTopRight', ['hero', 'floatTopRight']]
];

export const TOURSWII_COLS = [
  'id', 'tipo', 'orden',
  ...COLS_GLOBALES,
  ...IDIOMA_STR_MAP.map(([col]) => col),
  'heroPerks', 'heroTarjetas',
  'userId', 'creado', 'actualizado'
];

export const DDL_TOURSWII = [
  `CREATE TABLE IF NOT EXISTS ${TABLA_TOURSWII} (${TOURSWII_COLS.map((c) => {
    if (c === 'id') return 'id TEXT PRIMARY KEY';
    if (c === 'tipo') return "tipo TEXT NOT NULL DEFAULT 'idioma'";
    if (c === 'orden') return 'orden INTEGER NOT NULL DEFAULT 10';
    if (c === 'creado' || c === 'actualizado') return `${c} TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`;
    const def = c === 'redes' ? "'[]'" : COLS_GLOBALES.includes(c) || c === 'heroPerks' || c === 'heroTarjetas' ? "'{}'" : "''";
    return `${c} TEXT NOT NULL DEFAULT ${def}`;
  }).join(', ')})`,
  `CREATE INDEX IF NOT EXISTS idx_tourswii_tipo_orden ON ${TABLA_TOURSWII}(tipo, orden ASC)`
];

const txt = (a, b) => a ?? b ?? '';
const num = (a, b) => Number(a ?? b ?? 0) || 0;

export function normalizarLinkRed(id, raw = '') {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^(https?:\/\/|mailto:)/i.test(s)) return s;
  const cat = CATALOGO_REDES.find((c) => c.id === id);
  const clean = id === 'whatsapp' ? s.replace(/\D/g, '') : s.replace(/^@/, '');
  return `${cat?.prefix || 'https://'}${clean}`;
}

export function normalizarIdiomaTourswii(over = {}, seed = {}) {
  const out = {};
  for (const [, path] of IDIOMA_STR_MAP) {
    escribirRuta(out, path, String(txt(leerRuta(over, path), leerRuta(seed, path))));
  }
  const op = over?.hero?.perks || {};
  const sp = seed?.hero?.perks || {};
  out.hero = {
    ...(out.hero || {}),
    perks: {
      fogata: String(txt(op.fogata, sp.fogata)),
      coctel: String(txt(op.coctel, sp.coctel)),
      fotos: String(txt(op.fotos, sp.fotos)),
      grupo: String(txt(op.grupo, sp.grupo))
    }
  };
  const tarjeta = (k) => {
    const o = over?.hero?.tarjetas?.[k] || {};
    const s = seed?.hero?.tarjetas?.[k] || {};
    return { tag: String(txt(o.tag, s.tag)), titulo: String(txt(o.titulo, s.titulo)), sub: String(txt(o.sub, s.sub)), btn: String(txt(o.btn, s.btn)), waMsg: String(txt(o.waMsg, s.waMsg)) };
  };
  out.hero.tarjetas = { diaria: tarjeta('diaria'), vip: tarjeta('vip') };
  return out;
}

export function normalizarTourswii(raw = {}, seed = tourswiiSeed) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const b = seed;

  const nombreComercial = d.marca?.nombreComercial || d.marca?.nombre || d.nombre || b.marca?.nombreComercial || '';
  const sede = d.marca?.sede || d.subtitulo || b.marca?.sede || '';
  const marca = {
    nombreComercial,
    sede,
    nombreHeader: d.marca?.nombreHeader || d.marca?.nombre || nombreComercial,
    etiquetaHeader: d.marca?.etiquetaHeader || d.marca?.subtitulo || sede,
    linkweb: d.marca?.linkweb || d.linkweb || b.marca?.linkweb || b.linkweb || '',
    fechaLanzamiento: d.marca?.fechaLanzamiento || d.fechaLanzamiento || b.marca?.fechaLanzamiento || '',
    logo: d.marca?.logo ?? b.marca?.logo ?? '',
    logoFull: d.marca?.logoFull ?? b.marca?.logoFull ?? '',
    favicon: d.marca?.favicon ?? b.marca?.favicon ?? '/favicon.ico',
    icono: d.marca?.icono ?? b.marca?.icono ?? ''
  };

  const monedaPrincipal = d.tarifas?.monedaPrincipal || d.monedas?.defecto || b.tarifas?.monedaPrincipal || 'usd';
  const tarifas = {
    monedaPrincipal,
    usd: num(d.tarifas?.usd ?? d.hero?.tarifaDesde?.usd, b.tarifas?.usd),
    pen: num(d.tarifas?.pen ?? d.hero?.tarifaDesde?.pen, b.tarifas?.pen),
    rating: num(d.tarifas?.rating ?? d.hero?.rating, b.tarifas?.rating),
    reservasQ: num(d.tarifas?.reservasQ ?? d.hero?.resenasCount, b.tarifas?.reservasQ)
  };

  const portada = { imagen: d.portada?.imagen || d.hero?.imagen || b.portada?.imagen || '' };
  const contacto = {
    whatsapp: txt(d.contacto?.whatsapp, b.contacto?.whatsapp),
    correo: txt(d.contacto?.correo, b.contacto?.correo),
    direccion: txt(d.contacto?.direccion, b.contacto?.direccion),
    mapsUrl: txt(d.contacto?.mapsUrl, b.contacto?.mapsUrl),
    mapsEmbed: txt(d.contacto?.mapsEmbed, b.contacto?.mapsEmbed)
  };

  const langs = Array.isArray(d.ajustes?.langs) && d.ajustes.langs.length
    ? d.ajustes.langs
    : Array.isArray(d.langs) && d.langs.length ? d.langs : [...(b.langs || ['es'])];
  const langPrincipal = d.ajustes?.langPrincipal || d.langPrincipal || b.langPrincipal || 'es';
  const ajustes = { usarIconoHeader: Boolean(d.ajustes?.usarIconoHeader ?? b.ajustes?.usarIconoHeader ?? true), langPrincipal, langs };

  const mRaw = Array.isArray(d.redesBio?.metricas) ? d.redesBio.metricas : (b.redesBio?.metricas || []);
  const redesBio = {
    img: txt(d.redesBio?.img, b.redesBio?.img),
    usuario: txt(d.redesBio?.usuario, b.redesBio?.usuario),
    bio: txt(d.redesBio?.bio, b.redesBio?.bio),
    metricas: [mRaw[0] || '', mRaw[1] || '', mRaw[2] || '']
  };

  const redesSrc = Array.isArray(d.redes) && d.redes.length ? d.redes : (b.redes || []);
  const redes = redesSrc.map((r) => {
    const cat = CATALOGO_REDES.find((c) => c.id === r.id);
    return { id: r.id || 'web', nombre: r.nombre || r.titulo || cat?.nombre || '', icono: r.icono || cat?.icono || 'fa-solid fa-link', url: r.url ?? r.link ?? '', visible: r.visible !== false };
  });

  const rawIdiomas = d.idiomas || d.i18n || {};
  const idiomas = {};
  for (const code of langs) idiomas[code] = normalizarIdiomaTourswii(rawIdiomas[code], b.idiomas?.[code]);

  return { id: ID_PRINCIPAL, langPrincipal, langs: [...langs], monedas: { ...b.monedas, defecto: monedaPrincipal }, marca, redes, tarifas, portada, contacto, ajustes, redesBio, idiomas };
}

export function filasATourswii(rows = [], seed = tourswiiSeed) {
  const prin = rows.find((r) => r?.id === ID_PRINCIPAL || r?.tipo === 'principal');
  const raw = {};
  if (prin) {
    raw.marca = safeJson(prin.marca, {});
    raw.portada = safeJson(prin.portada, {});
    raw.tarifas = safeJson(prin.tarifas, {});
    raw.contacto = safeJson(prin.contacto, {});
    raw.redes = safeJson(prin.redes, []);
    raw.redesBio = safeJson(prin.redesBio, {});
    raw.ajustes = safeJson(prin.ajustes, {});
  }
  const idiomas = {};
  for (const r of rows) {
    if (!r?.id || r.id === ID_PRINCIPAL || r.tipo === 'principal') continue;
    const pkg = {};
    for (const [col, path] of IDIOMA_STR_MAP) if (r[col] !== undefined && r[col] !== null) escribirRuta(pkg, path, String(r[col]));
    const perks = safeJson(r.heroPerks, null);
    const tarjetas = safeJson(r.heroTarjetas, null);
    if (perks || tarjetas) pkg.hero = { ...(pkg.hero || {}), ...(perks ? { perks } : {}), ...(tarjetas ? { tarjetas } : {}) };
    idiomas[r.id] = pkg;
  }
  raw.idiomas = idiomas;
  return normalizarTourswii(raw, seed);
}

export function tourswiiAFilas(appData = {}, userId = '', ts = ahoraUtc()) {
  const n = normalizarTourswii(appData);
  const vacioIdioma = Object.fromEntries(IDIOMA_STR_MAP.map(([col]) => [col, '']));
  const filaPrincipal = {
    id: ID_PRINCIPAL, tipo: 'principal', orden: 0,
    marca: JSON.stringify(n.marca),
    portada: JSON.stringify(n.portada),
    tarifas: JSON.stringify(n.tarifas),
    contacto: JSON.stringify(n.contacto),
    redes: JSON.stringify(n.redes.map(({ id, nombre, url, visible }) => ({ id, nombre, url, visible: visible !== false }))),
    redesBio: JSON.stringify({ ...n.redesBio, metricas: n.redesBio.metricas.map((m) => String(m || '').trim()).filter(Boolean) }),
    ajustes: JSON.stringify(n.ajustes),
    ...vacioIdioma, heroPerks: '{}', heroTarjetas: '{}',
    userId: String(userId || ''), creado: ts, actualizado: ts
  };

  const vacioGlobal = Object.fromEntries(COLS_GLOBALES.map((c) => [c, c === 'redes' ? '[]' : '{}']));
  const filasIdioma = n.langs.map((code, i) => {
    const pkg = n.idiomas[code] || {};
    const flat = {};
    for (const [col, path] of IDIOMA_STR_MAP) flat[col] = String(leerRuta(pkg, path) || '');
    return {
      id: code, tipo: 'idioma', orden: i + 1,
      ...vacioGlobal, ...flat,
      heroPerks: JSON.stringify(pkg.hero?.perks || {}),
      heroTarjetas: JSON.stringify(pkg.hero?.tarjetas || {}),
      userId: String(userId || ''), creado: ts, actualizado: ts
    };
  });
  return [filaPrincipal, ...filasIdioma];
}

export async function autoSembrarTourswii(db, userId = '') {
  const ts = ahoraUtc();
  const filas = tourswiiAFilas(tourswiiSeed, userId, ts);
  await conTablaD1(db, DDL_TOURSWII, () => batchUpsert(db, TABLA_TOURSWII, TOURSWII_COLS, filas));
  return { datos: normalizarTourswii(tourswiiSeed), actualizado: ts, filas: filas.length };
}

export async function leerTourswiiD1(db, lang = '') {
  const stmt = lang
    ? db.prepare(`SELECT * FROM ${TABLA_TOURSWII} WHERE id IN (?, ?) ORDER BY orden ASC`).bind(ID_PRINCIPAL, lang)
    : db.prepare(`SELECT * FROM ${TABLA_TOURSWII} ORDER BY orden ASC`);
  let results = [];
  try {
    ({ results = [] } = await stmt.all());
  } catch (err) {
    if (esErrorSinTabla(err)) {
      return { datos: normalizarTourswii(tourswiiSeed), enD1: false, actualizado: '', filas: 0 };
    }
    throw err;
  }
  const hasPrincipal = results.some((r) => r?.id === ID_PRINCIPAL || r?.tipo === 'principal');
  if (!hasPrincipal) {
    return { datos: normalizarTourswii(tourswiiSeed), enD1: false, actualizado: '', filas: 0 };
  }

  const actualizado = results.reduce((max, r) => (r?.actualizado && r.actualizado > max ? r.actualizado : max), '');
  return { datos: filasATourswii(results), enD1: true, actualizado: actualizado || ahoraUtc(), filas: results.length };
}

export async function guardarTourswiiD1(db, payload = {}, { userId = '' } = {}) {
  const ts = ahoraUtc();
  const filas = tourswiiAFilas(payload, userId, ts);
  await conTablaD1(db, DDL_TOURSWII, () => batchUpsert(db, TABLA_TOURSWII, TOURSWII_COLS, filas));
  return { datos: normalizarTourswii(payload), actualizado: ts, filas: filas.length };
}
