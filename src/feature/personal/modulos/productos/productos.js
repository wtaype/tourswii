// src/feature/personal/modulos/productos/productos.js
// 🏜️ Controlador /personal/productos ("Tours") — Grid Compacto, Pin/Activo, Ajustes WA & Modal Split

import { wiSpin } from '@widev/spin.js';
import { Notificacion } from '@widev/mensajes.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { wicopy } from '@widev/copy.js';
import { wiTip } from '@widev/witip.js';
import {
  obtenerToursLocal,
  combinarSemillasEnAdmin,
  obtenerAjustesToursLocal,
  sincronizarToursD1,
  guardarTourCentral,
  eliminarTourCentral,
  guardarAjustesToursCentral,
  EVENTO_TOURS_ACTUALIZADO,
  construirUrlWhatsAppTour,
  esTourEnD1,
  esTourGuardando,
  generarSiguienteTourId,
  CATEGORIAS_TOUR,
  IDIOMAS_DISPONIBLES
} from './dataProductos.js';
import { leerRuta, escribirRuta, toLines, fromLines } from '@semillas/tablas/tablaBase.js';
import { obtenerSnapshotApp } from '@feature/personal/modulos/app/dataApp.js';
import { traducirAjustesTours } from '@core/servicios/traductor.js';
import { inicializarModalTour, abrirModalTour } from './modales/modalTour.js';

const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const AJ_BASE_MAP = [
  ['prAjWhatsapp', ['whatsappOverride'], 'digits'],
  ['prAjHorarios', ['horariosDefecto'], 'lines'],
  ['prAjMostrarVerMas', ['mostrarVerMas'], 'bool'],
  ['prAjMostrarReserva', ['mostrarReservaRapida'], 'bool']
];

const AJ_LANG_MAP = [
  ['prAjBtnReservar', ['btnReservar']],
  ['prAjBtnVerMas', ['btnVerMas']],
  ['prAjBtnDetalleWa', ['btnDetalleWa']],
  ['prAjTplCard', ['waPlantillaCard']],
  ['prAjTplDetalle', ['waPlantillaDetalle']],
  ['prAjTasaNota', ['tasaAcrNota']],
  ['prAjG1', ['garantias', 0]],
  ['prAjG2', ['garantias', 1]],
  ['prAjG3', ['garantias', 2]]
];

function pintarCampos(obj, mapa) {
  for (const [id, path, tipo] of mapa) {
    const el = $(id);
    if (!el) continue;
    const raw = leerRuta(obj, path);
    if (tipo === 'bool') el.checked = Boolean(raw);
    else el.value = tipo === 'lines' ? toLines(raw) : (raw ?? '');
  }
}

function leerCampos(obj, mapa) {
  for (const [id, path, tipo] of mapa) {
    const el = $(id);
    if (!el) continue;
    const v = tipo === 'bool' ? Boolean(el.checked)
      : tipo === 'lines' ? fromLines(el.value)
      : tipo === 'digits' ? String(el.value || '').replace(/\D/g, '')
      : String(el.value || '').trim();
    escribirRuta(obj, path, v);
  }
}

export function inicializarProductos() {
  const panel = $('panel-productos');
  if (!panel || panel.dataset.prReady === '1') return;
  panel.dataset.prReady = '1';

  wiTip();
  window.__twPrCtrl?.abort();
  const ctrl = new AbortController();
  window.__twPrCtrl = ctrl;

  let tours = combinarSemillasEnAdmin(obtenerToursLocal());
  let ajustes = obtenerAjustesToursLocal();
  const appData = obtenerSnapshotApp();

  let vistaActiva = 'tours';
  let filtro = 'todos';
  let query = '';
  let ajLangActivo = 'es';
  let prevMode = 'card';
  let ajDirty = false;

  const setBadgeSync = (sucio, txt = '') => {
    ajDirty = sucio;
    const badge = $('prSyncBadge');
    if (!badge) return;
    const faltanD1 = tours.some((t) => !esTourEnD1(t));
    const dirty = sucio || faltanD1;
    badge.classList.toggle('is-dirty', dirty);
    badge.classList.toggle('is-ok', !dirty);
    const txtEl = badge.querySelector('span:last-child');
    if (txtEl) txtEl.textContent = txt || (sucio ? 'Ajustes sin guardar' : faltanD1 ? 'Revisa y guarda en D1' : 'Sincronizado D1');
  };

  function renderContadores() {
    if ($('prCntTodos')) $('prCntTodos').textContent = `(${tours.length})`;
    if ($('prCntActivos')) $('prCntActivos').textContent = `(${tours.filter((t) => t.activo).length})`;
    if ($('prCntPin')) $('prCntPin').textContent = `(${tours.filter((t) => t.pin).length})`;
  }

  function renderGrid() {
    renderContadores();
    const grid = $('prGrid');
    const empty = $('prEmpty');
    if (!grid || !empty) return;

    const q = query.toLowerCase();
    const lista = tours.filter((t) => {
      const okFiltro =
        filtro === 'todos' ? true :
        filtro === 'activos' ? t.activo :
        filtro === 'pin' ? t.pin : true;
      if (!okFiltro) return false;
      if (!q) return true;
      return (
        (t.idiomas?.es?.titulo || '').toLowerCase().includes(q) ||
        (t.slug || '').toLowerCase().includes(q) ||
        String(t.id || '').toLowerCase().includes(q)
      );
    });

    empty.hidden = lista.length > 0;
    grid.hidden = lista.length === 0;

    grid.innerHTML = lista
      .map((t) => {
        const cat = CATEGORIAS_TOUR.find((c) => c.id === t.categoria) || CATEGORIAS_TOUR[0];
        const tit = t.idiomas?.es?.titulo || t.slug || 'Tour sin título';
        const cantLang = IDIOMAS_DISPONIBLES.filter((l) => Boolean(t.idiomas?.[l.code]?.titulo)).length;
        const img = t.imagen || '/repowii/01_portada_bodyboarding.webp';
        const guardando = esTourGuardando(t.id);
        const enD1 = esTourEnD1(t);
        const estadoTxt = guardando ? 'Guardando D1...' : (enD1 ? 'En D1' : 'Semilla (Sin D1)');
        return `
          <article class="pr-card ${t.activo ? '' : 'is-off'}" data-doc-id="${esc(t.docId)}">
            <div class="pr-card-media">
              <img src="${esc(img)}" alt="${esc(tit)}" loading="lazy" />
              <div class="pr-card-top">
                <span class="pr-cat-badge"><i class="${esc(cat.icono)}" aria-hidden="true"></i> ${esc(cat.label.split(' · ')[0])}${t.agotado ? ' · Agotado' : ''}</span>
                <div class="pr-card-ctrls">
                  <button type="button" class="pr-pin-btn ${t.pin ? 'is-on' : ''}" data-act="pin" data-witip="${t.pin ? 'Quitar pin' : 'Fijar en portada'}">
                    <i class="fa-solid fa-thumbtack" aria-hidden="true"></i>
                  </button>
                  <label class="pr-mini-switch" data-witip="${t.activo ? 'Visible en web' : 'Oculto en web'}">
                    <input type="checkbox" data-act="toggle-activo" ${t.activo ? 'checked' : ''} aria-label="Tour activo" />
                  </label>
                </div>
              </div>
            </div>

            <div class="pr-card-body">
              <div class="pr-card-meta">
                <span class="pr-ord-tag ${guardando ? 'is-sync' : ''}">#${Number(t.id || 0)} · Ord ${Number(t.orden || 1)} · ${esc(estadoTxt)}</span>
                <span class="pr-langs-tag ${cantLang === IDIOMAS_DISPONIBLES.length ? 'is-full' : ''}">${cantLang}/${IDIOMAS_DISPONIBLES.length} idiomas</span>
              </div>
              <h3 class="pr-card-title">${esc(tit)}</h3>
              <div class="pr-slug-row">
                <span class="pr-slug-txt">/${esc(t.slug)}</span>
                <button type="button" class="pr-slug-copy" data-act="copy-slug" data-slug="/${esc(t.slug)}" data-witip="Copiar ruta slug">
                  <i class="fa-regular fa-copy" aria-hidden="true"></i>
                </button>
              </div>
            </div>

            <div class="pr-card-foot">
              <div class="pr-card-prices">
                <strong>$${Number(t.precios?.usd || 0)}</strong>
                <span>· S/${Number(t.precios?.pen || 0)}</span>
              </div>
              <div class="pr-card-btns">
                <button type="button" class="pr-btn-sm" data-act="edit">
                  <i class="fa-solid fa-pen" aria-hidden="true"></i>
                  <span>${enD1 ? 'Editar' : 'Revisar'}</span>
                </button>
                <a href="/${esc(t.slug)}" target="_blank" rel="noopener noreferrer" class="pr-btn-sm is-ico" data-witip="Ver página pública /{slug}">
                  <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                </a>
                <button type="button" class="pr-btn-sm is-ico is-del" data-act="del" data-witip="Eliminar tour">
                  <i class="fa-solid fa-trash" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          </article>`;
      })
      .join('');
    setBadgeSync(ajDirty);
  }

  // ── Ajustes (D1 negocio/tourswii) ──
  const llenarAjustesBaseEnDOM = () => pintarCampos(ajustes, AJ_BASE_MAP);
  const leerAjustesBaseAMemoria = () => leerCampos(ajustes, AJ_BASE_MAP);

  function llenarAjustesIdiomaEnDOM(lang = ajLangActivo) {
    const l = ajustes.idiomas?.[lang] || ajustes.idiomas?.es || {};
    pintarCampos(l, AJ_LANG_MAP);

    if ($('prAjLangBadge')) $('prAjLangBadge').textContent = lang.toUpperCase();
    panel.querySelectorAll('[data-aj-lang]').forEach((btn) => {
      const code = btn.getAttribute('data-aj-lang');
      const on = code === lang;
      const done = Boolean(ajustes.idiomas?.[code]?.waPlantillaCard && ajustes.idiomas?.[code]?.btnReservar);
      btn.classList.toggle('is-active', on);
      btn.classList.toggle('is-translated', done);
      btn.setAttribute('aria-selected', String(on));
    });
    renderPreviewWa();
  }

  function leerAjustesIdiomaAMemoria(lang = ajLangActivo) {
    const tgt = (ajustes.idiomas[lang] ||= {});
    leerCampos(tgt, AJ_LANG_MAP);
    tgt.garantias = (tgt.garantias || []).map((x) => String(x || '').trim()).filter(Boolean);
  }

  function renderPreviewWa() {
    const sampleTour = tours[0] || {};
    const l = ajustes.idiomas?.[ajLangActivo] || {};
    const url = construirUrlWhatsAppTour({
      tour: sampleTour,
      ajustes,
      appContacto: appData.contacto,
      lang: ajLangActivo,
      moneda: 'usd',
      pax: 2,
      fecha: '2026-12-15',
      horario: sampleTour.horaSalida || '3:00 PM',
      detalle: prevMode === 'detalle'
    });
    let txtPreview = '';
    try {
      txtPreview = new URL(url).searchParams.get('text') || '';
    } catch {}
    if ($('prAjPrevLang')) $('prAjPrevLang').textContent = ajLangActivo.toUpperCase();
    if ($('prAjPrevTel')) $('prAjPrevTel').textContent = ajustes.whatsappOverride || appData.contacto?.whatsapp || '--';
    if ($('prAjPrevMsg')) $('prAjPrevMsg').textContent = txtPreview || l.waPlantillaCard || '';
    if ($('prAjPrevBtnTxt')) $('prAjPrevBtnTxt').textContent = prevMode === 'detalle' ? (l.btnDetalleWa || 'Reservar por WhatsApp') : (l.btnReservar || 'Reservar');
    if ($('prAjPrevTestLink')) $('prAjPrevTestLink').href = url;
  }

  function cambiarVista(next) {
    vistaActiva = next;
    panel.querySelectorAll('[data-pr-view]').forEach((b) => {
      const on = b.getAttribute('data-pr-view') === next;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    $('prViewTours')?.classList.toggle('is-active', next === 'tours');
    $('prViewAjustes')?.classList.toggle('is-active', next === 'ajustes');
    if ($('prBtnNuevo')) $('prBtnNuevo').hidden = next !== 'tours';
    if ($('prBtnGuardarAjustes')) $('prBtnGuardarAjustes').hidden = next !== 'ajustes';
  }

  // ── Modal Amplio ──
  inicializarModalTour({
    onSaved: (res) => {
      if (Array.isArray(res?.tours)) tours = combinarSemillasEnAdmin(res.tours);
      renderGrid();
      renderPreviewWa();
    }
  });

  // ── Eventos Delegados del Módulo ──
  panel.addEventListener('click', async (e) => {
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;

    const viewBtn = el.closest('[data-pr-view]');
    if (viewBtn) {
      cambiarVista(viewBtn.getAttribute('data-pr-view'));
      return;
    }

    const filterBtn = el.closest('[data-pr-filter]');
    if (filterBtn) {
      filtro = filterBtn.getAttribute('data-pr-filter') || 'todos';
      panel.querySelectorAll('[data-pr-filter]').forEach((b) => b.classList.toggle('is-active', b === filterBtn));
      renderGrid();
      return;
    }

    const ajLangBtn = el.closest('[data-aj-lang]');
    if (ajLangBtn) {
      const next = ajLangBtn.getAttribute('data-aj-lang');
      if (!next || next === ajLangActivo) return;
      leerAjustesIdiomaAMemoria(ajLangActivo);
      ajLangActivo = next;
      llenarAjustesIdiomaEnDOM(next);
      return;
    }

    const prevBtn = el.closest('[data-prev-mode]');
    if (prevBtn) {
      prevMode = prevBtn.getAttribute('data-prev-mode') || 'card';
      panel.querySelectorAll('[data-prev-mode]').forEach((b) => b.classList.toggle('is-active', b === prevBtn));
      renderPreviewWa();
      return;
    }

    const card = el.closest('.pr-card');
    const actEl = el.closest('[data-act]');
    if (card && actEl) {
      const act = actEl.getAttribute('data-act');
      const docId = String(card.getAttribute('data-doc-id') || '');
      const tour = tours.find((t) => String(t.docId) === docId || String(t.id) === docId);

      if (act === 'copy-slug') {
        const ruta = actEl.getAttribute('data-slug') || '';
        wicopy(ruta, actEl, '¡Slug copiado!');
        return;
      }
      if (!tour) return;

      if (act === 'edit') {
        abrirModalTour(tour);
        return;
      }
      if (act === 'pin') {
        const res = guardarTourCentral({ ...tour, pin: !tour.pin }, {
          enSegundoPlano: true,
          mensajeExito: !tour.pin ? `Tour #${tour.id} fijado arriba.` : `Pin de #${tour.id} retirado.`
        });
        if (res?.ok) { tours = combinarSemillasEnAdmin(res.tours); renderGrid(); }
        return;
      }
      if (act === 'del') {
        const tit = tour.idiomas?.es?.titulo || tour.slug;
        const ok = await wiConfirmar(`¿Eliminar definitivamente el tour <strong>#${Number(tour.id)} · ${esc(tit)}</strong>?`, {
          titulo: 'Eliminar Tour',
          tipo: 'danger',
          siTexto: 'Sí, eliminar',
          noTexto: 'Cancelar'
        });
        if (!ok) return;
        const res = eliminarTourCentral(tour.docId);
        if (res?.ok) { tours = combinarSemillasEnAdmin(res.tours); renderGrid(); }
        return;
      }
    }
  });

  panel.addEventListener('change', (e) => {
    const tgt = e.target;
    if (!(tgt instanceof HTMLInputElement)) return;
    if (tgt.getAttribute('data-act') === 'toggle-activo') {
      const card = tgt.closest('.pr-card');
      const docId = String(card?.getAttribute('data-doc-id') || '');
      const tour = tours.find((t) => String(t.docId) === docId || String(t.id) === docId);
      if (!tour) return;
      const res = guardarTourCentral({ ...tour, activo: tgt.checked }, {
        enSegundoPlano: true,
        mensajeExito: tgt.checked ? `Tour #${tour.id} visible en web.` : `Tour #${tour.id} ocultado.`
      });
      if (res?.ok) { tours = combinarSemillasEnAdmin(res.tours); renderGrid(); }
    }
  });

  panel.addEventListener('input', (e) => {
    const tgt = e.target;
    if (!(tgt instanceof HTMLInputElement || tgt instanceof HTMLTextAreaElement)) return;
    if (tgt.id === 'prBuscar') {
      query = tgt.value;
      renderGrid();
      return;
    }
    if (tgt.id.startsWith('prAj')) {
      leerAjustesBaseAMemoria();
      leerAjustesIdiomaAMemoria(ajLangActivo);
      setBadgeSync(true);
      renderPreviewWa();
    }
  });

  const abrirNuevo = () => abrirModalTour(null, {
    idNext: generarSiguienteTourId(tours),
    horariosDefecto: ajustes.horariosDefecto,
    ordenNext: tours.length + 1
  });
  $('prBtnNuevo')?.addEventListener('click', abrirNuevo);
  $('prBtnEmptyNuevo')?.addEventListener('click', abrirNuevo);

  $('prBtnSync')?.addEventListener('click', async () => {
    const btn = $('prBtnSync');
    wiSpin(btn, true, 'Sincronizando...');
    try {
      const res = await sincronizarToursD1(true);
      tours = combinarSemillasEnAdmin(res.tours);
      ajustes = res.ajustes;
      renderGrid();
      llenarAjustesBaseEnDOM();
      llenarAjustesIdiomaEnDOM(ajLangActivo);
      setBadgeSync(false);
      Notificacion(res.hayRemotos ? 'Catálogo actualizado desde D1.' : 'D1 sin tours aún: revisa y pulsa Guardar en cada tour.', res.hayRemotos ? 'success' : 'info');
    } finally {
      wiSpin(btn, false);
    }
  });

  $('prBtnTraducirAjustes')?.addEventListener('click', async () => {
    const btn = $('prBtnTraducirAjustes');
    leerAjustesIdiomaAMemoria(ajLangActivo);
    const esBase = ajustes.idiomas?.es;
    if (!esBase?.waPlantillaCard || !esBase?.btnReservar) {
      Notificacion('Completa primero los campos de Ajustes en Español (ES).', 'warning');
      return;
    }

    const ok = await wiConfirmar('Gemini traducirá botones, plantillas WhatsApp ({tour}, {fecha}, etc.), nota ACR y garantías a los 9 idiomas restantes.', {
      titulo: 'Traducir Ajustes con IA',
      tipo: 'info',
      siTexto: 'Traducir ahora',
      noTexto: 'Cancelar'
    });
    if (!ok) return;

    wiSpin(btn, true, 'Traduciendo...');
    try {
      const trads = await traducirAjustesTours(esBase);
      for (const [code, pkg] of Object.entries(trads || {})) {
        if (pkg && code !== 'es') ajustes.idiomas[code] = pkg;
      }
      llenarAjustesIdiomaEnDOM(ajLangActivo);
      setBadgeSync(true);
      Notificacion('¡Ajustes traducidos! Pulsa Guardar Ajustes.', 'success');
    } catch (err) {
      console.error('[Ajustes Gemini]', err);
      Notificacion(err?.message || 'Error al traducir ajustes con Gemini.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  function guardarAjustes() {
    const btn = $('prBtnGuardarAjustes');
    if (!btn || btn.disabled) return;
    leerAjustesBaseAMemoria();
    leerAjustesIdiomaAMemoria(ajLangActivo);
    const res = guardarAjustesToursCentral(ajustes);
    if (res?.ok) setBadgeSync(false);
  }

  $('prBtnGuardarAjustes')?.addEventListener('click', guardarAjustes);
  window.addEventListener(
    EVENTO_TOURS_ACTUALIZADO,
    () => {
      tours = combinarSemillasEnAdmin(obtenerToursLocal());
      renderGrid();
      renderPreviewWa();
    },
    { signal: ctrl.signal }
  );
  window.addEventListener(
    'wi:guardar-modulo',
    (e) => {
      if (e.detail === 'productos' && vistaActiva === 'ajustes') guardarAjustes();
    },
    { signal: ctrl.signal }
  );

  // ── Pintado Inicial 0ms + Sync Background ──
  renderGrid();
  llenarAjustesBaseEnDOM();
  llenarAjustesIdiomaEnDOM('es');
  setBadgeSync(false);

  sincronizarToursD1(false)
    .then((res) => {
      if (ajDirty) return;
      tours = combinarSemillasEnAdmin(res.tours);
      ajustes = res.ajustes;
      renderGrid();
      llenarAjustesBaseEnDOM();
      llenarAjustesIdiomaEnDOM(ajLangActivo);
    })
    .catch(() => {});
}
