// src/feature/personal/modulos/blogs/blogs.js
// 📰 Orquestador del Módulo /personal/blogs — Subfase 5.1
import { Notificacion } from '@widev/mensajes.js';
import { wiSpin } from '@widev/spin.js';
import '@widev/witip.js';
import { wiGaleria } from '@widev/galeria.js';
import {
  EVENTO_BLOGS_ACTUALIZADO,
  IDIOMAS_BLOG,
  guardarAjustesBlog,
  obtenerAjustesBlogLocal,
  obtenerBlogsLocal,
  sincronizarBlogsFirestore
} from './dataBlogs.js';
import { createEditorController } from './blogsEditor.js';
import { createTablaController } from './blogsTabla.js';

const $ = (id) => document.getElementById(id);

export function inicializarBlogs() {
  const root = $('blModuloRoot');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  let tabActual = 'redactor';
  let ajustesState = obtenerAjustesBlogLocal();
  let ajLang = 'es';

  const syncUrl = (tab = tabActual, postId = null) => {
    const base = location.pathname;
    const pid = Number(postId ?? ($('blDocId')?.value ? $('blPostId')?.value : 0));
    const next = tab === 'publicaciones'
      ? `${base}?Tab=publicaciones`
      : tab === 'ajustes'
        ? `${base}?Tab=ajustes`
        : pid > 0
          ? `${base}?postId=${pid}`
          : base;
    if (`${location.pathname}${location.search}` !== next) history.replaceState(null, '', next);
  };

  const setTab = (raw = 'redactor', { pushUrl = true } = {}) => {
    const tab = raw === 'lista' ? 'publicaciones' : raw;
    tabActual = tab;
    document.querySelectorAll('[data-bl-tab]').forEach((b) => {
      const on = b.getAttribute('data-bl-tab') === tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
    });
    if ($('blPanelRedactor')) $('blPanelRedactor').hidden = tab !== 'redactor';
    if ($('blPanelLista')) $('blPanelLista').hidden = tab !== 'publicaciones';
    if ($('blPanelAjustes')) $('blPanelAjustes').hidden = tab !== 'ajustes';
    if (pushUrl) syncUrl(tab);
  };

  let tablaCtrl = null;
  const editorCtrl = createEditorController({
    onSaved: () => tablaCtrl?.renderTabla(),
    onSelectTab: setTab,
    onPostChange: (postId) => syncUrl('redactor', postId)
  });

  tablaCtrl = createTablaController({
    onEditPost: (post) => {
      editorCtrl.cargarPost(post);
      setTab('redactor');
    }
  });

  // ── Ajustes CTA Tab ──
  const syncPreviewCTA = () => {
    const tit = ($('blAjCtaTit') instanceof HTMLInputElement ? $('blAjCtaTit').value : '') || '';
    const sub = ($('blAjCtaSub') instanceof HTMLInputElement ? $('blAjCtaSub').value : '') || '';
    const btn = ($('blAjCtaBtn') instanceof HTMLInputElement ? $('blAjCtaBtn').value : '') || '';
    if ($('blAjPrevTit')) $('blAjPrevTit').textContent = tit || 'Título CTA';
    if ($('blAjPrevSub')) $('blAjPrevSub').textContent = sub || 'Subtítulo CTA';
    if ($('blAjPrevBtn')) $('blAjPrevBtn').textContent = btn || 'Reservar';
  };

  const flushAjIdiomaActual = () => {
    ajustesState.ctaIdiomas[ajLang] = {
      titulo: ($('blAjCtaTit') instanceof HTMLInputElement ? $('blAjCtaTit').value : '').trim(),
      subtitulo: ($('blAjCtaSub') instanceof HTMLInputElement ? $('blAjCtaSub').value : '').trim(),
      btn: ($('blAjCtaBtn') instanceof HTMLInputElement ? $('blAjCtaBtn').value : '').trim()
    };
  };

  const pintarAjustesUI = () => {
    if ($('blAjAutor') instanceof HTMLInputElement) $('blAjAutor').value = ajustesState.autorDefecto || '';
    if ($('blAjCat') instanceof HTMLInputElement) $('blAjCat').value = ajustesState.categoriaDefecto || '';
    if ($('blAjCtaActivo') instanceof HTMLInputElement) $('blAjCtaActivo').checked = Boolean(ajustesState.ctaActivo);
    if ($('blAjCtaUrl') instanceof HTMLInputElement) $('blAjCtaUrl').value = ajustesState.ctaUrl || '';

    const langObj = ajustesState.ctaIdiomas?.[ajLang] || {};
    if ($('blAjCtaTit') instanceof HTMLInputElement) $('blAjCtaTit').value = langObj.titulo || '';
    if ($('blAjCtaSub') instanceof HTMLInputElement) $('blAjCtaSub').value = langObj.subtitulo || '';
    if ($('blAjCtaBtn') instanceof HTMLInputElement) $('blAjCtaBtn').value = langObj.btn || '';
    document.querySelectorAll('[data-aj-lang]').forEach((b) =>
      b.classList.toggle('is-on', b.getAttribute('data-aj-lang') === ajLang)
    );
    syncPreviewCTA();
  };

  $('blAjLangPills')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-aj-lang]') : null;
    if (!b) return;
    flushAjIdiomaActual();
    ajLang = b.getAttribute('data-aj-lang') || 'es';
    pintarAjustesUI();
  });

  ['blAjCtaTit', 'blAjCtaSub', 'blAjCtaBtn'].forEach((id) => $(id)?.addEventListener('input', syncPreviewCTA));

  $('blAjTradIA')?.addEventListener('click', async () => {
    flushAjIdiomaActual();
    const origen = ajustesState.ctaIdiomas?.es;
    if (!origen?.titulo || !origen?.btn) return Notificacion('Completa el banner en Español [ES] primero.', 'warning');
    const btn = $('blAjTradIA');
    wiSpin(btn, true, 'Traduciendo...');
    try {
      const { traducirCtaBlogIA } = await import('@core/servicios/traductor.js');
      const destinos = IDIOMAS_BLOG.map((l) => l.code).filter((c) => c !== 'es');
      const lote = await traducirCtaBlogIA(origen, destinos);
      ajustesState.ctaIdiomas = { ...ajustesState.ctaIdiomas, ...lote };
      pintarAjustesUI();
      Notificacion('Banner traducido a los 9 idiomas con IA.', 'success');
    } catch (err) {
      Notificacion(err?.message || 'Error al traducir banner.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  const guardarAj = async () => {
    flushAjIdiomaActual();
    const btn = $('blAjGuardar');
    wiSpin(btn, true, 'Guardando...');
    try {
      ajustesState = {
        autorDefecto: ($('blAjAutor') instanceof HTMLInputElement ? $('blAjAutor').value : '').trim(),
        categoriaDefecto: ($('blAjCat') instanceof HTMLInputElement ? $('blAjCat').value : '').trim(),
        ctaActivo: $('blAjCtaActivo') instanceof HTMLInputElement ? $('blAjCtaActivo').checked : true,
        ctaUrl: ($('blAjCtaUrl') instanceof HTMLInputElement ? $('blAjCtaUrl').value : '').trim(),
        ctaIdiomas: ajustesState.ctaIdiomas
      };
      await guardarAjustesBlog(ajustesState, { redeploy: true });
    } finally {
      wiSpin(btn, false);
    }
  };

  $('blPanelAjustes')?.addEventListener('submit', (e) => { e.preventDefault(); guardarAj(); });
  document.querySelectorAll('[data-bl-tab]').forEach((b) =>
    b.addEventListener('click', () => setTab(b.getAttribute('data-bl-tab') || 'redactor'))
  );

  window.addEventListener('wi:guardar-modulo', (e) => {
    if (e?.detail !== 'blogs') return;
    if (tabActual === 'redactor') editorCtrl.guardarActual();
    else if (tabActual === 'ajustes') guardarAj();
  });

  window.addEventListener(EVENTO_BLOGS_ACTUALIZADO, () => {
    tablaCtrl.renderTabla();
    editorCtrl.refreshClusterUI();
  });

  // Lectura inicial desde URL (?Tab=publicaciones|ajustes o ?postId=10001) + galería HD + sync silencioso
  const qs = new URLSearchParams(location.search);
  const qPost = Number(qs.get('postId') || 0);
  const qTab = String(qs.get('Tab') || qs.get('tab') || '').toLowerCase();
  const hitInit = qPost > 0 ? obtenerBlogsLocal().find((b) => Number(b.postId) === qPost) : null;

  editorCtrl.cargarPost(hitInit || null, { pushUrl: false });
  setTab(qTab === 'publicaciones' || qTab === 'ajustes' ? qTab : 'redactor', { pushUrl: false });
  tablaCtrl.renderTabla();
  pintarAjustesUI();
  wiGaleria('#blPreview img.wi_img_clickable, #blImgPrev', { altFallback: 'Imagen del artículo' });

  sincronizarBlogsFirestore(false)
    .then((res) => {
      if (res?.origen === 'firestore') {
        ajustesState = res.ajustes;
        tablaCtrl.renderTabla();
        pintarAjustesUI();
        if (qPost > 0 && !hitInit) {
          const hitFs = res.blogs.find((b) => Number(b.postId) === qPost);
          if (hitFs) editorCtrl.cargarPost(hitFs, { pushUrl: false });
        }
      }
    })
    .catch(() => {});
}

export default inicializarBlogs;
