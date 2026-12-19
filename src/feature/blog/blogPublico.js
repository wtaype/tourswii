// src/feature/blog/blogPublico.js
// Lector SSG ultra-ligero para páginas públicas de Blog (0 KB código admin / Firebase)

import { AJUSTES_BLOG_DEF, blogsSemillaLista, normalizarAjustesBlogDto, normalizarBlogDto } from '@semillas/tablas/blogsTabla.js';
import { leerBlogsBuild } from '@servicios/apiPublic.js';
import { buildRuta } from '@idioma';
import { countWords } from './lib/procesarmd.js';

const _apiBuild = await leerBlogsBuild();
const _rawBlogs = Array.isArray(_apiBuild?.blogs) && _apiBuild.blogs.length
  ? _apiBuild.blogs
  : blogsSemillaLista();

export const datosBlogsPublicos = _rawBlogs
  .map((b) => normalizarBlogDto(b, Number(b.id) || 20001))
  .filter((b) => (import.meta.env.DEV || b.activo) && b.slug)
  .map((b) => ({
    ...b,
    lecturaMin: countWords(b.md).min
  }))
  .sort((a, b) => {
    if (a.pin !== b.pin) return a.pin ? -1 : 1;
    return b.id - a.id;
  });

export const datosBlogsAjustes = _apiBuild?.ajustes
  ? normalizarAjustesBlogDto(_apiBuild.ajustes)
  : AJUSTES_BLOG_DEF;

/** @param {any} post @param {string} [siteUrl] @returns {{ code: string; slug: string; titulo: string; path: string; href: string }[]} */
export function obtenerBlogAlternativas(post, siteUrl = '') {
  if (!post?.langId) return [];
  return datosBlogsPublicos
    .filter((b) => b.langId === post.langId)
    .map((b) => {
      const path = buildRuta(`/${b.slug}`, b.lang);
      return {
        code: b.lang,
        slug: b.slug,
        titulo: b.titulo,
        path,
        href: siteUrl ? new URL(path, siteUrl).href : path
      };
    });
}

export function obtenerBlogsRelacionados(post, limit = 3) {
  if (!post) return [];
  const delIdioma = datosBlogsPublicos.filter((b) => b.id !== post.id && b.lang === post.lang);
  const mismaCat = delIdioma.filter((b) => b.categoria && b.categoria === post.categoria);
  const resto = delIdioma.filter((b) => b.categoria !== post.categoria);
  return [...mismaCat, ...resto].slice(0, limit);
}

export function obtenerBlogsUltimos(post, limit = 5) {
  if (!post) return [];
  const delIdioma = datosBlogsPublicos.filter((b) => b.id !== post.id && b.lang === post.lang);
  const fuente = delIdioma.length ? delIdioma : datosBlogsPublicos.filter((b) => b.id !== post.id);
  return [...fuente]
    .sort((a, b) => {
      const d = String(b.fecha || '').localeCompare(String(a.fecha || ''));
      return d !== 0 ? d : b.id - a.id;
    })
    .slice(0, limit);
}

export const urlBlog = (post) => buildRuta(`/${post.slug}`, post.lang || 'es');
