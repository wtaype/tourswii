// src/feature/personal/modulos/noticias/noticias.js
// Controlador /personal/noticias (D1 30001+ · 0 Firestore · wiUid agnóstico)

import { wiUid } from '@widev/datauid.js';
import { wiSpin } from '@widev/spin.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { Notificacion } from '@widev/mensajes.js';
import { NOTICIAS_SEED, estadoNoticiaCalc, normalizarNoticiaDto } from '@semillas/tablas/noticiasTabla.js';
import { obtenerHeadersGestor } from '@servicios/firebase.js';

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

  const limpiar = () => {
    $('ntForm')?.reset();
    if ($('ntId')) $('ntId').value = '';
    if ($('ntLangId')) $('ntLangId').value = wiUid(20);
    if ($('ntBadge')) $('ntBadge').value = 'Temporada';
    if ($('ntImg')) $('ntImg').value = '/repowii/01_portada_bodyboarding.webp';
    if ($('ntEdTit')) $('ntEdTit').textContent = 'Nueva Noticia';
  };

  const cargarForm = (n) => {
    if ($('ntId')) $('ntId').value = String(n.id);
    if ($('ntLangId')) $('ntLangId').value = n.langId || wiUid(20);
    if ($('ntActivo')) $('ntActivo').value = n.activo ? '1' : '0';
    if ($('ntLang')) $('ntLang').value = n.lang || 'es';
    if ($('ntBadge')) $('ntBadge').value = n.badge || 'Aviso';
    if ($('ntPin')) $('ntPin').value = n.pin ? '1' : '0';
    if ($('ntTitulo')) $('ntTitulo').value = n.titulo || '';
    if ($('ntDesc')) $('ntDesc').value = n.descripcion || '';
    if ($('ntImg')) $('ntImg').value = n.flyerImg || '/repowii/01_portada_bodyboarding.webp';
    if ($('ntInicio')) $('ntInicio').value = String(n.fechaInicio || '').replace(/\//g, '-');
    if ($('ntFin')) $('ntFin').value = String(n.fechaFin || '').replace(/\//g, '-');
    if ($('ntWsMsg')) $('ntWsMsg').value = n.wsMsg || '';
    if ($('ntEdTit')) $('ntEdTit').textContent = `Editando #${n.id}`;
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

    listEl.innerHTML = vis.map((n) => `
      <article class="nt-card">
        <img src="${esc(String(n.flyerImg || '').split(/[\n,|]+/)[0].trim() || '/repowii/01_portada_bodyboarding.webp')}" alt="${esc(n.titulo)}" loading="lazy" />
        <div>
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
              <button type="button" class="nt-ico" data-nt-act="edit" data-id="${n.id}" title="Editar"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="nt-ico is-del" data-nt-act="del" data-id="${n.id}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
            </div>
          </div>
        </div>
      </article>`).join('');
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

  $('ntList')?.addEventListener('click', async (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-nt-act]') : null;
    if (!b) return;
    const id = Number(b.getAttribute('data-id') || 0);
    const act = b.getAttribute('data-nt-act');
    const hit = items.find((x) => Number(x.id) === id);
    if (!hit) return;
    if (act === 'edit') { cargarForm(hit); $('ntTitulo')?.focus(); return; }
    if (act === 'del') {
      const ok = await wiConfirmar(`¿Eliminar la noticia #${id}?`, { titulo: 'Eliminar Noticia', tipo: 'danger', siTexto: 'Eliminar', noTexto: 'Cancelar' });
      if (!ok) return;
      try {
        if (hit.actualizado) await reqApi(`/api/gestor/noticias?id=${id}`, 'DELETE');
        items = items.filter((x) => Number(x.id) !== id);
        if (Number($('ntId')?.value) === id) limpiar();
        render();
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
      const out = await reqApi('/api/gestor/noticias', 'POST', {
        datos: {
          ...(idVal >= 30001 ? { id: idVal } : {}),
          langId: $('ntLangId')?.value || wiUid(20),
          activo: $('ntActivo')?.value === '1',
          lang: $('ntLang')?.value || 'es',
          badge: $('ntBadge')?.value?.trim() || 'Aviso',
          pin: $('ntPin')?.value === '1',
          titulo: $('ntTitulo')?.value?.trim() || '',
          descripcion: $('ntDesc')?.value?.trim() || '',
          flyerImg: $('ntImg')?.value?.trim() || '/repowii/01_portada_bodyboarding.webp',
          fechaInicio: $('ntInicio')?.value || '',
          fechaFin: $('ntFin')?.value || '',
          wsMsg: $('ntWsMsg')?.value?.trim() || ''
        }
      });
      const saved = out.noticia;
      const idx = items.findIndex((x) => Number(x.id) === Number(saved.id));
      if (idx >= 0) items[idx] = saved;
      else items = [saved, ...items];
      limpiar();
      render();
      Notificacion(`Noticia #${saved.id} guardada.`, 'success');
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
