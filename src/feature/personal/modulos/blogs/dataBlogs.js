// src/feature/personal/modulos/blogs/dataBlogs.js
// 📰 Capa Canónica de Blogs (blogs/{uid20} + blogs/ajustes) — 15 campos limpios, solo Markdown
import blogsSemilla from '@semillas/blogs.json';
import { configurar } from '@semillas/configurar.js';
import { datosApp } from '@feature/personal/modulos/app/dataApp.js';
import { datosTours } from '@feature/personal/modulos/productos/dataProductos.js';
import { slugifyBlog } from '@feature/blog/lib/procesarmd.js';
import { LISTA_IDIOMAS } from '@idioma';
import { wiFirebaseUID } from '@widev/firebaseuid.js';
import { Notificacion } from '@widev/mensajes.js';
import { getls, savels } from '@widev/storage.js';
import { loadDb } from '@feature/auth/firebaseLoader.js';
import { activarSmartDock, actualizarCentral, eliminarCentral } from '@core/servicios/actualizar.js';

export const COLECCION_BLOGS = 'blogs';
export const DOC_AJUSTES_BLOG = 'ajustes';
export const STORAGE_KEY_BLOGS = 'tw_blogs_cache';
export const STORAGE_KEY_BLOGS_AJUSTES = 'tw_blogs_ajustes_cache';
export const EVENTO_BLOGS_ACTUALIZADO = 'wi:blogs-actualizado';
export const EVENTO_BLOGS_AJUSTES = 'wi:blogs-ajustes-actualizado';
export const IDIOMAS_BLOG = LISTA_IDIOMAS;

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
  autorDefecto: 'Wilder Taype',
  categoriaDefecto: CATEGORIAS_BLOG[0],
  ctaActivo: true,
  ctaUrl: `https://wa.me/${datosApp?.contacto?.whatsapp || configurar.rutas.contacto}`,
  ctaIdiomas: {
    es: {
      titulo: '¿Listo para vivir el Sunset en Huacachina?',
      subtitulo: 'Reserva directo sin comisiones: buggy 4x4, sandboard pro, fotos HD y fogata.',
      btn: 'Reservar por WhatsApp'
    },
    en: {
      titulo: 'Ready to experience Huacachina Sunset?',
      subtitulo: 'Book direct with zero fees: 4x4 dune buggy, pro sandboard, free HD photos & bonfire.',
      btn: 'Book via WhatsApp'
    },
    pt: {
      titulo: 'Pronto para viver o Sunset em Huacachina?',
      subtitulo: 'Reserve direto sem taxas: buggy 4x4, sandboard pro, fotos HD e fogueira.',
      btn: 'Reservar pelo WhatsApp'
    }
  }
};

export const fechaHoyBlog = () => {
  const d = new Date();
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
};

const toArr = (v) =>
  Array.isArray(v)
    ? v.map((x) => String(x || '').trim()).filter(Boolean)
    : typeof v === 'string'
      ? v.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

const toMs = (v, fb = Date.now()) => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v?.toMillis === 'function') return v.toMillis();
  if (typeof v?.seconds === 'number') return v.seconds * 1000;
  return fb;
};

/** Normaliza un artículo a exactamente 15 campos limpios (+ timestamps) sin duplicados HTML/topImg. */
export function normalizarBlog(raw = {}) {
  const ahora = Date.now();
  const id = String(raw.id || raw.docId || '').trim().length >= 10 ? String(raw.id || raw.docId).trim() : wiFirebaseUID(20);
  const lang = LISTA_IDIOMAS.some((l) => l.code === raw.lang) ? raw.lang : 'es';
  const langId = String(raw.langId || '').trim().length >= 10 ? String(raw.langId).trim() : wiFirebaseUID(20);
  const titulo = String(raw.titulo || '').trim();
  const slug = slugifyBlog(raw.slug || titulo || `post-${id.slice(0, 6)}`);
  const postIdNum = Number(raw.postId || 0);

  return {
    id,
    postId: Number.isFinite(postIdNum) && postIdNum >= 10001 ? Math.trunc(postIdNum) : 10001,
    lang,
    langId,
    titulo,
    slug,
    descripcion: String(raw.descripcion || raw.resumen || '').trim(),
    keywords: toArr(raw.keywords),
    md: String(raw.md || raw.contenidoMD || '').trim(),
    imagen: String(raw.imagen || raw.imagenTop || '/repowii/02_sandboard_en_accion.webp').trim(),
    categoria: String(raw.categoria || CATEGORIAS_BLOG[0]).trim(),
    tags: toArr(raw.tags),
    autor: String(raw.autor || AJUSTES_BLOG_SEED.autorDefecto).trim(),
    fecha: String(raw.fecha || raw.publicado || fechaHoyBlog()).replace(/-/g, '/'),
    estado: raw.estado === 'publicado' ? 'publicado' : 'borrador',
    pin: Boolean(raw.pin),
    creado: toMs(raw.creado, ahora),
    actualizado: toMs(raw.actualizado, ahora)
  };
}

export function normalizarAjustesBlog(raw = {}) {
  const base = AJUSTES_BLOG_SEED;
  const ctaIdiomas = { ...base.ctaIdiomas };
  if (raw.ctaIdiomas && typeof raw.ctaIdiomas === 'object') {
    for (const [k, v] of Object.entries(raw.ctaIdiomas)) {
      if (v && typeof v === 'object') {
        ctaIdiomas[k] = {
          titulo: String(v.titulo || '').trim(),
          subtitulo: String(v.subtitulo || '').trim(),
          btn: String(v.btn || '').trim()
        };
      }
    }
  }
  return {
    autorDefecto: String(raw.autorDefecto || base.autorDefecto).trim(),
    categoriaDefecto: String(raw.categoriaDefecto || base.categoriaDefecto).trim(),
    ctaActivo: raw.ctaActivo !== undefined ? Boolean(raw.ctaActivo) : base.ctaActivo,
    ctaUrl: String(raw.ctaUrl || base.ctaUrl).trim(),
    ctaIdiomas
  };
}

export function ordenarBlogs(lista = []) {
  return [...(lista || [])].sort((a, b) => {
    if (Boolean(a.pin) !== Boolean(b.pin)) return a.pin ? -1 : 1;
    return (Number(b.postId) || 0) - (Number(a.postId) || 0);
  });
}

export function obtenerBlogsLocal() {
  const cache = getls(STORAGE_KEY_BLOGS);
  const src = Array.isArray(cache) && cache.length ? cache : Object.values(blogsSemilla || {});
  return ordenarBlogs(src.map(normalizarBlog));
}

export function obtenerAjustesBlogLocal() {
  const cache = getls(STORAGE_KEY_BLOGS_AJUSTES);
  return normalizarAjustesBlog(cache && typeof cache === 'object' ? cache : AJUSTES_BLOG_SEED);
}

export function siguientePostId(lista = obtenerBlogsLocal()) {
  const max = (lista || []).reduce((m, b) => Math.max(m, Number(b.postId) || 10000), 10000);
  return max + 1;
}

export function validarPostIdBlog(postId, docActualId = '', lista = obtenerBlogsLocal()) {
  const num = parseInt(String(postId || '').trim(), 10);
  if (!Number.isFinite(num) || num < 10001) {
    return { ok: false, num: 0, msg: 'Usa un número entero desde 10001.' };
  }
  const choque = lista.find((b) => Number(b.postId) === num && b.id !== docActualId);
  if (choque) {
    return { ok: false, num, msg: `#${num} ya está en uso por "${choque.titulo}" (${choque.lang.toUpperCase()}).` };
  }
  return { ok: true, num, msg: `Post ID #${num} disponible` };
}

const RUTAS_RESERVADAS = new Set([
  'blog', 'login', 'personal', 'cliente', 'nosotros', 'contacto', 'feedback', 'privacidad', 'terminos', 'cookies', 'api'
]);

export function validarSlugBlog(rawSlug, lang = 'es', docActualId = '', lista = obtenerBlogsLocal()) {
  const clean = slugifyBlog(rawSlug);
  if (clean.length < 4) return { ok: false, slug: clean, msg: 'Mínimo 4 caracteres para el slug.' };
  if (RUTAS_RESERVADAS.has(clean)) return { ok: false, slug: clean, msg: `"${clean}" es una ruta reservada del sistema.` };
  const tourChoque = (datosTours || []).find((t) => String(t?.slug || '').toLowerCase() === clean);
  if (tourChoque) return { ok: false, slug: clean, msg: `Colisiona con el tour "/${clean}".` };
  const postChoque = lista.find((b) => b.slug === clean && b.lang === lang && b.id !== docActualId);
  if (postChoque) return { ok: false, slug: clean, msg: `Ya existe en ${lang.toUpperCase()} (#${postChoque.postId}).` };
  return { ok: true, slug: clean, msg: `Disponible: /${lang === 'es' ? '' : `${lang}/`}${clean}/` };
}

export async function sincronizarBlogsFirestore(forzar = false) {
  const lastTs = Number(getls(TS_BLOGS) || 0);
  if (!forzar && Date.now() - lastTs < CACHE_TTL_MS && Array.isArray(getls(STORAGE_KEY_BLOGS))) {
    return { blogs: obtenerBlogsLocal(), ajustes: obtenerAjustesBlogLocal(), origen: 'cache' };
  }
  const { db, collection, getDocs, doc, getDoc } = await loadDb();
  const [snapList, snapAj] = await Promise.all([
    getDocs(collection(db, COLECCION_BLOGS)),
    getDoc(doc(db, COLECCION_BLOGS, DOC_AJUSTES_BLOG))
  ]);

  const docs = [];
  snapList.forEach((d) => {
    if (d.id !== DOC_AJUSTES_BLOG) docs.push(normalizarBlog({ ...d.data(), id: d.id }));
  });
  const blogs = ordenarBlogs(docs.length ? docs : Object.values(blogsSemilla || {}).map(normalizarBlog));
  const ajustes = normalizarAjustesBlog(snapAj.exists() ? snapAj.data() : AJUSTES_BLOG_SEED);

  savels(STORAGE_KEY_BLOGS, blogs, null);
  savels(TS_BLOGS, Date.now(), null);
  savels(STORAGE_KEY_BLOGS_AJUSTES, ajustes, null);
  savels(TS_AJUSTES, Date.now(), null);
  return { blogs, ajustes, origen: 'firestore' };
}

export async function guardarBlog(datos, { redeploy = true } = {}) {
  const norm = normalizarBlog({ ...datos, actualizado: Date.now() });
  const actual = obtenerBlogsLocal();
  const idx = actual.findIndex((b) => b.id === norm.id);
  const siguiente = ordenarBlogs(idx >= 0 ? actual.map((b) => (b.id === norm.id ? norm : b)) : [norm, ...actual]);

  return actualizarCentral({
    modulo: 'blogs',
    coleccion: COLECCION_BLOGS,
    docId: norm.id,
    storageKey: STORAGE_KEY_BLOGS,
    evento: EVENTO_BLOGS_ACTUALIZADO,
    datos: norm,
    listaStorage: siguiente,
    redeploy,
    reemplazar: true,
    forzarWrite: true,
    mensajeExito: `Artículo #${norm.postId} guardado.`
  });
}

/** Guarda múltiples artículos traducidos en una sola escritura batch a caché + Firestore. */
export async function guardarLoteBlogs(listaNuevos = [], { redeploy = true } = {}) {
  const ahora = Date.now();
  const normList = (listaNuevos || []).map((b) => normalizarBlog({ ...b, actualizado: ahora }));
  if (!normList.length) return { ok: false, guardados: [] };

  const mapa = new Map(obtenerBlogsLocal().map((b) => [b.id, b]));
  for (const item of normList) mapa.set(item.id, item);
  const siguiente = ordenarBlogs([...mapa.values()]);

  savels(STORAGE_KEY_BLOGS, siguiente, null);
  savels(TS_BLOGS, Date.now(), null);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENTO_BLOGS_ACTUALIZADO, { detail: siguiente }));
  }
  Notificacion(`${normList.length} ${normList.length === 1 ? 'idioma guardado' : 'idiomas guardados'} al instante.`, 'success');
  if (redeploy) activarSmartDock({ motivo: 'blogs' });

  try {
    const { db, doc, writeBatch, serverTimestamp } = await loadDb();
    const u = getls('wismile');
    const batch = writeBatch(db);
    for (const item of normList) {
      batch.set(doc(db, COLECCION_BLOGS, item.id), { ...item, userId: u?.uid || '', actualizado: serverTimestamp() });
    }
    await batch.commit();
    return { ok: true, guardados: normList };
  } catch (err) {
    console.error('[guardarLoteBlogs]', err);
    Notificacion('Guardado local activo. Error al sincronizar lote en Firestore.', 'warning');
    return { ok: false, error: err, guardados: normList };
  }
}

export async function eliminarBlog(docId, { redeploy = true } = {}) {
  const siguiente = obtenerBlogsLocal().filter((b) => b.id !== docId);
  return eliminarCentral({
    modulo: 'blogs',
    coleccion: COLECCION_BLOGS,
    docId,
    storageKey: STORAGE_KEY_BLOGS,
    evento: EVENTO_BLOGS_ACTUALIZADO,
    listaStorage: siguiente,
    redeploy,
    mensajeExito: 'Artículo eliminado.'
  });
}

export async function guardarAjustesBlog(raw, { redeploy = true } = {}) {
  const ajustes = normalizarAjustesBlog(raw);
  return actualizarCentral({
    modulo: 'blogs-ajustes',
    coleccion: COLECCION_BLOGS,
    docId: DOC_AJUSTES_BLOG,
    storageKey: STORAGE_KEY_BLOGS_AJUSTES,
    evento: EVENTO_BLOGS_AJUSTES,
    datos: ajustes,
    redeploy,
    reemplazar: true,
    forzarWrite: true,
    mensajeExito: 'Ajustes del blog guardados.'
  });
}
