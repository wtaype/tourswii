// src/feature/personal/modulos/blogs/dataBlogs.js
// Capa Canónica de Blogs en Cloudflare D1 (`blogs 20001+` INTEGER + `blogsAjustes` — 0 Firestore)

import { configurar } from '@semillas/configurar.js';
import {
  BASE_BLOG_ID,
  AJUSTES_BLOG_DEF,
  blogsSemillaLista,
  normalizarBlogDto,
  normalizarAjustesBlogDto
} from '@semillas/tablas/blogsTabla.js';
import { datosApp } from '@feature/personal/modulos/app/dataApp.js';
import { datosTours } from '@feature/personal/modulos/productos/dataProductos.js';
import { slugifyBlog } from '@feature/blog/lib/procesarmd.js';
import { LISTA_IDIOMAS } from '@idioma';
import { Notificacion } from '@widev/mensajes.js';
import { getls, savels } from '@widev/storage.js';
import { obtenerHeadersGestor } from '@servicios/firebase.js';
import { activarSmartDock, actualizarCentral, eliminarCentral } from '@core/servicios/actualizar.js';

export const COLECCION_BLOGS = 'blogs';
export const DOC_AJUSTES_BLOG = 'principal';
export const STORAGE_KEY_BLOGS = 'tw_blogs_cache';
export const STORAGE_KEY_BLOGS_AJUSTES = 'tw_blogs_ajustes_cache';
export const EVENTO_BLOGS_ACTUALIZADO = 'wi:blogs-actualizado';
export const EVENTO_BLOGS_AJUSTES = 'wi:blogs-ajustes-actualizado';
export const IDIOMAS_BLOG = LISTA_IDIOMAS;
export { BASE_BLOG_ID };

const CACHE_TTL_MS = 10 * 60 * 1000;
const TS_BLOGS = `${STORAGE_KEY_BLOGS}_ts`;
const TS_AJUSTES = `${STORAGE_KEY_BLOGS_AJUSTES}_ts`;

export const CATEGORIAS_BLOG = [
  'Técnica Pro',
  'Fotografía Sunset',
  'Guías de Ica',
  'Seguridad',
  'Aventura & Glamping'
];

export const AJUSTES_BLOG_SEED = {
  ...AJUSTES_BLOG_DEF,
  ctaUrl: `https://wa.me/${datosApp?.contacto?.whatsapp || configurar.rutas.contacto}`
};

export const fechaHoyBlog = () => new Date().toISOString().slice(0, 10);

export function normalizarBlog(raw = {}) {
  const baseId = Number(raw.id ?? raw.postId ?? raw.docId ?? 0);
  const idVal = Number.isInteger(baseId) && baseId >= BASE_BLOG_ID ? baseId : BASE_BLOG_ID;
  const dto = normalizarBlogDto({ ...raw, id: idVal, postId: idVal, slug: slugifyBlog(raw.slug || raw.titulo || `post-${idVal}`) }, idVal);
  return { ...dto, id: String(dto.id), postId: dto.id };
}

export const normalizarAjustesBlog = (raw = {}) => normalizarAjustesBlogDto(raw);

export function ordenarBlogs(lista = []) {
  return [...(lista || [])].sort((a, b) => {
    if (Boolean(a.pin) !== Boolean(b.pin)) return a.pin ? -1 : 1;
    return (Number(b.postId || b.id) || 0) - (Number(a.postId || a.id) || 0);
  });
}

export function combinarSemillasBlogs(lista = []) {
  const base = Array.isArray(lista) ? [...lista] : [];
  const ids = new Set(base.map((b) => String(b.postId || b.id)));
  const slugs = new Set(base.map((b) => `${b.lang}:${b.slug}`));
  for (const s of blogsSemillaLista()) {
    const n = normalizarBlog({ ...s, actualizado: '' });
    if (!ids.has(String(n.postId)) && !slugs.has(`${n.lang}:${n.slug}`)) base.push(n);
  }
  return ordenarBlogs(base);
}

export function obtenerBlogsLocal() {
  const cache = getls(STORAGE_KEY_BLOGS);
  const src = Array.isArray(cache) && cache.length ? cache : blogsSemillaLista();
  return ordenarBlogs(src.map(normalizarBlog));
}

export function obtenerAjustesBlogLocal() {
  const cache = getls(STORAGE_KEY_BLOGS_AJUSTES);
  return normalizarAjustesBlog(cache && typeof cache === 'object' ? cache : AJUSTES_BLOG_SEED);
}

export function siguientePostId(lista = obtenerBlogsLocal()) {
  const max = (lista || []).reduce((m, b) => Math.max(m, Number(b.postId || b.id) || BASE_BLOG_ID - 1), BASE_BLOG_ID - 1);
  return max + 1;
}

export function validarPostIdBlog(postId, docActualId = '', lista = obtenerBlogsLocal()) {
  const num = parseInt(String(postId || '').trim(), 10);
  if (!Number.isFinite(num) || num < BASE_BLOG_ID) {
    return { ok: false, num: 0, msg: `Usa un número entero desde ${BASE_BLOG_ID}.` };
  }
  const choque = lista.find((b) => Number(b.postId) === num && String(b.id) !== String(docActualId));
  if (choque) {
    return { ok: false, num, msg: `#${num} ya está en uso por "${choque.titulo}" (${choque.lang.toUpperCase()}).` };
  }
  return { ok: true, num, msg: `Post ID #${num} disponible` };
}

const RUTAS_RESERVADAS = new Set([
  'blog', 'reservar', 'login', 'personal', 'cliente', 'nosotros', 'contacto', 'feedback', 'privacidad', 'terminos', 'cookies', 'api', 'media'
]);

export function validarSlugBlog(rawSlug, lang = 'es', docActualId = '', lista = obtenerBlogsLocal()) {
  const clean = slugifyBlog(rawSlug);
  if (clean.length < 4) return { ok: false, slug: clean, msg: 'Mínimo 4 caracteres para el slug.' };
  if (RUTAS_RESERVADAS.has(clean)) return { ok: false, slug: clean, msg: `"${clean}" es una ruta reservada del sistema.` };
  const tourChoque = (datosTours || []).find((t) => String(t?.slug || '').toLowerCase() === clean);
  if (tourChoque) return { ok: false, slug: clean, msg: `Colisiona con el tour "/${clean}".` };
  const postChoque = lista.find((b) => b.slug === clean && b.lang === lang && String(b.id) !== String(docActualId));
  if (postChoque) return { ok: false, slug: clean, msg: `Ya existe en ${lang.toUpperCase()} (#${postChoque.postId}).` };
  return { ok: true, slug: clean, msg: `Disponible: /${lang === 'es' ? '' : `${lang}/`}${clean}/` };
}

async function reqBlogsApi(path, method = 'GET', body = undefined) {
  const headers = await obtenerHeadersGestor(true);
  if (!headers) throw new Error('Sesión de gestor no disponible.');
  const res = await fetch(path, { method, headers, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || out.ok === false) throw new Error(out.error || `Error D1 (${res.status})`);
  return out;
}

export async function sincronizarBlogsD1(forzar = false) {
  const lastTs = Number(getls(TS_BLOGS) || 0);
  if (!forzar && Date.now() - lastTs < CACHE_TTL_MS && Array.isArray(getls(STORAGE_KEY_BLOGS))) {
    return { blogs: obtenerBlogsLocal(), ajustes: obtenerAjustesBlogLocal(), origen: 'cache' };
  }
  const data = await reqBlogsApi('/api/gestor/blogs');
  const blogs = combinarSemillasBlogs((data.blogs || []).map(normalizarBlog));
  const ajustes = normalizarAjustesBlog(data.ajustes || AJUSTES_BLOG_SEED);

  savels(STORAGE_KEY_BLOGS, blogs, null);
  savels(TS_BLOGS, Date.now(), null);
  savels(STORAGE_KEY_BLOGS_AJUSTES, ajustes, null);
  savels(TS_AJUSTES, Date.now(), null);
  return { blogs, ajustes, origen: data.enD1 ? 'd1' : 'semilla' };
}

export async function guardarBlog(datos, { redeploy = true } = {}) {
  const numId = Math.trunc(Number(datos.postId || datos.id || 0));
  const finalId = Number.isInteger(numId) && numId >= BASE_BLOG_ID ? numId : siguientePostId();
  const norm = normalizarBlog({ ...datos, id: finalId, postId: finalId, actualizado: new Date().toISOString() });
  const actual = obtenerBlogsLocal();
  const idx = actual.findIndex((b) => String(b.id) === String(norm.id));
  const siguiente = ordenarBlogs(idx >= 0 ? actual.map((b) => (String(b.id) === String(norm.id) ? norm : b)) : [norm, ...actual]);

  return actualizarCentral({
    modulo: 'blogs',
    coleccion: 'blogs',
    docId: norm.id,
    storageKey: STORAGE_KEY_BLOGS,
    evento: EVENTO_BLOGS_ACTUALIZADO,
    datos: { ...norm, id: Number(norm.id) },
    listaStorage: siguiente,
    redeploy,
    reemplazar: true,
    forzarWrite: true,
    mensajeExito: `Artículo #${norm.postId} guardado en D1.`
  });
}

/** Guarda múltiples artículos traducidos en un solo batch D1. */
export async function guardarLoteBlogs(listaNuevos = [], { redeploy = true } = {}) {
  const normList = (listaNuevos || []).map((b) => normalizarBlog(b));
  if (!normList.length) return { ok: false, guardados: [] };

  const mapa = new Map(obtenerBlogsLocal().map((b) => [String(b.id), b]));
  for (const item of normList) mapa.set(String(item.id), item);
  const siguiente = ordenarBlogs([...mapa.values()]);

  savels(STORAGE_KEY_BLOGS, siguiente, null);
  savels(TS_BLOGS, Date.now(), null);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENTO_BLOGS_ACTUALIZADO, { detail: siguiente }));
  }
  Notificacion(`${normList.length} ${normList.length === 1 ? 'idioma guardado' : 'idiomas guardados'} al instante.`, 'success');
  if (redeploy) activarSmartDock({ motivo: 'blogs' });

  try {
    const out = await reqBlogsApi('/api/gestor/blogs', 'POST', {
      lote: normList.map((b) => ({ ...b, id: Number(b.postId || b.id) }))
    });
    const guardados = (out.blogs || normList).map(normalizarBlog);
    const merged = new Map(obtenerBlogsLocal().map((b) => [String(b.id), b]));
    for (const g of guardados) merged.set(String(g.id), g);
    const finalLista = ordenarBlogs([...merged.values()]);
    savels(STORAGE_KEY_BLOGS, finalLista, null);
    return { ok: true, guardados };
  } catch (err) {
    console.error('[guardarLoteBlogs D1]', err);
    Notificacion(`Guardado local activo. Error en D1: ${err?.message || err}`, 'warning');
    return { ok: false, error: err, guardados: normList };
  }
}

export async function eliminarBlog(docId, { redeploy = true } = {}) {
  const siguiente = obtenerBlogsLocal().filter((b) => String(b.id) !== String(docId));
  return eliminarCentral({
    modulo: 'blogs',
    coleccion: 'blogs',
    docId: String(docId),
    storageKey: STORAGE_KEY_BLOGS,
    evento: EVENTO_BLOGS_ACTUALIZADO,
    listaStorage: siguiente,
    redeploy,
    mensajeExito: 'Artículo eliminado de D1.'
  });
}

export async function guardarAjustesBlog(raw, { redeploy = true } = {}) {
  const ajustes = normalizarAjustesBlog(raw);
  return actualizarCentral({
    modulo: 'blogs-ajustes',
    coleccion: 'blogs-ajustes',
    docId: DOC_AJUSTES_BLOG,
    storageKey: STORAGE_KEY_BLOGS_AJUSTES,
    evento: EVENTO_BLOGS_AJUSTES,
    datos: ajustes,
    redeploy,
    reemplazar: true,
    forzarWrite: true,
    mensajeExito: 'Ajustes del blog guardados en D1.'
  });
}
