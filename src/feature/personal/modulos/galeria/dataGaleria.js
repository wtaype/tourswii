// src/feature/personal/modulos/galeria/dataGaleria.js
// 🖼️ Capa Canónica de Galería (R2 env.MEDIA + 1 único doc Map galeria/principal + Caché 0ms)
import galeriaSemilla from '@semillas/galeria.json';
import { eliminarObjetoR2, listarObjetosR2, subirImagenR2 } from '@core/servicios/r2Storage.js';
import { wiFirebaseUID } from '@widev/firebaseuid.js';
import { getls, savels } from '@widev/storage.js';
import { loadDb } from '@feature/auth/firebaseLoader.js';

export const COLECCION_GALERIA = 'galeria';
export const DOC_GALERIA_ID = 'principal';
export const STORAGE_KEY_GALERIA = 'tw_galeria_cache';
export const EVENTO_GALERIA_ACTUALIZADA = 'wi:galeria-actualizado';
export const CATEGORIAS_GALERIA = ['Sandboard', 'Bodyboard', 'Sunset & Fogata', 'Equipo', 'Branding', 'General'];

const TS_KEY = `${STORAGE_KEY_GALERIA}_ts`;
const CACHE_TTL_MS = 10 * 60 * 1000;
const fechaHoy = () => new Date().toISOString().slice(0, 10).replace(/-/g, '/');

const toMs = (v, fb = Date.now()) => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v?.toMillis === 'function') return v.toMillis();
  if (typeof v?.seconds === 'number') return v.seconds * 1000;
  const parsed = Date.parse(String(v || ''));
  return Number.isFinite(parsed) ? parsed : fb;
};

const carpetaDesdeCat = (cat = 'general') =>
  String(cat || 'general').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'general';

export function normalizarImagen(raw = {}) {
  const ahora = Date.now();
  const url = String(raw.url || '').trim();
  const key = String(raw.key || (url.startsWith('/media/') ? url.slice(7) : '')).trim();
  const origen = raw.origen === 'r2' || url.startsWith('/media/') || /^https?:\/\/.*r2/i.test(url) ? 'r2' : 'repo';
  const nombre = String(raw.nombre || key.split('/').pop() || url.split('/').pop() || 'imagen.webp').trim();
  const id = String(raw.id || '').trim().length >= 8 ? String(raw.id).trim() : wiFirebaseUID(20);
  const altBase = nombre.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();

  return {
    id,
    key,
    url,
    nombre,
    alt: String(raw.alt || raw.titulo || altBase || 'Fotografía Huacachina').trim(),
    origen,
    categoria: String(raw.categoria || 'General').trim() || 'General',
    pesoKb: Math.max(1, Math.round(Number(raw.pesoKb || raw.size / 1024 || 60))),
    dimensiones: String(raw.dimensiones || 'WebP HD').trim(),
    pin: Boolean(raw.pin),
    fecha: String(raw.fecha || fechaHoy()).slice(0, 10).replace(/-/g, '/'),
    creado: toMs(raw.creado, ahora),
    actualizado: toMs(raw.actualizado, ahora)
  };
}

export function ordenarGaleria(lista = []) {
  return [...(lista || [])].sort((a, b) => {
    if (Boolean(a.pin) !== Boolean(b.pin)) return a.pin ? -1 : 1;
    if ((b.actualizado || 0) !== (a.actualizado || 0)) return (b.actualizado || 0) - (a.actualizado || 0);
    return (b.creado || 0) - (a.creado || 0);
  });
}

export function obtenerGaleriaLocal() {
  const cache = getls(STORAGE_KEY_GALERIA);
  const src = Array.isArray(cache) && cache.length ? cache : (Array.isArray(galeriaSemilla) ? galeriaSemilla : []);
  return ordenarGaleria(src.map(normalizarImagen));
}

function guardarLocal(lista) {
  const ordenadas = ordenarGaleria(lista.map(normalizarImagen));
  savels(STORAGE_KEY_GALERIA, ordenadas, null);
  savels(TS_KEY, Date.now(), null);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENTO_GALERIA_ACTUALIZADA, { detail: ordenadas }));
  }
  return ordenadas;
}

function serializarMapa(lista = []) {
  const map = {};
  for (const item of lista) map[item.id] = item;
  return map;
}

async function escribirMapaCompleto(lista) {
  const { db, doc, setDoc, serverTimestamp } = await loadDb();
  const u = getls('wismile');
  await setDoc(doc(db, COLECCION_GALERIA, DOC_GALERIA_ID), {
    imagenes: serializarMapa(lista),
    total: lista.length,
    userId: u?.uid || '',
    actualizado: serverTimestamp()
  });
}

async function upsertClaveFirestore(item, listaCompleta) {
  try {
    const { db, doc, updateDoc, serverTimestamp } = await loadDb();
    await updateDoc(doc(db, COLECCION_GALERIA, DOC_GALERIA_ID), {
      [`imagenes.${item.id}`]: item,
      total: listaCompleta.length,
      actualizado: serverTimestamp()
    });
  } catch {
    await escribirMapaCompleto(listaCompleta);
  }
}

export async function autoHidratarGaleria(forzar = false) {
  const lastTs = Number(getls(TS_KEY) || 0);
  if (!forzar && Date.now() - lastTs < CACHE_TTL_MS && Array.isArray(getls(STORAGE_KEY_GALERIA))) {
    return obtenerGaleriaLocal();
  }
  try {
    const { db, doc, getDoc } = await loadDb();
    const snap = await getDoc(doc(db, COLECCION_GALERIA, DOC_GALERIA_ID));
    if (!snap.exists()) return obtenerGaleriaLocal();

    const rem = snap.data()?.imagenes || {};
    const porId = new Map(obtenerGaleriaLocal().map((x) => [x.id, x]));
    const porKey = new Map([...porId.values()].map((x) => [x.key || x.url, x]));
    let cambio = false;

    for (const r of Object.values(rem)) {
      const norm = normalizarImagen(r);
      const previo = porId.get(norm.id) || porKey.get(norm.key || norm.url);
      if (!previo || norm.actualizado > previo.actualizado) {
        porId.set(norm.id, norm);
        cambio = true;
      }
    }
    return cambio ? guardarLocal([...porId.values()]) : obtenerGaleriaLocal();
  } catch {
    return obtenerGaleriaLocal();
  }
}

export async function subirImagenGaleria(file, categoria = 'Sandboard') {
  const cat = String(categoria || 'Sandboard').trim() || 'Sandboard';
  const res = await subirImagenR2(file, carpetaDesdeCat(cat));
  const alt = (file.name || 'imagen').replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();
  const nuevo = normalizarImagen({
    id: wiFirebaseUID(20),
    key: res.key,
    url: res.url,
    nombre: res.key.split('/').pop(),
    alt: alt || 'Fotografía Huacachina',
    origen: 'r2',
    categoria: cat,
    pesoKb: res.pesoKb,
    dimensiones: res.dimensiones,
    pin: false,
    fecha: fechaHoy(),
    creado: Date.now(),
    actualizado: Date.now()
  });

  const siguiente = guardarLocal([nuevo, ...obtenerGaleriaLocal().filter((x) => x.url !== nuevo.url)]);
  upsertClaveFirestore(nuevo, siguiente).catch(() => {});
  return nuevo;
}

export async function actualizarMetaImagen(id, cambios = {}) {
  const actual = obtenerGaleriaLocal();
  const idx = actual.findIndex((x) => x.id === id);
  if (idx < 0) return null;

  const actualizado = normalizarImagen({ ...actual[idx], ...cambios, id: actual[idx].id, actualizado: Date.now() });
  actual[idx] = actualizado;
  const siguiente = guardarLocal(actual);
  await upsertClaveFirestore(actualizado, siguiente).catch(() => {});
  return actualizado;
}

export async function eliminarImagenGaleria(id) {
  const actual = obtenerGaleriaLocal();
  const target = actual.find((x) => x.id === id);
  if (!target) return { ok: false, error: 'Imagen no encontrada.' };
  if (target.origen !== 'r2') return { ok: false, error: 'Imagen fija del repositorio (/repowii/).' };

  if (target.key) await eliminarObjetoR2(target.key);
  const siguiente = guardarLocal(actual.filter((x) => x.id !== target.id));

  try {
    const { db, doc, updateDoc, deleteField, serverTimestamp } = await loadDb();
    await updateDoc(doc(db, COLECCION_GALERIA, DOC_GALERIA_ID), {
      [`imagenes.${target.id}`]: deleteField(),
      total: siguiente.length,
      actualizado: serverTimestamp()
    });
  } catch {
    escribirMapaCompleto(siguiente).catch(() => {});
  }
  return { ok: true, lista: siguiente };
}

/** Fusiona bucket R2 real + doc galeria/principal (1 Read) + semilla /repowii/ sin duplicar archivos en R2. */
export async function sincronizarGaleriaNube() {
  const { db, doc, getDoc } = await loadDb();
  const [resR2, snapFs] = await Promise.allSettled([
    listarObjetosR2(),
    getDoc(doc(db, COLECCION_GALERIA, DOC_GALERIA_ID))
  ]);

  const mapa = new Map(obtenerGaleriaLocal().map((x) => [x.id, x]));
  const porClave = () => new Map([...mapa.values()].map((x) => [x.key || x.url, x]));

  if (snapFs.status === 'fulfilled' && snapFs.value.exists()) {
    const rem = snapFs.value.data()?.imagenes || {};
    for (const r of Object.values(rem)) {
      const norm = normalizarImagen(r);
      mapa.set(norm.id, norm);
    }
  }

  if (resR2.status === 'fulfilled' && Array.isArray(resR2.value)) {
    const claves = porClave();
    for (const obj of resR2.value) {
      if (claves.has(obj.key) || claves.has(obj.url)) continue;
      const folder = String(obj.key || '').split('/')[0];
      const catMatch = CATEGORIAS_GALERIA.find((c) => carpetaDesdeCat(c) === folder);
      const item = normalizarImagen({
        id: wiFirebaseUID(20),
        key: obj.key,
        url: obj.url,
        origen: 'r2',
        categoria: catMatch || 'General',
        pesoKb: Math.max(1, Math.round((obj.size || 60000) / 1024)),
        dimensiones: 'WebP R2',
        fecha: obj.uploaded ? String(obj.uploaded).slice(0, 10).replace(/-/g, '/') : fechaHoy(),
        creado: obj.uploaded || Date.now(),
        actualizado: obj.uploaded || Date.now()
      });
      mapa.set(item.id, item);
    }
  }

  const final = guardarLocal([...mapa.values()]);
  await escribirMapaCompleto(final).catch(() => {});
  return { lista: final, r2Ok: resR2.status === 'fulfilled' };
}
