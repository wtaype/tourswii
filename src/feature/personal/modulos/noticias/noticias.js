// src/feature/personal/modulos/noticias/noticias.js
// Controlador /personal/noticias v2 (carrusel visual + R2 multi-upload + toggles 0 ms + SmartDock)

import { wiUid } from '@widev/datauid.js';
import { wiSpin } from '@widev/spin.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { Notificacion } from '@widev/mensajes.js';
import { NOTICIAS_SEED, estadoNoticiaCalc, normalizarNoticiaDto, parseImgsNoticia } from '@semillas/tablas/noticiasTabla.js';
import { buildWaUrl, WHATSAPP_DEFECTO } from '@semillas';
import { getls } from '@widev/storage.js';
import { STORAGE_KEY } from '@semillas/tourswii.js';
import { obtenerHeadersGestor } from '@servicios/firebase.js';
import { activarSmartDock } from '@core/servicios/actualizar.js';

const DEF_IMG = '/repowii/01_portada_bodyboarding.webp';
const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function reqApi(path, method = 'GET', body = undefined) {
  const headers = await obtenerHeadersGestor(true);
  if (!headers) throw new Error('Sesión de gestor no disponible.');
  const res = await fetch(path, { method, headers, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || out.ok === false) throw new Error(out.error || `Error (${res.status})`);
  return out;
}

export function inicializarNoticias() {
  const panel = $('panel-noticias');
  if (!panel || panel.dataset.ready === '1') return;
  panel.dataset.ready = '1';

  let filtro = 'todas';
  let items = [];
  let editId = 0;
  let galeria = [DEF_IMG];

  const syncWaTest = () => {
    const a = $('ntWaTest');
    if (!(a instanceof HTMLAnchorElement)) return;
    const msg = $('ntWsMsg')?.value?.trim() || `Hola, quiero información sobre "${$('ntTitulo')?.value?.trim() || 'esta promoción'}".`;
    const tel = getls(STORAGE_KEY)?.contacto?.whatsapp || WHATSAPP_DEFECTO;
    a.href = buildWaUrl(msg, tel);
  };

  const syncCounters = () => {
    if ($('ntTitCnt')) $('ntTitCnt').textContent = `${($('ntTitulo')?.value || '').length}/140`;
    if ($('ntDescCnt')) $('ntDescCnt').textContent = `${($('ntDesc')?.value || '').length}/420`;
    syncWaTest();
  };

  const renderGaleria = () => {
    if (!galeria.length) galeria = [DEF_IMG];
    if ($('ntImg')) $('ntImg').value = galeria.join(',');
    if ($('ntGalCnt')) $('ntGalCnt').textContent = `${galeria.length} ${galeria.length === 1 ? 'foto' : 'fotos'}`;
    const grid = $('ntGalGrid');
    if (!grid) return;
    grid.innerHTML = galeria.map((src, i) => `
      <div class="nt-gal-item ${i === 0 ? 'is-cover' : ''}" data-gal-idx="${i}">
        <img src="${esc(src)}" alt="Foto ${i + 1}" loading="lazy" />
        ${i === 0 ? '<span class="nt-gal-tag">Portada</span>' : ''}
        <div class="nt-gal-tools">
          <button type="button" data-g-act="left" data-idx="${i}" ${i === 0 ? 'disabled' : ''} title="Mover antes"><i class="fa-solid fa-chevron-left"></i></button>
          <button type="button" data-g-act="right" data-idx="${i}" ${i === galeria.length - 1 ? 'disabled' : ''} title="Mover después"><i class="fa-solid fa-chevron-right"></i></button>
          <button type="button" data-g-act="rm" data-idx="${i}" class="is-rm" title="Quitar foto"><i class="fa-solid fa-xmark"></i></button>
        </div>
      </div>`).join('');
  };

  const limpiar = () => {
    $('ntForm')?.reset();
    editId = 0;
    if ($('ntId')) $('ntId').value = '';
    if ($('ntLangId')) $('ntLangId').value = wiUid(20);
    if ($('ntActivo') instanceof HTMLInputElement) $('ntActivo').checked = false;
    if ($('ntPin') instanceof HTMLInputElement) $('ntPin').checked = false;
    if ($('ntBadge')) $('ntBadge').value = 'Temporada';
    if ($('ntEdTit')) $('ntEdTit').textContent = 'Nueva Noticia';
    galeria = [DEF_IMG];
    renderGaleria();
    syncCounters();
    render();
  };

  const cargarForm = (n, { comoCopia = false } = {}) => {
    editId = comoCopia ? 0 : Number(n.id || 0);
    if ($('ntId')) $('ntId').value = comoCopia ? '' : String(n.id);
    if ($('ntLangId')) $('ntLangId').value = n.langId || wiUid(20);
    if ($('ntActivo') instanceof HTMLInputElement) $('ntActivo').checked = comoCopia ? false : Boolean(n.activo);
    if ($('ntPin') instanceof HTMLInputElement) $('ntPin').checked = Boolean(n.pin);
    if ($('ntLang')) $('ntLang').value = n.lang || 'es';
    if ($('ntBadge')) $('ntBadge').value = n.badge || 'Aviso';
    if ($('ntTitulo')) $('ntTitulo').value = comoCopia ? `${n.titulo || ''} (copia)`.trim() : (n.titulo || '');
    if ($('ntDesc')) $('ntDesc').value = n.descripcion || '';
    if ($('ntInicio')) $('ntInicio').value = String(n.fechaInicio || '').replace(/\//g, '-');
    if ($('ntFin')) $('ntFin').value = String(n.fechaFin || '').replace(/\//g, '-');
    if ($('ntWsMsg')) $('ntWsMsg').value = n.wsMsg || '';
    if ($('ntEdTit')) $('ntEdTit').textContent = comoCopia ? 'Duplicar Noticia' : `Editando #${n.id}`;
    const parsed = parseImgsNoticia(n.flyerImg);
    galeria = parsed.length ? parsed : [DEF_IMG];
    renderGaleria();
    syncCounters();
    render();
  };

  const render = () => {
    const conEstado = items.map((x) => ({ ...x, estadoCalc: estadoNoticiaCalc(x) }));
    if ($('ntCntAll')) $('ntCntAll').textContent = String(conEstado.length);
    if ($('ntCntAct')) $('ntCntAct').textContent = String(conEstado.filter((x) => x.estadoCalc === 'activo').length);
    if ($('ntCntBor')) $('ntCntBor').textContent = String(conEstado.filter((x) => x.estadoCalc === 'borrador').length);
    if ($('ntCntFin')) $('ntCntFin').textContent = String(conEstado.filter((x) => x.estadoCalc === 'finalizado').length);

    const listEl = $('ntList');
    if (!listEl) return;
    const vis = conEstado.filter((x) => filtro === 'todas' || x.estadoCalc === filtro);
    if (!vis.length) {
      listEl.innerHTML = `<p class="nt-empty">No hay noticias en "${esc(filtro)}". Crea la primera a la derecha.</p>`;
      return;
    }

    listEl.innerHTML = vis.map((n) => {
      const imgs = parseImgsNoticia(n.flyerImg);
      const portada = imgs[0] || DEF_IMG;
      return `
      <article class="nt-card ${editId === Number(n.id) ? 'is-editing' : ''}">
        <div class="nt-thumb-wrap">
          <img src="${esc(portada)}" alt="${esc(n.titulo)}" loading="lazy" />
          ${imgs.length > 1 ? `<span class="nt-thumb-cnt"><i class="fa-regular fa-images"></i> ${imgs.length}</span>` : ''}
        </div>
        <div class="nt-card-body">
          <div class="nt-meta">
            <span class="nt-chip is-id">#${n.id}</span>
            <span class="nt-chip is-${esc(n.estadoCalc)}">${esc(n.estadoCalc.toUpperCase())}</span>
            ${!n.actualizado ? '<span class="nt-chip">SEMILLA</span>' : ''}
            <span class="nt-chip">${esc(String(n.lang || 'es').toUpperCase())}</span>
            <span class="nt-chip">${esc(n.badge || 'Aviso')}</span>
          </div>
          <h3>${esc(n.titulo)}</h3>
          ${n.descripcion ? `<p>${esc(n.descripcion)}</p>` : ''}
          <div class="nt-foot">
            <span class="nt-stats">
              <span><i class="fa-regular fa-eye"></i> ${Number(n.vistas || 0)}</span>
              <span><i class="fa-solid fa-heart"></i> ${Number(n.likes || 0)}</span>
              ${n.fechaFin ? `<span><i class="fa-regular fa-calendar"></i> Hasta ${esc(n.fechaFin)}</span>` : ''}
            </span>
            <div class="nt-acts">
              <label class="nt-sw is-sm" title="${n.activo ? 'Ocultar (borrador)' : 'Publicar en vivo'}">
                <input type="checkbox" data-nt-act="toggle" data-id="${n.id}" ${n.activo ? 'checked' : ''} aria-label="Visible" />
                <span class="nt-sw-track" aria-hidden="true"></span>
              </label>
              <button type="button" class="nt-ico ${n.pin ? 'is-pin' : ''}" data-nt-act="pin" data-id="${n.id}" title="${n.pin ? 'Quitar fijado' : 'Fijar arriba'}"><i class="fa-solid fa-thumbtack"></i></button>
              <button type="button" class="nt-ico" data-nt-act="dup" data-id="${n.id}" title="Duplicar / traducir"><i class="fa-regular fa-copy"></i></button>
              <button type="button" class="nt-ico" data-nt-act="edit" data-id="${n.id}" title="Editar"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="nt-ico is-del" data-nt-act="del" data-id="${n.id}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
            </div>
          </div>
        </div>
      </article>`;
    }).join('');
  };

  const guardarPayload = async (datos) => {
    const out = await reqApi('/api/gestor/noticias', 'POST', { datos });
    const saved = out.noticia;
    const idx = items.findIndex((x) => Number(x.id) === Number(saved.id));
    if (idx >= 0) items[idx] = saved;
    else items = [saved, ...items];
    activarSmartDock({ motivo: 'noticias' });
    return saved;
  };

  const cargar = async () => {
    const btn = $('ntBtnSync');
    wiSpin(btn, true);
    try {
      const data = await reqApi('/api/gestor/noticias');
      const rem = Array.isArray(data.noticias) ? data.noticias : [];
      const ids = new Set(rem.map((x) => Number(x.id)));
      const pendientes = NOTICIAS_SEED
        .filter((s) => !ids.has(Number(s.id)))
        .map((s) => ({ ...normalizarNoticiaDto(s, s.id), actualizado: '' }));
      items = [...rem, ...pendientes];
      render();
    } catch (err) {
      if ($('ntList')) $('ntList').innerHTML = `<p class="nt-empty">${esc(err?.message || 'Error cargando noticias.')}</p>`;
    } finally {
      wiSpin(btn, false);
    }
  };

  const agregarUrl = () => {
    const inp = $('ntImgAdd');
    const url = inp instanceof HTMLInputElement ? inp.value.trim() : '';
    if (!url) return;
    const nuevas = parseImgsNoticia(url).filter((u) => !galeria.includes(u));
    if (nuevas.length) {
      galeria = [...galeria, ...nuevas];
      renderGaleria();
    }
    if (inp instanceof HTMLInputElement) inp.value = '';
  };

  $('ntBtnAddImg')?.addEventListener('click', agregarUrl);
  $('ntImgAdd')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); agregarUrl(); }
  });

  $('ntGalGrid')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-g-act]') : null;
    if (!b) return;
    const idx = Number(b.getAttribute('data-idx') || 0);
    const act = b.getAttribute('data-g-act');
    if (act === 'rm') {
      if (galeria.length <= 1) return Notificacion('Mantén al menos 1 imagen de portada.', 'info');
      galeria.splice(idx, 1);
    } else if (act === 'left' && idx > 0) {
      [galeria[idx - 1], galeria[idx]] = [galeria[idx], galeria[idx - 1]];
    } else if (act === 'right' && idx < galeria.length - 1) {
      [galeria[idx + 1], galeria[idx]] = [galeria[idx], galeria[idx + 1]];
    }
    renderGaleria();
  });

  $('ntBtnR2')?.addEventListener('click', () => $('ntR2File')?.click());
  $('ntR2File')?.addEventListener('change', async (e) => {
    const inp = e.target;
    if (!(inp instanceof HTMLInputElement) || !inp.files?.length) return;
    const files = [...inp.files];
    const btn = $('ntBtnR2');
    wiSpin(btn, true, 'Subiendo...');
    try {
      const { subirImagenR2 } = await import('@core/servicios/r2Storage.js');
      const urls = [];
      for (const f of files) {
        const up = await subirImagenR2(f, 'noticias');
        if (up?.url) urls.push(up.url);
      }
      if (urls.length) {
        galeria = [...galeria, ...urls.filter((u) => !galeria.includes(u))];
        renderGaleria();
        Notificacion(`${urls.length} ${urls.length === 1 ? 'foto subida' : 'fotos subidas'} en WebP.`, 'success');
      }
    } catch (err) {
      Notificacion(err?.message || 'Error subiendo a R2.', 'error');
    } finally {
      inp.value = '';
      wiSpin(btn, false);
    }
  });

  $('ntBadgeChips')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-nt-badge]') : null;
    if (b && $('ntBadge')) $('ntBadge').value = b.getAttribute('data-nt-badge') || '';
  });

  ['ntTitulo', 'ntDesc', 'ntWsMsg'].forEach((id) => $(id)?.addEventListener('input', syncCounters));

  $('ntFiltros')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-nt-est]') : null;
    if (!b) return;
    filtro = b.getAttribute('data-nt-est') || 'todas';
    $('ntFiltros')?.querySelectorAll('[data-nt-est]').forEach((x) => x.classList.toggle('is-on', x === b));
    render();
  });

  $('ntBtnSync')?.addEventListener('click', cargar);
  $('ntBtnNueva')?.addEventListener('click', () => { limpiar(); $('ntTitulo')?.focus(); });
  $('ntBtnLimpiar')?.addEventListener('click', limpiar);

  $('ntList')?.addEventListener('change', async (e) => {
    const inp = e.target instanceof HTMLInputElement ? e.target : null;
    if (!inp || inp.getAttribute('data-nt-act') !== 'toggle') return;
    const id = Number(inp.getAttribute('data-id') || 0);
    const hit = items.find((x) => Number(x.id) === id);
    if (!hit) return;
    const nextActivo = inp.checked;
    try {
      const saved = await guardarPayload({ ...hit, activo: nextActivo });
      if (editId === Number(saved.id) && $('ntActivo') instanceof HTMLInputElement) $('ntActivo').checked = nextActivo;
      render();
      Notificacion(nextActivo ? `#${saved.id} publicada en vivo.` : `#${saved.id} pasada a borrador.`, 'success');
    } catch (err) {
      inp.checked = !nextActivo;
      Notificacion(err?.message || 'Error cambiando visibilidad.', 'error');
    }
  });

  $('ntList')?.addEventListener('click', async (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-nt-act]') : null;
    if (!b || b.tagName === 'INPUT') return;
    const id = Number(b.getAttribute('data-id') || 0);
    const act = b.getAttribute('data-nt-act');
    const hit = items.find((x) => Number(x.id) === id);
    if (!hit) return;
    if (act === 'edit') { cargarForm(hit); $('ntTitulo')?.focus(); return; }
    if (act === 'dup') { cargarForm(hit, { comoCopia: true }); $('ntTitulo')?.focus(); return; }
    if (act === 'pin') {
      try {
        const saved = await guardarPayload({ ...hit, pin: !hit.pin });
        if (editId === Number(saved.id) && $('ntPin') instanceof HTMLInputElement) $('ntPin').checked = Boolean(saved.pin);
        render();
        Notificacion(saved.pin ? `#${saved.id} fijada arriba.` : `#${saved.id} desfijada.`, 'success');
      } catch (err) {
        Notificacion(err?.message || 'Error actualizando fijado.', 'error');
      }
      return;
    }
    if (act === 'del') {
      const ok = await wiConfirmar(`¿Eliminar la noticia #${id}?`, { titulo: 'Eliminar Noticia', tipo: 'danger', siTexto: 'Eliminar', noTexto: 'Cancelar' });
      if (!ok) return;
      try {
        if (hit.actualizado) {
          await reqApi(`/api/gestor/noticias?id=${id}`, 'DELETE');
          activarSmartDock({ motivo: 'noticias' });
        }
        items = items.filter((x) => Number(x.id) !== id);
        if (editId === id) limpiar();
        else render();
        Notificacion(`Noticia #${id} eliminada.`, 'success');
      } catch (err) {
        Notificacion(err?.message || 'Error eliminando noticia.', 'error');
      }
    }
  });

  $('ntForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('ntBtnSave');
    wiSpin(btn, true, 'Guardando...');
    try {
      const idVal = Number($('ntId')?.value || 0);
      const saved = await guardarPayload({
        ...(idVal >= 30001 ? { id: idVal } : {}),
        langId: $('ntLangId')?.value || wiUid(20),
        activo: Boolean($('ntActivo') instanceof HTMLInputElement && $('ntActivo').checked),
        pin: Boolean($('ntPin') instanceof HTMLInputElement && $('ntPin').checked),
        lang: $('ntLang')?.value || 'es',
        badge: $('ntBadge')?.value?.trim() || 'Aviso',
        titulo: $('ntTitulo')?.value?.trim() || '',
        descripcion: $('ntDesc')?.value?.trim() || '',
        flyerImg: galeria.join(',') || DEF_IMG,
        fechaInicio: $('ntInicio')?.value || '',
        fechaFin: $('ntFin')?.value || '',
        wsMsg: $('ntWsMsg')?.value?.trim() || ''
      });
      limpiar();
      Notificacion(`Noticia #${saved.id} guardada en D1.`, 'success');
    } catch (err) {
      Notificacion(err?.message || 'No se pudo guardar.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  limpiar();
  cargar();
}

export const init = inicializarNoticias;
