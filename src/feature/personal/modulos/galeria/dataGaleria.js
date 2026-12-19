// src/feature/personal/modulos/galeria/dataGaleria.js
// Capa Canónica de Galería en Cloudflare D1 (`galeria 40001+` INTEGER + R2 env.MEDIA — 0 Firestore)

import {
  BASE_GALERIA_ID,
  galeriaSemillaLista,
  normalizarImagenDto
} from '@semillas/tablas/galeriaTabla.js';
import { eliminarObjetoR2, listarObjetosR2, subirImagenR2 } from '@core/servicios/r2Storage.js';
import { getls, savels } from '@widev/storage.js';
import { obtenerHeadersGestor } from '@servicios/firebase.js';

export const COLECCION_GALERIA = 'galeria';
export const STORAGE_KEY_GALERIA = 'tw_galeria_cache';
export const EVENTO_GALERIA_ACTUALIZADA = 'wi:galeria-actualizado';
export const CATEGORIAS_GALERIA = ['Sandboard', 'Bodyboard', 'Sunset & Fogata', 'Equipo', 'Branding', 'General'];
export { BASE_GALERIA_ID };

const TS_KEY = `${STORAGE_KEY_GALERIA}_ts`;
const CACHE_TTL_MS = 10 * 60 * 1000;
const fechaHoy = () => new Date().toISOString().slice(0, 10).replace(/-/g, '/');

const carpetaDesdeCat = (cat = 'general') =>
  String(cat || 'general').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'general';

export function normalizarImagen(raw = {}, fallbackId = BASE_GALERIA_ID) {
  const dto = normalizarImagenDto(raw, fallbackId);
  return { ...dto, id: String(dto.id) };
}

export function ordenarGaleria(lista = []) {
  return [...(lista || [])].sort((a, b) => {
    if (Boolean(a.pin) !== Boolean(b.pin)) return a.pin ? -1 : 1;
    return (Number(b.id) || 0) - (Number(a.id) || 0);
  });
}

function fusionarConSemillas(remotos = []) {
  const porUrl = new Map();
  const d1Ids = new Set();
  let maxId = BASE_GALERIA_ID - 1;
  for (const raw of (Array.isArray(remotos) ? remotos : [])) {
    const n = normalizarImagen(raw);
    if (!n.url) continue;
    porUrl.set(n.url, n);
    d1Ids.add(Number(n.id));
    maxId = Math.max(maxId, Number(n.id) || 0);
  }
  for (const sem of galeriaSemillaLista()) {
    if (porUrl.has(sem.url)) continue;
    const sid = Number(sem.id);
    const idLibre = d1Ids.has(sid) ? ++maxId : sid;
    d1Ids.add(idLibre);
    maxId = Math.max(maxId, idLibre);
    porUrl.set(sem.url, normalizarImagen({ ...sem, id: idLibre, actualizado: '' }, idLibre));
  }
  return [...porUrl.values()];
}

export function obtenerGaleriaLocal() {
  const cache = getls(STORAGE_KEY_GALERIA);
  const src = Array.isArray(cache) && cache.length ? cache : [];
  return ordenarGaleria(fusionarConSemillas(src));
}

function guardarLocal(lista) {
  const ordenadas = ordenarGaleria(lista.map((g, i) => normalizarImagen(g, BASE_GALERIA_ID + i)));
  savels(STORAGE_KEY_GALERIA, ordenadas, null);
  savels(TS_KEY, Date.now(), null);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENTO_GALERIA_ACTUALIZADA, { detail: ordenadas }));
  }
  return ordenadas;
}

function upsertLocal(item) {
  const n = normalizarImagen(item);
  return guardarLocal([n, ...obtenerGaleriaLocal().filter((x) => x.url !== n.url)]);
}

async function reqGaleriaApi(path, method = 'GET', body = undefined) {
  const headers = await obtenerHeadersGestor(true);
  if (!headers) throw new Error('Sesión de gestor no disponible.');
  const res = await fetch(path, { method, headers, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || out.ok === false) throw new Error(out.error || `Error D1 (${res.status})`);
  return out;
}

export async function autoHidratarGaleria(forzar = false) {
  const lastTs = Number(getls(TS_KEY) || 0);
  if (!forzar && Date.now() - lastTs < CACHE_TTL_MS && Array.isArray(getls(STORAGE_KEY_GALERIA))) {
    return obtenerGaleriaLocal();
  }
  try {
    const data = await reqGaleriaApi('/api/gestor/galeria');
    const rem = Array.isArray(data.imagenes) ? data.imagenes : [];
    return guardarLocal(fusionarConSemillas(rem));
  } catch {
    return obtenerGaleriaLocal();
  }
}

export async function subirImagenGaleria(file, categoria = 'Sandboard') {
  const cat = String(categoria || 'Sandboard').trim() || 'Sandboard';
  const res = await subirImagenR2(file, carpetaDesdeCat(cat));
  const alt = (file.name || 'imagen').replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();
  const nextId = obtenerGaleriaLocal().reduce((m, x) => Math.max(m, Number(x.id) || BASE_GALERIA_ID - 1), BASE_GALERIA_ID - 1) + 1;
  const nuevo = normalizarImagen({
    id: nextId,
    key: res.key,
    url: res.url,
    nombre: res.key.split('/').pop(),
    alt: alt || 'Fotografía Huacachina',
    origen: 'r2',
    categoria: cat,
    pesoKb: res.pesoKb,
    dimensiones: res.dimensiones,
    pin: false,
    fecha: fechaHoy()
  }, nextId);

  upsertLocal(nuevo);
  reqGaleriaApi('/api/gestor/galeria', 'POST', { datos: { ...nuevo, id: Number(nuevo.id) } })
    .then((out) => { if (out.imagen) upsertLocal(out.imagen); })
    .catch(() => {});
  return nuevo;
}

export async function guardarImagenD1(id) {
  const item = obtenerGaleriaLocal().find((x) => String(x.id) === String(id));
  if (!item) throw new Error('Imagen no encontrada.');
  const out = await reqGaleriaApi('/api/gestor/galeria', 'POST', { datos: { ...item, id: Number(item.id) } });
  const guardada = out.imagen
    ? normalizarImagen(out.imagen)
    : normalizarImagen({ ...item, actualizado: out.actualizado || new Date().toISOString() });
  upsertLocal(guardada);
  return guardada;
}

export async function actualizarMetaImagen(id, cambios = {}) {
  const actual = obtenerGaleriaLocal();
  const idx = actual.findIndex((x) => String(x.id) === String(id));
  if (idx < 0) return null;
  const actualizado = normalizarImagen({ ...actual[idx], ...cambios, id: actual[idx].id });
  actual[idx] = actualizado;
  guardarLocal(actual);
  try {
    const out = await reqGaleriaApi('/api/gestor/galeria', 'POST', { datos: { ...actualizado, id: Number(actualizado.id) } });
    if (out.imagen) {
      upsertLocal(out.imagen);
      return normalizarImagen(out.imagen);
    }
  } catch {}
  return actualizado;
}

export async function eliminarImagenGaleria(id) {
  const actual = obtenerGaleriaLocal();
  const target = actual.find((x) => String(x.id) === String(id));
  if (!target) return { ok: false, error: 'Imagen no encontrada.' };
  if (target.origen !== 'r2') return { ok: false, error: 'Imagen fija del repositorio (/repowii/).' };

  const siguiente = guardarLocal(actual.filter((x) => String(x.id) !== String(target.id)));
  try {
    await reqGaleriaApi(`/api/gestor/galeria?id=${encodeURIComponent(target.id)}`, 'DELETE');
  } catch {
    if (target.key) await eliminarObjetoR2(target.key).catch(() => {});
  }
  return { ok: true, lista: siguiente };
}

/** Fusiona bucket R2 + D1 galeria + semilla /repowii/ sin duplicar URLs. */
export async function sincronizarGaleriaNube() {
  const [resR2, resD1] = await Promise.allSettled([
    listarObjetosR2(),
    reqGaleriaApi('/api/gestor/galeria')
  ]);

  const base = resD1.status === 'fulfilled' && Array.isArray(resD1.value?.imagenes)
    ? fusionarConSemillas(resD1.value.imagenes)
    : obtenerGaleriaLocal();
  const porUrl = new Map(base.map((x) => [x.url, x]));

  let nextId = [...porUrl.values()].reduce((m, x) => Math.max(m, Number(x.id) || BASE_GALERIA_ID - 1), BASE_GALERIA_ID - 1) + 1;
  const nuevos = [];
  if (resR2.status === 'fulfilled' && Array.isArray(resR2.value)) {
    for (const obj of resR2.value) {
      if (porUrl.has(obj.url)) continue;
      const folder = String(obj.key || '').split('/')[0];
      const catMatch = CATEGORIAS_GALERIA.find((c) => carpetaDesdeCat(c) === folder);
      const item = normalizarImagen({
        id: nextId++,
        key: obj.key,
        url: obj.url,
        origen: 'r2',
        categoria: catMatch || 'General',
        pesoKb: Math.max(1, Math.round((obj.size || 60000) / 1024)),
        dimensiones: 'WebP R2',
        fecha: obj.uploaded ? String(obj.uploaded).slice(0, 10).replace(/-/g, '/') : fechaHoy()
      });
      porUrl.set(item.url, item);
      nuevos.push(item);
    }
  }

  if (nuevos.length) {
    const out = await reqGaleriaApi('/api/gestor/galeria', 'POST', { lote: nuevos.map((n) => ({ ...n, id: Number(n.id) })) }).catch(() => null);
    if (Array.isArray(out?.imagenes)) {
      for (const r of out.imagenes) {
        const n = normalizarImagen(r);
        porUrl.set(n.url, n);
      }
    }
  }
  const finalLista = guardarLocal([...porUrl.values()]);
  return { lista: finalLista, r2Ok: resR2.status === 'fulfilled' };
}
