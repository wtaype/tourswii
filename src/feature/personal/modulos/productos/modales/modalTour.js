// src/feature/personal/modulos/productos/modales/modalTour.js
// 🪟 Controlador del Modal Split 2 Columnas (97vw × 96vh) — Edición 10 Idiomas, R2 WebP & Gemini IA
// Reutiliza @widev/modales.js, @widev/confirmar.js, @widev/spin.js, @widev/sugerencias.js y @widev/atajos.js

import { wiModal } from '@widev/modales.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { wiSpin } from '@widev/spin.js';
import { Notificacion } from '@widev/mensajes.js';
import { wiSugerencias } from '@widev/sugerencias.js';
import { wiAtajo } from '@widev/atajos.js';
import { wiGaleria, abrirGaleria } from '@widev/galeria.js';
import {
  normalizarTour,
  guardarTourCentral,
  generarSiguienteTourId,
  slugifyTour,
  SLUG_MIN_LEN,
  normalizarFechaIntl,
  formatearActualizado,
  esTourEnD1,
  HORARIOS_SUGERIDOS,
  PLATAFORMAS_RESERVA,
  resolverPlataformaMeta
} from '../dataProductos.js';
import { leerRuta, escribirRuta, toLines, fromLines } from '@semillas/tablas/tablaBase.js';
import { obtenerSnapshotApp } from '@feature/personal/modulos/app/dataApp.js';
import { traducirPaqueteTour } from '@core/servicios/traductor.js';

const $ = (id) => document.getElementById(id);
const val = (id) => ($(id)?.value ?? '').trim();
const setVal = (id, v) => { const el = $(id); if (el) el.value = v ?? ''; };
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const CAMPOS_FIJOS_TOUR = [
  ['mt_id', ['id'], 'num'],
  ['mt_fecha', ['fecha'], 'date'],
  ['mt_slug', ['slug'], 'slug'],
  ['mt_orden', ['orden'], 'num'],
  ['mt_imagen', ['imagen']],
  ['mt_usd', ['precios', 'usd'], 'num0'],
  ['mt_pen', ['precios', 'pen'], 'num0'],
  ['mt_promo_on', ['promo', 'activa'], 'bool'],
  ['mt_promo_pct', ['promo', 'pct'], 'num0'],
  ['mt_promo_ini', ['promo', 'inicio']],
  ['mt_promo_fin', ['promo', 'fin']],
  ['mt_cat', ['categoria'], 'cat'],
  ['mt_dur', ['duracion']],
  ['mt_hora', ['horaSalida']],
  ['mt_cupo', ['cupoDia'], 'num0'],
  ['mt_cancel', ['cancelHoras'], 'num0'],
  ['mt_activo', ['activo'], 'bool'],
  ['mt_agotado', ['agotado'], 'bool'],
  ['mt_pin', ['pin'], 'bool'],
  ['mt_horarios', ['horarios'], 'lines']
];

const CAMPOS_IDIOMA_TOUR = [
  ['mt_tag', ['tag']],
  ['mt_badge_izq', ['badgeIzq']],
  ['mt_badge_der', ['badgeDer']],
  ['mt_titulo', ['titulo']],
  ['mt_resumen', ['resumen']],
  ['mt_det_titulo', ['detalle', 'tituloLargo']],
  ['mt_chip_dur', ['detalle', 'chips', 'duracion']],
  ['mt_chip_mod', ['detalle', 'chips', 'modalidad']],
  ['mt_chip_trans', ['detalle', 'chips', 'transporte']],
  ['mt_chip_edad', ['detalle', 'chips', 'edad']],
  ['mt_seo_tit', ['detalle', 'seo', 'titulo']],
  ['mt_seo_desc', ['detalle', 'seo', 'descripcion']],
  ['mt_seo_kw', ['detalle', 'seo', 'keywords']]
];

function aplicarCamposDOM(obj, mapa) {
  for (const [id, path, tipo] of mapa) {
    const el = $(id);
    if (!el) continue;
    const raw = leerRuta(obj, path);
    if (tipo === 'bool') el.checked = Boolean(raw);
    else if (tipo === 'lines') el.value = toLines(raw);
    else if (tipo === 'date') el.value = normalizarFechaIntl(raw);
    else el.value = raw ?? '';
  }
}

function recogerCamposDOM(obj, mapa) {
  for (const [id, path, tipo] of mapa) {
    const el = $(id);
    if (!el) continue;
    const v = tipo === 'bool' ? Boolean(el.checked)
      : tipo === 'lines' ? fromLines(el.value)
      : tipo === 'num' ? (Number(el.value || 1) || 1)
      : tipo === 'num0' ? (Number(el.value || 0) || 0)
      : tipo === 'date' ? normalizarFechaIntl(el.value)
      : tipo === 'slug' ? slugifyTour(el.value)
      : tipo === 'cat' ? (String(el.value || '').trim() || 'grupal')
      : String(el.value || '').trim();
    escribirRuta(obj, path, v);
  }
}

let draft = null;
let langActual = 'es';
let onSavedCb = null;
let slugManual = false;
let esNuevoDraft = false;

export function inicializarModalTour({ onSaved } = {}) {
  onSavedCb = typeof onSaved === 'function' ? onSaved : null;
  const modal = $('prTourModal');
  const form = $('prTourForm');
  if (!modal || !form || modal.dataset.mtReady === '1') return;
  modal.dataset.mtReady = '1';

  wiSugerencias('#mt_hora', { sugerencias: HORARIOS_SUGERIDOS, maxResultados: 6 });
  wiAtajo('ctrl+s', () => {
    if (modal.classList.contains('open')) form.requestSubmit();
  });
  if (!window.__twMtGaleria) {
    window.__twMtGaleria = wiGaleria('#mtGalList .pr-gal-thumb', { altFallback: 'Foto del tour' });
  }

  // Upload R2 directo (Cloudflare Worker Binding MEDIA) para portada del modal
  (() => {
    const btn = $('mt_btn_r2');
    const inp = $('mt_file_r2');
    if (!btn || !inp) return;
    btn.hidden = false;
    btn.addEventListener('click', () => inp.click());
    inp.addEventListener('change', async () => {
      const file = inp.files?.[0];
      if (!file) return;
      wiSpin(btn, true, 'Subiendo...');
      try {
        const { subirImagenR2 } = await import('@core/servicios/r2Storage.js');
        const res = await subirImagenR2(file, 'tours');
        setVal('mt_imagen', res.url);
        if ($('mt_prev_img')) $('mt_prev_img').src = res.url;
        Notificacion(`WebP subido (${res.pesoKb} KB).`, 'success');
      } catch (err) {
        Notificacion(err?.message || 'Error subiendo a Cloudflare R2.', 'error');
      } finally {
        inp.value = '';
        wiSpin(btn, false);
      }
    });
  })();

  const getListaDin = (tipo) => {
    const l = (draft.idiomas[langActual] ||= { incluye: [], detalle: {} });
    const d = (l.detalle ||= {});
    return tipo === 'inc' ? (l.incluye ||= [])
      : tipo === 'gal' ? (draft.galeria ||= [])
      : tipo === 'plat' ? (draft.plataformas ||= [])
      : tipo === 'sobre' ? (d.sobreExperiencia ||= [])
      : tipo === 'itin' ? (d.itinerario ||= [])
      : tipo === 'noinc' ? (d.noIncluye ||= [])
      : (d.faqs ||= []);
  };
  const ACC_DIN = {
    inc: { addId: 'mtAddIncluye', def: () => '', render: renderIncluye },
    gal: { addId: 'mtAddGal', def: () => ({ src: '/repowii/01_portada_bodyboarding.webp', alt: '' }), render: renderGaleria },
    plat: {
      addId: 'mtAddPlat',
      def: () => {
        const m = resolverPlataformaMeta('getyourguide');
        return { id: m.id, nombre: m.nombre, url: '', precioRef: 0, iconoUrl: m.img, activo: true };
      },
      render: renderPlataformas
    },
    sobre: { addId: 'mtAddSobre', def: () => '', render: renderSobre },
    itin: { addId: 'mtAddItin', def: (len) => ({ hora: '3:30 PM', fase: `Paso 0${len + 1}`, titulo: '', desc: '' }), render: renderItinerario },
    noinc: { addId: 'mtAddNoInc', def: () => '', render: renderNoIncluye },
    faq: { addId: 'mtAddFaq', def: () => ({ q: '', a: '' }), render: renderFaqs }
  };

  for (const cfg of Object.values(ACC_DIN)) {
    $(cfg.addId)?.addEventListener('click', () => {
      leerListasDinamicasADraft();
      const arr = getListaDin(Object.keys(ACC_DIN).find((k) => ACC_DIN[k] === cfg));
      arr.push(cfg.def(arr.length));
      cfg.render();
    });
  }

  // Eventos internos del modal
  modal.addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;

    const langBtn = el.closest('[data-mt-lang]');
    if (langBtn) {
      const next = langBtn.getAttribute('data-mt-lang');
      if (!next || next === langActual) return;
      leerIdiomaModalADraft(langActual);
      langActual = next;
      llenarIdiomaModalEnDOM(next);
      return;
    }

    const subBtn = el.closest('[data-mt-sub]');
    if (subBtn) {
      const sub = subBtn.getAttribute('data-mt-sub');
      modal.querySelectorAll('[data-mt-sub]').forEach((b) => b.classList.toggle('is-active', b === subBtn));
      modal.querySelectorAll('[data-mt-pane]').forEach((p) => p.classList.toggle('is-active', p.getAttribute('data-mt-pane') === sub));
      return;
    }

    const delAct = el.closest('[data-mt-del]');
    const presetBtn = e.target instanceof Element ? e.target.closest('[data-mt-promo-preset]') : null;
    if (presetBtn) {
      const k = presetBtn.getAttribute('data-mt-promo-preset');
      const pe = new Date(Date.now() + new Date().getTimezoneOffset() * 60000 - 5 * 3600000);
      const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const finDate = k === 'eoy' ? new Date(pe.getFullYear(), 11, 31) : new Date(pe.getFullYear(), pe.getMonth(), pe.getDate() + (k === '7d' ? 7 : 30));
      if ($('mt_promo_on')) $('mt_promo_on').checked = true;
      setVal('mt_promo_fin', iso(finDate));
      actualizarPreviewPromo();
      return;
    }

    const tipo = delAct?.getAttribute('data-mt-del');
    if (delAct && ACC_DIN[tipo]) {
      leerListasDinamicasADraft();
      getListaDin(tipo).splice(Number(delAct.getAttribute('data-idx')), 1);
      ACC_DIN[tipo].render();
    }
  });

  modal.addEventListener('change', (e) => {
    const sel = e.target instanceof HTMLSelectElement ? e.target : null;
    if (!sel || !sel.hasAttribute('data-plat-id')) return;
    const card = sel.closest('.pr-dyn-card');
    if (!card) return;
    const meta = resolverPlataformaMeta(sel.value);
    const nomInp = card.querySelector('[data-plat-nombre]');
    const imgInp = card.querySelector('[data-plat-img]');
    if (nomInp) nomInp.value = meta.nombre;
    if (imgInp) imgInp.value = meta.img;
    leerPlataformasDOM();
    renderPlataformas();
  });

  $('mtBtnVerGal')?.addEventListener('click', () => {
    const primera = $('mtGalList')?.querySelector('.pr-gal-thumb');
    if (primera instanceof HTMLImageElement) {
      abrirGaleria(primera, '#mtGalList .pr-gal-thumb', val('mt_titulo') || 'Foto del tour');
    } else {
      Notificacion('Agrega al menos 1 foto en la galería para previsualizar.', 'warning');
    }
  });

  $('mt_prev_img')?.addEventListener('click', () => {
    const img = $('mt_prev_img');
    if (img instanceof HTMLImageElement) {
      abrirGaleria(img, '#mt_prev_img', val('mt_titulo') || 'Portada del tour');
    }
  });

  $('mt_btn_slug')?.addEventListener('click', () => {
    const gen = slugifyTour(val('mt_titulo') || draft.idiomas?.es?.titulo || `tour-${draft.id}`);
    setVal('mt_slug', gen);
    slugManual = false;
    actualizarSerpYContadores();
  });

  modal.addEventListener('input', (e) => {
    const tgt = e.target;
    if (!(tgt instanceof HTMLInputElement || tgt instanceof HTMLTextAreaElement)) return;
    if (tgt.id === 'mt_slug') slugManual = true;
    if (tgt.id === 'mt_titulo' && langActual === 'es' && !slugManual && !esTourEnD1(draft)) {
      setVal('mt_slug', slugifyTour(tgt.value));
    }
    if (tgt.id === 'mt_imagen' && $('mt_prev_img')) {
      $('mt_prev_img').src = tgt.value.trim() || '/repowii/01_portada_bodyboarding.webp';
    }
    if (tgt.hasAttribute('data-gal-src')) {
      const thumb = tgt.closest('.pr-dyn-row')?.querySelector('.pr-gal-thumb');
      if (thumb) thumb.src = tgt.value.trim() || '/repowii/01_portada_bodyboarding.webp';
    }
    if (tgt.hasAttribute('data-gal-alt')) {
      const thumb = tgt.closest('.pr-dyn-row')?.querySelector('.pr-gal-thumb');
      if (thumb) thumb.alt = tgt.value.trim() || 'Foto del tour';
    }
    if (tgt.id === 'mt_seo_tit' || tgt.id === 'mt_seo_desc' || tgt.id === 'mt_slug') {
      actualizarSerpYContadores();
    }
    if (['mt_usd', 'mt_pen', 'mt_promo_pct', 'mt_promo_ini', 'mt_promo_fin'].includes(tgt.id)) {
      actualizarPreviewPromo();
    }
  });

  modal.addEventListener('change', (e) => {
    if (e.target?.id === 'mt_promo_on') actualizarPreviewPromo();
  });

  $('mt_fecha')?.addEventListener('blur', (e) => {
    const inp = e.target;
    if (inp instanceof HTMLInputElement) inp.value = normalizarFechaIntl(inp.value);
  });

  $('mt_btn_gemini')?.addEventListener('click', async () => {
    const btn = $('mt_btn_gemini');
    leerIdiomaModalADraft(langActual);
    const origenEs = draft?.idiomas?.es;
    if (!origenEs?.titulo) {
      Notificacion('Completa primero el Título Comercial en Español (ES).', 'warning');
      return;
    }

    const ok = await wiConfirmar('Gemini traducirá este tour (tarjeta, incluye, experiencia, itinerario, FAQs y SEO) hacia los 9 idiomas restantes en lotes rápidos.', {
      titulo: 'Traducir Tour con IA',
      tipo: 'info',
      siTexto: 'Traducir 9 idiomas',
      noTexto: 'Cancelar'
    });
    if (!ok) return;

    wiSpin(btn, true, 'Traduciendo...');
    try {
      const trads = await traducirPaqueteTour(origenEs);
      let count = 0;
      for (const [code, pkg] of Object.entries(trads || {})) {
        if (!pkg || code === 'es') continue;
        draft.idiomas[code] = pkg;
        count++;
      }
      llenarIdiomaModalEnDOM(langActual);
      Notificacion(`¡${count} idiomas traducidos! Pulsa Guardar Tour.`, 'success');
    } catch (err) {
      console.error('[Tour Gemini]', err);
      Notificacion(err?.message || 'Error traduciendo tour con Gemini.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = $('mtBtnGuardar');
    if (!btn || btn.disabled) return;

    leerFijoModalADraft();
    leerIdiomaModalADraft(langActual);

    if (!draft.idiomas.es?.titulo) {
      Notificacion('El Título Comercial en Español (ES) es obligatorio.', 'warning');
      return;
    }
    if ((draft.slug || '').length < SLUG_MIN_LEN) {
      Notificacion(`El Slug URL debe tener al menos ${SLUG_MIN_LEN} caracteres.`, 'warning');
      $('mt_slug')?.focus();
      return;
    }

    const res = guardarTourCentral(draft, { forzarWrite: true, enSegundoPlano: true });
    if (res?.ok) {
      wiModal.close('prTourModal');
      onSavedCb?.(res);
    }
  });
}

function actualizarPreviewPromo() {
  const prev = $('mt_promo_preview');
  const box = $('mt_promo_fields');
  const on = Boolean($('mt_promo_on')?.checked);
  const usd = Number(val('mt_usd') || 0);
  const pen = Number(val('mt_pen') || 0);
  const pct = Math.max(0, Math.min(90, Math.trunc(Number(val('mt_promo_pct') || 0))));
  const fin = val('mt_promo_fin');
  if (box) box.style.opacity = on ? '1' : '0.45';
  if (!prev) return;
  if (!on || pct <= 0) {
    prev.textContent = `Precio regular: $ ${usd.toFixed(2)} USD · S/ ${pen.toFixed(0)}`;
    return;
  }
  const usdF = (usd * (1 - pct / 100)).toFixed(2);
  const penF = Math.round(pen * (1 - pct / 100));
  prev.textContent = `Final: $ ${usdF} USD · S/ ${penF} (-${pct}%${fin ? ` hasta ${fin}` : ''})`;
}

export function abrirModalTour(tour = null, opts = {}) {
  esNuevoDraft = !tour;
  draft = normalizarTour(
    tour || {
      id: opts.idNext || generarSiguienteTourId(),
      orden: opts.ordenNext || 1,
      horarios: opts.horariosDefecto || ['3:00 PM (Atardecer & Fogata)'],
      imagen: '/repowii/01_portada_bodyboarding.webp',
      precios: { usd: 20, pen: 70 },
      cupoDia: 40,
      cancelHoras: 24,
      agotado: false
    }
  );
  if (esNuevoDraft) draft.slug = '';
  slugManual = Boolean(tour?.slug);
  langActual = 'es';

  if ($('mtHeaderTitle')) {
    $('mtHeaderTitle').textContent = esNuevoDraft
      ? 'Nuevo Tour'
      : `Editar: ${draft.idiomas?.es?.titulo || draft.slug}`;
  }
  if ($('mtUidBadge')) {
    $('mtUidBadge').textContent = esNuevoDraft
      ? `Nuevo #${draft.id} (sin guardar)`
      : esTourEnD1(draft) ? `D1: #${draft.id}` : `Semilla: #${draft.id}`;
  }

  aplicarCamposDOM(draft, CAMPOS_FIJOS_TOUR);
  if ($('mt_prev_img')) $('mt_prev_img').src = draft.imagen || '/repowii/01_portada_bodyboarding.webp';
  const actEl = $('mtActualizadoTxt')?.querySelector('strong');
  if (actEl) actEl.textContent = formatearActualizado(draft.actualizado);

  renderGaleria();
  renderPlataformas();
  llenarIdiomaModalEnDOM('es');
  actualizarPreviewPromo();
  wiModal.open('prTourModal', '#mt_titulo');
}

function leerFijoModalADraft() {
  const idFijo = Number(draft.id) || generarSiguienteTourId();
  recogerCamposDOM(draft, CAMPOS_FIJOS_TOUR);
  draft.id = idFijo;
  draft.docId = idFijo;
  draft.slug = draft.slug || slugifyTour(val('mt_titulo'));
  leerGaleriaDOM();
  leerPlataformasDOM();
}

function leerListasDinamicasADraft() {
  leerGaleriaDOM();
  leerPlataformasDOM();
  leerIdiomaListasDOM(langActual);
}

function leerPlataformasDOM() {
  const list = $('mtPlatList');
  if (!list) return;
  draft.plataformas = Array.from(list.querySelectorAll('.pr-dyn-card')).map((c) => {
    const id = c.querySelector('[data-plat-id]')?.value || 'otra';
    const meta = resolverPlataformaMeta(id);
    return {
      id: meta.id,
      nombre: c.querySelector('[data-plat-nombre]')?.value.trim() || meta.nombre,
      url: c.querySelector('[data-plat-url]')?.value.trim() || '',
      precioRef: Math.max(0, Number(c.querySelector('[data-plat-precio]')?.value || 0) || 0),
      iconoUrl: c.querySelector('[data-plat-img]')?.value.trim() || '',
      activo: Boolean(c.querySelector('[data-plat-activo]')?.checked)
    };
  });
}

function leerGaleriaDOM() {
  const list = $('mtGalList');
  if (!list) return;
  draft.galeria = Array.from(list.querySelectorAll('.pr-dyn-row')).map((row) => ({
    src: row.querySelector('[data-gal-src]')?.value.trim() || '',
    alt: row.querySelector('[data-gal-alt]')?.value.trim() || ''
  })).filter((g) => g.src);
}

function leerIdiomaListasDOM(lang) {
  const l = (draft.idiomas[lang] ||= {});
  l.detalle = l.detalle || {};

  const leerSimple = (id, attr) => {
    const el = $(id);
    return el ? Array.from(el.querySelectorAll(`[${attr}]`)).map((i) => i.value.trim()).filter(Boolean) : null;
  };

  const inc = leerSimple('mtIncluyeList', 'data-inc-val');
  if (inc) l.incluye = inc;

  const sobre = leerSimple('mtSobreList', 'data-sobre-val');
  if (sobre) l.detalle.sobreExperiencia = sobre;

  const noInc = leerSimple('mtNoIncList', 'data-noinc-val');
  if (noInc) l.detalle.noIncluye = noInc;

  const itinEl = $('mtItinList');
  if (itinEl) {
    l.detalle.itinerario = Array.from(itinEl.querySelectorAll('.pr-dyn-card')).map((c) => ({
      hora: c.querySelector('[data-itin-hora]')?.value.trim() || '',
      fase: c.querySelector('[data-itin-fase]')?.value.trim() || '',
      titulo: c.querySelector('[data-itin-tit]')?.value.trim() || '',
      desc: c.querySelector('[data-itin-desc]')?.value.trim() || ''
    })).filter((p) => p.titulo || p.hora || p.desc);
  }
  const faqEl = $('mtFaqList');
  if (faqEl) {
    l.detalle.faqs = Array.from(faqEl.querySelectorAll('.pr-dyn-card')).map((c) => ({
      q: c.querySelector('[data-faq-q]')?.value.trim() || '',
      a: c.querySelector('[data-faq-a]')?.value.trim() || ''
    })).filter((f) => f.q || f.a);
  }
}

function leerIdiomaModalADraft(lang = langActual) {
  leerIdiomaListasDOM(lang);
  const cur = (draft.idiomas[lang] ||= { detalle: {} });
  cur.detalle ||= {};
  recogerCamposDOM(cur, CAMPOS_IDIOMA_TOUR);
}

function llenarIdiomaModalEnDOM(lang = langActual) {
  aplicarCamposDOM(draft.idiomas?.[lang] || {}, CAMPOS_IDIOMA_TOUR);

  renderIncluye();
  renderSobre();
  renderItinerario();
  renderNoIncluye();
  renderFaqs();

  document.querySelectorAll('[data-mt-lang-lbl]').forEach((el) => { el.textContent = lang.toUpperCase(); });
  document.querySelectorAll('[data-mt-lang]').forEach((b) => {
    const code = b.getAttribute('data-mt-lang');
    const on = code === lang;
    const ok = Boolean(draft.idiomas?.[code]?.titulo);
    b.classList.toggle('is-active', on);
    b.classList.toggle('is-translated', ok);
    b.setAttribute('aria-selected', String(on));
  });
  actualizarSerpYContadores();
}

function renderListaIcono(id, items, { attr, delTipo, icoClass, badgeCls, placeholder, emptyMsg }) {
  const el = $(id);
  if (!el) return;
  el.innerHTML = items.length
    ? items.map((txtItem, i) => `
      <div class="pr-dyn-row">
        <span class="pr-row-ico ${badgeCls}" aria-hidden="true"><i class="${icoClass}"></i></span>
        <input type="text" class="pr-inp" ${attr} value="${esc(txtItem)}" placeholder="${esc(placeholder)}" />
        <button type="button" class="pr-btn-sm is-ico is-del" data-mt-del="${delTipo}" data-idx="${i}" aria-label="Quitar"><i class="fa-solid fa-trash"></i></button>
      </div>`).join('')
    : `<p class="pr-hint">${esc(emptyMsg)}</p>`;
}

function renderIncluye() {
  renderListaIcono('mtIncluyeList', draft.idiomas?.[langActual]?.incluye || [], {
    attr: 'data-inc-val',
    delTipo: 'inc',
    icoClass: 'fa-solid fa-circle-check',
    badgeCls: 'is-ok',
    placeholder: 'Ej: Fotos y videos HD gratis...',
    emptyMsg: 'Pulsa "+ Agregar" para añadir puntos incluidos.'
  });
}

function renderNoIncluye() {
  renderListaIcono('mtNoIncList', draft.idiomas?.[langActual]?.detalle?.noIncluye || [], {
    attr: 'data-noinc-val',
    delTipo: 'noinc',
    icoClass: 'fa-solid fa-circle-xmark',
    badgeCls: 'is-no',
    placeholder: 'Ej: Boleto turístico municipal ACR (S/ 3.70 - S/ 8.00)...',
    emptyMsg: 'Pulsa "+ Agregar" para especificar gastos opcionales o no incluidos.'
  });
}

function renderSobre() {
  const el = $('mtSobreList');
  if (!el) return;
  const items = draft.idiomas?.[langActual]?.detalle?.sobreExperiencia || [];
  el.innerHTML = items.length
    ? items.map((txtItem, i) => `
      <div class="pr-dyn-card">
        <div class="pr-dyn-row">
          <span class="pr-row-ico is-step">P${i + 1}</span>
          <textarea class="pr-inp pr-textarea" rows="2" data-sobre-val placeholder="Describe este párrafo de la experiencia...">${esc(txtItem)}</textarea>
          <button type="button" class="pr-btn-sm is-ico is-del" data-mt-del="sobre" data-idx="${i}" aria-label="Quitar párrafo"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`).join('')
    : `<p class="pr-hint">Pulsa "+ Agregar Párrafo" para redactar la historia del tour.</p>`;
}

function renderGaleria() {
  const el = $('mtGalList');
  if (!el) return;
  const items = draft.galeria || [];
  el.innerHTML = items.length
    ? items.map((g, i) => `
      <div class="pr-dyn-row">
        <img class="pr-gal-thumb" src="${esc(g.src)}" alt="${esc(g.alt || `Foto ${i + 1}`)}" data-witip="Ampliar en Galería" />
        <div class="pr-inp-ico">
          <i class="fa-solid fa-link" aria-hidden="true"></i>
          <input type="text" class="pr-inp pr-mono" data-gal-src value="${esc(g.src)}" placeholder="/repowii/02_..." />
        </div>
        <div class="pr-inp-ico">
          <i class="fa-solid fa-tag" aria-hidden="true"></i>
          <input type="text" class="pr-inp" data-gal-alt value="${esc(g.alt)}" placeholder="Descripción breve (alt SEO)" />
        </div>
        <button type="button" class="pr-btn-sm is-ico is-del" data-mt-del="gal" data-idx="${i}" aria-label="Quitar foto"><i class="fa-solid fa-trash"></i></button>
      </div>`).join('')
    : `<p class="pr-hint">Sin fotos de galería aún. Añade las fotos que aparecerán en /{slug}.</p>`;
}

function renderPlataformas() {
  const el = $('mtPlatList');
  if (!el) return;
  const items = draft.plataformas || [];
  el.innerHTML = items.length
    ? items.map((p, i) => {
      const meta = resolverPlataformaMeta(p.id);
      const opts = PLATAFORMAS_RESERVA.map((opt) =>
        `<option value="${esc(opt.id)}" ${opt.id === meta.id ? 'selected' : ''}>${esc(opt.nombre)}</option>`
      ).join('');
      const imgTag = p.iconoUrl
        ? `<img src="${esc(p.iconoUrl)}" alt="" onerror="this.remove()" />`
        : '';
      return `
      <div class="pr-dyn-card">
        <div class="pr-plat-top">
          <span class="pr-plat-badge" style="--plat-bg:${esc(meta.color)}" aria-hidden="true">
            <i class="${esc(meta.icono)}"></i>${imgTag}
          </span>
          <select class="pr-inp" data-plat-id aria-label="Plataforma">${opts}</select>
          <input type="text" class="pr-inp" data-plat-nombre value="${esc(p.nombre)}" placeholder="Nombre visible" />
          <div class="pr-inp-ico" data-witip="Precio ref. USD en plataforma">
            <i class="fa-solid fa-dollar-sign" aria-hidden="true"></i>
            <input type="number" min="0" step="1" class="pr-inp" data-plat-precio value="${Number(p.precioRef) || ''}" placeholder="40" />
          </div>
          <label class="pr-plat-chk">
            <input type="checkbox" data-plat-activo ${p.activo !== false ? 'checked' : ''} />
            <span>Activo</span>
          </label>
          <button type="button" class="pr-btn-sm is-ico is-del" data-mt-del="plat" data-idx="${i}" aria-label="Quitar canal">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
        <div class="pr-plat-urls">
          <div class="pr-inp-ico">
            <i class="fa-solid fa-link" aria-hidden="true"></i>
            <input type="url" class="pr-inp pr-mono" data-plat-url value="${esc(p.url)}" placeholder="https://www.getyourguide.com/..." />
          </div>
          <div class="pr-inp-ico">
            <i class="fa-regular fa-image" aria-hidden="true"></i>
            <input type="text" class="pr-inp pr-mono" data-plat-img value="${esc(p.iconoUrl)}" placeholder="/repowii/marcas/getyourguide.webp" />
          </div>
        </div>
      </div>`;
    }).join('')
    : `<p class="pr-hint">Sin canales externos aún. Pulsa "+ Agregar Canal" para enlazar GetYourGuide, Viator u otras plataformas.</p>`;
}

function renderItinerario() {
  const el = $('mtItinList');
  if (!el) return;
  const items = draft.idiomas?.[langActual]?.detalle?.itinerario || [];
  el.innerHTML = items.length
    ? items.map((p, i) => `
      <div class="pr-dyn-card">
        <div class="pr-m-grid-3">
          <div class="pr-inp-ico">
            <i class="fa-regular fa-clock" aria-hidden="true"></i>
            <input type="text" class="pr-inp" data-itin-hora value="${esc(p.hora)}" placeholder="3:20 PM - 3:30 PM" />
          </div>
          <div class="pr-inp-ico">
            <i class="fa-solid fa-flag" aria-hidden="true"></i>
            <input type="text" class="pr-inp" data-itin-fase value="${esc(p.fase)}" placeholder="Paso 0${i + 1}" />
          </div>
          <div class="pr-dyn-row">
            <div class="pr-inp-ico">
              <i class="fa-solid fa-heading" aria-hidden="true"></i>
              <input type="text" class="pr-inp" data-itin-tit value="${esc(p.titulo)}" placeholder="Título del paso" />
            </div>
            <button type="button" class="pr-btn-sm is-ico is-del" data-mt-del="itin" data-idx="${i}" aria-label="Quitar paso"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>
        <div class="pr-inp-ico">
          <i class="fa-solid fa-align-left" aria-hidden="true"></i>
          <input type="text" class="pr-inp" data-itin-desc value="${esc(p.desc)}" placeholder="Detalle del paso..." />
        </div>
      </div>`).join('')
    : `<p class="pr-hint">Agrega los pasos del itinerario para la página detalle del tour.</p>`;
}

function renderFaqs() {
  const el = $('mtFaqList');
  if (!el) return;
  const items = draft.idiomas?.[langActual]?.detalle?.faqs || [];
  el.innerHTML = items.length
    ? items.map((f, i) => `
      <div class="pr-dyn-card">
        <div class="pr-dyn-row">
          <span class="pr-row-ico is-info" aria-hidden="true"><i class="fa-solid fa-circle-question"></i></span>
          <input type="text" class="pr-inp" data-faq-q value="${esc(f.q)}" placeholder="Pregunta frecuente..." />
          <button type="button" class="pr-btn-sm is-ico is-del" data-mt-del="faq" data-idx="${i}" aria-label="Quitar FAQ"><i class="fa-solid fa-trash"></i></button>
        </div>
        <textarea class="pr-inp pr-textarea" rows="2" data-faq-a placeholder="Respuesta clara...">${esc(f.a)}</textarea>
      </div>`).join('')
    : `<p class="pr-hint">Añade preguntas frecuentes (FAQs) que aparecerán en el acordeón.</p>`;
}

function actualizarSerpYContadores() {
  const tit = val('mt_seo_tit');
  const desc = val('mt_seo_desc');
  const slug = val('mt_slug');
  const base = (obtenerSnapshotApp().marca?.linkweb || 'https://tourswii.com').replace(/\/$/, '');

  const setCnt = (id, len, warn, max) => {
    const el = $(id);
    if (!el) return;
    el.textContent = `${len} / ${max}`;
    el.classList.toggle('is-warn', len > warn && len <= max);
    el.classList.toggle('is-over', len > max);
  };
  setCnt('mtCntSeoTit', tit.length, 60, 65);
  setCnt('mtCntSeoDesc', desc.length, 150, 160);

  if ($('mtSerpUrl')) $('mtSerpUrl').textContent = langActual === 'es' ? `${base}/${slug}` : `${base}/${langActual}/${slug}`;
  if ($('mtSerpTitle')) $('mtSerpTitle').textContent = tit || val('mt_titulo') || 'Título del Tour';
  if ($('mtSerpDesc')) $('mtSerpDesc').textContent = desc || val('mt_resumen') || 'Descripción SEO en Google.';
}
