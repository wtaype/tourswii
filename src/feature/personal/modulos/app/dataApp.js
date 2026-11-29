// src/feature/personal/modulos/app/dataApp.js
// 🏜️ Capa Canónica White-Label (1. Firebase/localStorage -> 2. semillas/tourswii.js -> 3. "")
// Serializador limpio Cero-CSS para Firestore · 0 reads en visitantes públicos PROD · TTL 10m en DEV

import tourswiiSeed, {
  COLECCION_APP,
  DOC_APP_ID,
  STORAGE_KEY,
  EVENTO_APP_ACTUALIZADO,
  HERO_UI
} from '@semillas/tourswii.js';
import { LISTA_IDIOMAS } from '@idioma';
import { getls, savels } from '@widev/storage.js';
import { loadDb } from '@feature/auth/firebaseLoader.js';
import { actualizarCentral } from '@core/servicios/actualizar.js';

export { COLECCION_APP, DOC_APP_ID, STORAGE_KEY, EVENTO_APP_ACTUALIZADO, HERO_UI };
export const IDIOMAS_DISPONIBLES = LISTA_IDIOMAS;

const STORAGE_TS_KEY = `${STORAGE_KEY}_ts`;
const CACHE_TTL_MS = 10 * 60 * 1000;

export const CATALOGO_REDES = [
  { id: 'whatsapp', nombre: 'WhatsApp', icono: 'fa-brands fa-whatsapp', prefix: 'https://wa.me/', placeholder: 'https://wa.me/519...' },
  { id: 'instagram', nombre: 'Instagram', icono: 'fa-brands fa-instagram', prefix: 'https://instagram.com/', placeholder: '@usuario o URL' },
  { id: 'tiktok', nombre: 'TikTok', icono: 'fa-brands fa-tiktok', prefix: 'https://tiktok.com/@', placeholder: '@usuario o URL' },
  { id: 'facebook', nombre: 'Facebook', icono: 'fa-brands fa-facebook-f', prefix: 'https://facebook.com/', placeholder: 'pagina o URL' },
  { id: 'youtube', nombre: 'YouTube', icono: 'fa-brands fa-youtube', prefix: 'https://youtube.com/@', placeholder: '@canal o URL' },
  { id: 'maps', nombre: 'Google Maps', icono: 'fa-solid fa-location-dot', prefix: 'https://', placeholder: 'https://maps.google.com/...' },
  { id: 'web', nombre: 'Web Oficial', icono: 'fa-solid fa-globe', prefix: 'https://', placeholder: 'https://...' },
  { id: 'email', nombre: 'Correo', icono: 'fa-solid fa-envelope', prefix: 'mailto:', placeholder: 'contacto@...' }
];

export function normalizarLinkRed(id, raw = '') {
  const txt = String(raw || '').trim();
  if (!txt) return '';
  if (/^(https?:\/\/|mailto:)/i.test(txt)) return txt;
  const cat = CATALOGO_REDES.find((c) => c.id === id);
  const clean = id === 'whatsapp' ? txt.replace(/\D/g, '') : txt.replace(/^@/, '');
  return `${cat?.prefix || 'https://'}${clean}`;
}

export function parseFirestoreDoc(fields = {}) {
  const out = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v.stringValue !== undefined) out[k] = v.stringValue;
    else if (v.integerValue !== undefined) out[k] = parseInt(v.integerValue, 10);
    else if (v.doubleValue !== undefined) out[k] = parseFloat(v.doubleValue);
    else if (v.booleanValue !== undefined) out[k] = v.booleanValue;
    else if (v.timestampValue !== undefined) out[k] = v.timestampValue;
    else if (v.mapValue) out[k] = parseFirestoreDoc(v.mapValue.fields || {});
    else if (v.arrayValue) {
      out[k] = (v.arrayValue.values || []).map((it) =>
        it.mapValue ? parseFirestoreDoc(it.mapValue.fields || {}) : Object.values(it)[0]
      );
    }
  }
  return out;
}

// Única semilla inicial: tourswiiSeed.idiomas[lang] -> "" (cero textos fijos en otras carpetas)
export function getSeedIdioma(lang = 'es') {
  const s = tourswiiSeed.idiomas?.[lang] || {};
  return {
    seo: {
      titulo: s.seo?.titulo || '',
      descripcion: s.seo?.descripcion || '',
      keywords: s.seo?.keywords || ''
    },
    marca: {
      slogan: s.marca?.slogan || ''
    },
    contacto: {
      horario: s.contacto?.horario || '',
      waMsg: s.contacto?.waMsg || ''
    },
    hero: {
      badge: s.hero?.badge || '',
      h1Start: s.hero?.h1Start || '',
      h1Highlight: s.hero?.h1Highlight || '',
      lead1: s.hero?.lead1 || '',
      lead2: s.hero?.lead2 || '',
      showcaseTitle: s.hero?.showcaseTitle || '',
      showcaseSub: s.hero?.showcaseSub || '',
      floatTopLeft: s.hero?.floatTopLeft || '',
      floatTopRight: s.hero?.floatTopRight || '',
      perks: {
        fogata: s.hero?.perks?.fogata || '',
        coctel: s.hero?.perks?.coctel || '',
        fotos: s.hero?.perks?.fotos || '',
        grupo: s.hero?.perks?.grupo || ''
      },
      tarjetas: {
        diaria: {
          tag: s.hero?.tarjetas?.diaria?.tag || '',
          titulo: s.hero?.tarjetas?.diaria?.titulo || '',
          sub: s.hero?.tarjetas?.diaria?.sub || '',
          btn: s.hero?.tarjetas?.diaria?.btn || '',
          waMsg: s.hero?.tarjetas?.diaria?.waMsg || ''
        },
        vip: {
          tag: s.hero?.tarjetas?.vip?.tag || '',
          titulo: s.hero?.tarjetas?.vip?.titulo || '',
          sub: s.hero?.tarjetas?.vip?.sub || '',
          btn: s.hero?.tarjetas?.vip?.btn || '',
          waMsg: s.hero?.tarjetas?.vip?.waMsg || ''
        }
      }
    }
  };
}

// Cascada estricta para lectura en web y panel: 1. raw (Firebase/local) -> 2. semilla -> ""
export function normalizarApp(raw = {}) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const b = tourswiiSeed;

  const nombreComercial = d.marca?.nombreComercial || d.marca?.nombre || d.nombre || b.marca?.nombreComercial || '';
  const sede = d.marca?.sede || d.subtitulo || b.marca?.sede || '';
  const nombreHeader = d.marca?.nombreHeader || d.marca?.nombre || nombreComercial;
  const etiquetaHeader = d.marca?.etiquetaHeader || d.marca?.subtitulo || sede;
  const linkweb = d.marca?.linkweb || d.linkweb || b.marca?.linkweb || b.linkweb || '';
  const fechaLanzamiento = d.marca?.fechaLanzamiento || d.fechaLanzamiento || b.marca?.fechaLanzamiento || '';

  const marca = {
    nombreComercial,
    sede,
    nombreHeader,
    etiquetaHeader,
    linkweb,
    fechaLanzamiento,
    logo: d.marca?.logo ?? b.marca?.logo ?? '',
    logoFull: d.marca?.logoFull ?? b.marca?.logoFull ?? '',
    favicon: d.marca?.favicon ?? b.marca?.favicon ?? '/favicon.ico',
    icono: d.marca?.icono ?? b.marca?.icono ?? ''
  };

  const monedaPrincipal = d.tarifas?.monedaPrincipal || d.monedas?.defecto || b.tarifas?.monedaPrincipal || 'usd';
  const tarifas = {
    monedaPrincipal,
    usd: Number(d.tarifas?.usd ?? d.hero?.tarifaDesde?.usd ?? b.tarifas?.usd ?? 0),
    pen: Number(d.tarifas?.pen ?? d.hero?.tarifaDesde?.pen ?? b.tarifas?.pen ?? 0),
    rating: Number(d.tarifas?.rating ?? d.hero?.rating ?? b.tarifas?.rating ?? 0),
    reservasQ: Number(d.tarifas?.reservasQ ?? d.hero?.resenasCount ?? b.tarifas?.reservasQ ?? 0)
  };

  const portada = {
    imagen: d.portada?.imagen || d.hero?.imagen || b.portada?.imagen || ''
  };

  const contacto = {
    whatsapp: d.contacto?.whatsapp ?? b.contacto?.whatsapp ?? '',
    correo: d.contacto?.correo ?? b.contacto?.correo ?? '',
    direccion: d.contacto?.direccion ?? b.contacto?.direccion ?? '',
    mapsUrl: d.contacto?.mapsUrl ?? b.contacto?.mapsUrl ?? '',
    mapsEmbed: d.contacto?.mapsEmbed ?? b.contacto?.mapsEmbed ?? ''
  };

  const ajustes = {
    usarIconoHeader: d.ajustes?.usarIconoHeader ?? b.ajustes?.usarIconoHeader ?? true
  };

  const bioSeed = b.redesBio || {};
  const metricasRaw = Array.isArray(d.redesBio?.metricas)
    ? d.redesBio.metricas
    : Array.isArray(bioSeed.metricas)
      ? bioSeed.metricas
      : [];
  const redesBio = {
    img: d.redesBio?.img ?? bioSeed.img ?? '',
    usuario: d.redesBio?.usuario ?? bioSeed.usuario ?? '',
    bio: d.redesBio?.bio ?? bioSeed.bio ?? '',
    metricas: [metricasRaw[0] || '', metricasRaw[1] || '', metricasRaw[2] || '']
  };

  const redesSrc = Array.isArray(d.redes) && d.redes.length ? d.redes : b.redes || [];
  const redes = redesSrc.map((r) => {
    const cat = CATALOGO_REDES.find((c) => c.id === r.id);
    return {
      id: r.id || 'web',
      nombre: r.nombre || r.titulo || cat?.nombre || '',
      icono: r.icono || cat?.icono || 'fa-solid fa-link',
      url: r.url ?? r.link ?? '',
      visible: r.visible !== false
    };
  });

  const idiomas = {};
  const rawIdiomas = d.idiomas || d.i18n || {};
  for (const l of IDIOMAS_DISPONIBLES) {
    const seedL = getSeedIdioma(l.code);
    const over = rawIdiomas[l.code] || {};
    idiomas[l.code] = {
      seo: {
        titulo: over.seo?.titulo ?? seedL.seo.titulo ?? '',
        descripcion: over.seo?.descripcion ?? seedL.seo.descripcion ?? '',
        keywords: over.seo?.keywords ?? seedL.seo.keywords ?? ''
      },
      marca: {
        slogan: over.marca?.slogan ?? seedL.marca.slogan ?? ''
      },
      contacto: {
        horario: over.contacto?.horario ?? seedL.contacto.horario ?? '',
        waMsg: over.contacto?.waMsg ?? seedL.contacto.waMsg ?? ''
      },
      hero: {
        badge: over.hero?.badge ?? seedL.hero.badge ?? '',
        h1Start: over.hero?.h1Start ?? seedL.hero.h1Start ?? '',
        h1Highlight: over.hero?.h1Highlight ?? seedL.hero.h1Highlight ?? '',
        lead1: over.hero?.lead1 ?? seedL.hero.lead1 ?? '',
        lead2: over.hero?.lead2 ?? seedL.hero.lead2 ?? '',
        showcaseTitle: over.hero?.showcaseTitle ?? seedL.hero.showcaseTitle ?? '',
        showcaseSub: over.hero?.showcaseSub ?? seedL.hero.showcaseSub ?? '',
        floatTopLeft: over.hero?.floatTopLeft ?? seedL.hero.floatTopLeft ?? '',
        floatTopRight: over.hero?.floatTopRight ?? seedL.hero.floatTopRight ?? '',
        perks: {
          fogata: over.hero?.perks?.fogata ?? seedL.hero.perks.fogata ?? '',
          coctel: over.hero?.perks?.coctel ?? seedL.hero.perks.coctel ?? '',
          fotos: over.hero?.perks?.fotos ?? seedL.hero.perks.fotos ?? '',
          grupo: over.hero?.perks?.grupo ?? seedL.hero.perks.grupo ?? ''
        },
        tarjetas: {
          diaria: {
            tag: over.hero?.tarjetas?.diaria?.tag ?? seedL.hero.tarjetas.diaria.tag ?? '',
            titulo: over.hero?.tarjetas?.diaria?.titulo ?? seedL.hero.tarjetas.diaria.titulo ?? '',
            sub: over.hero?.tarjetas?.diaria?.sub ?? seedL.hero.tarjetas.diaria.sub ?? '',
            btn: over.hero?.tarjetas?.diaria?.btn ?? seedL.hero.tarjetas.diaria.btn ?? '',
            waMsg: over.hero?.tarjetas?.diaria?.waMsg ?? seedL.hero.tarjetas.diaria.waMsg ?? ''
          },
          vip: {
            tag: over.hero?.tarjetas?.vip?.tag ?? seedL.hero.tarjetas.vip.tag ?? '',
            titulo: over.hero?.tarjetas?.vip?.titulo ?? seedL.hero.tarjetas.vip.titulo ?? '',
            sub: over.hero?.tarjetas?.vip?.sub ?? seedL.hero.tarjetas.vip.sub ?? '',
            btn: over.hero?.tarjetas?.vip?.btn ?? seedL.hero.tarjetas.vip.btn ?? '',
            waMsg: over.hero?.tarjetas?.vip?.waMsg ?? seedL.hero.tarjetas.vip.waMsg ?? ''
          }
        }
      }
    };
  }

  return {
    id: DOC_APP_ID,
    langs: [...(b.langs || [])],
    monedas: { ...b.monedas, defecto: monedaPrincipal },
    marca,
    redes,
    tarifas,
    portada,
    contacto,
    ajustes,
    redesBio,
    idiomas
  };
}

// Serializador limpio Cero-Basura para enviar únicamente el esquema acordado a Firestore tourswii/principal
export function serializarAppFirestore(appData = {}, idiomasGuardar = null) {
  const n = normalizarApp(appData);
  const codigos = Array.isArray(idiomasGuardar) && idiomasGuardar.length
    ? Array.from(new Set(['es', ...idiomasGuardar]))
    : ['es'];

  const idiomas = {};
  for (const code of codigos) {
    if (n.idiomas[code]) idiomas[code] = n.idiomas[code];
  }

  return {
    id: DOC_APP_ID,
    marca: {
      nombreComercial: n.marca.nombreComercial,
      sede: n.marca.sede,
      nombreHeader: n.marca.nombreHeader,
      etiquetaHeader: n.marca.etiquetaHeader,
      linkweb: n.marca.linkweb,
      fechaLanzamiento: n.marca.fechaLanzamiento,
      logo: n.marca.logo,
      logoFull: n.marca.logoFull,
      favicon: n.marca.favicon,
      icono: n.marca.icono
    },
    redes: n.redes.map((r) => ({
      id: r.id,
      nombre: r.nombre,
      url: r.url,
      visible: r.visible !== false
    })),
    tarifas: {
      monedaPrincipal: n.tarifas.monedaPrincipal,
      usd: Number(n.tarifas.usd) || 0,
      pen: Number(n.tarifas.pen) || 0,
      rating: Number(n.tarifas.rating) || 0,
      reservasQ: Number(n.tarifas.reservasQ) || 0
    },
    portada: {
      imagen: n.portada.imagen
    },
    contacto: {
      whatsapp: n.contacto.whatsapp,
      correo: n.contacto.correo,
      direccion: n.contacto.direccion,
      mapsUrl: n.contacto.mapsUrl,
      mapsEmbed: n.contacto.mapsEmbed
    },
    ajustes: {
      usarIconoHeader: Boolean(n.ajustes?.usarIconoHeader)
    },
    redesBio: {
      img: n.redesBio.img,
      usuario: n.redesBio.usuario,
      bio: n.redesBio.bio,
      metricas: n.redesBio.metricas.map((m) => String(m || '').trim()).filter(Boolean)
    },
    idiomas
  };
}

export function getAppLang(appData, lang = 'es') {
  const norm = appData?.idiomas ? appData : normalizarApp(appData);
  return norm.idiomas[lang] || norm.idiomas.es || {};
}

export function calcularTrayectoria(fechaIso = '') {
  const f = new Date(fechaIso);
  if (!fechaIso || Number.isNaN(f.getTime())) return '';
  const now = new Date();
  let anios = now.getFullYear() - f.getFullYear();
  const mDiff = now.getMonth() - f.getMonth();
  if (mDiff < 0 || (mDiff === 0 && now.getDate() < f.getDate())) anios--;
  return `${Math.max(1, anios)}+ Años`;
}

// Lectura Build-Time SSG REST (PROD) -> 1 read total por build, 0 reads en visitantes públicos
let _datosBuild = null;
if (typeof window === 'undefined' && import.meta.env.PROD) {
  const projectId = import.meta.env.PUBLIC_FIREBASE_PROJECT_ID || tourswiiSeed.appId;
  if (projectId) {
    try {
      const ctrl = new AbortController();
      const tId = setTimeout(() => ctrl.abort(), 3500);
      const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${COLECCION_APP}/${DOC_APP_ID}`;
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(tId);
      if (res.ok) {
        const json = await res.json();
        _datosBuild = normalizarApp(parseFirestoreDoc(json.fields || {}));
      }
    } catch {}
  }
}

export const datosApp = _datosBuild || normalizarApp(tourswiiSeed);

export function obtenerAppLocal() {
  if (typeof localStorage === 'undefined') return null;
  try {
    return getls(STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

export function obtenerSnapshotApp() {
  const local = obtenerAppLocal();
  return local ? normalizarApp(local) : datosApp;
}

export function obtenerIdiomasGuardadosLocal() {
  const local = obtenerAppLocal();
  const keys = Object.keys(local?.idiomas || local?.i18n || {});
  return keys.length ? keys : ['es'];
}

// En PROD sin forzar retorna caché local en 0ms (0 reads). En DEV usa TTL 10 min.
export async function sincronizarAppFirestore(forzar = false) {
  const local = obtenerAppLocal();
  if (!forzar) {
    if (import.meta.env.PROD) return local ? normalizarApp(local) : null;
    try {
      const ts = Number(getls(STORAGE_TS_KEY) || 0);
      if (local && ts && Date.now() - ts < CACHE_TTL_MS) return normalizarApp(local);
    } catch {}
  }

  try {
    const { db, doc, getDoc } = await loadDb();
    const snap = await getDoc(doc(db, COLECCION_APP, DOC_APP_ID));
    if (snap.exists()) {
      const raw = snap.data();
      const norm = normalizarApp(raw);
      const langsEnDoc = Object.keys(raw?.idiomas || raw?.i18n || {});
      const serializado = serializarAppFirestore(norm, langsEnDoc);
      savels(STORAGE_KEY, serializado, null);
      savels(STORAGE_TS_KEY, Date.now(), null);
      return norm;
    }
  } catch (err) {
    console.warn('[dataApp sync]', err?.message || err);
  }
  return local ? normalizarApp(local) : datosApp;
}

export async function guardarAppCentral(payload, opciones = {}) {
  const serializado = serializarAppFirestore(payload, opciones.idiomasGuardar);
  return actualizarCentral({
    modulo: 'app',
    coleccion: COLECCION_APP,
    docId: DOC_APP_ID,
    storageKey: STORAGE_KEY,
    evento: EVENTO_APP_ACTUALIZADO,
    datos: serializado,
    redeploy: opciones.redeploy !== false,
    reemplazar: true,
    mensajeExito: '¡Mi Negocio guardado! Activo en vivo (0ms).',
    forzarWrite: Boolean(opciones.forzarWrite)
  });
}
