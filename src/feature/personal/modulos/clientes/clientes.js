// src/feature/personal/modulos/clientes/clientes.js
// 👥 Controlador /personal/clientes — Moderación Cloudflare D1 (Aceptar / Declinar / Responder / Verificar)

import { wiSpin } from '@widev/spin.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { Notificacion } from '@widev/mensajes.js';
import { wiTiempo, formatearFechaHora, parseFechaD1 } from '@widev/fecha.js';
import { wiflags } from '@widev/flags.js';
import { imgwii } from '@widev/imgwii.js';
import { wiGaleria } from '@widev/galeria.js';
import { filtrarOrdenarReviews, renderFotosReview, PAISES_90, CIUDADES_ISO } from '@feature/tours/lib/listaPais.js';
import { loadAuth } from '@feature/auth/firebaseLoader.js';

const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function getAdminToken() {
  const { auth, onAuthStateChanged } = await loadAuth();
  if (!auth) throw new Error('Firebase Auth no disponible.');
  let user = auth.currentUser;
  if (!user) {
    user = await new Promise((resolve) => {
      const stop = onAuthStateChanged(auth, (u) => { stop(); resolve(u); });
      setTimeout(() => resolve(auth.currentUser), 2500);
    });
  }
  if (!user) throw new Error('Sesión expirada. Vuelve a iniciar sesión.');
  return user.getIdToken();
}

export function inicializarClientes() {
  const panel = $('panel-clientes');
  if (!panel || panel.dataset.clReady === '1') return;
  panel.dataset.clReady = '1';

  let estadoFiltro = 'pendiente';
  let slugFiltro = '';
  let diasFiltro = 0;
  let ordenFiltro = 'recientes';
  let queryFiltro = '';
  let items = [];

  const listEl = $('clRevList');
  const syncBtn = $('clBtnSync');

  const apiAdmin = async (path, opts = {}) => {
    const token = await getAdminToken();
    const res = await fetch(path, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(opts.headers || {})
      }
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.ok) throw new Error(json.error || `Error HTTP ${res.status}`);
    return json;
  };

  const renderLista = () => {
    if (!listEl) return;
    const porTour = items.filter((r) => (!slugFiltro || r.tourSlug === slugFiltro));
    const filtradas = filtrarOrdenarReviews(porTour, { dias: diasFiltro, orden: ordenFiltro, q: queryFiltro });
    if (!filtradas.length) {
      listEl.innerHTML = `<p class="cl-empty">No hay reseñas que coincidan en "${esc(estadoFiltro)}".</p>`;
      return;
    }

    listEl.innerHTML = filtradas.map((r) => {
      const stars = '<i class="fa-solid fa-star" aria-hidden="true"></i>'.repeat(Math.max(1, Math.min(5, Number(r.rating || 5))));
      const verOn = Number(r.verificada) === 1;
      const flag = r.autorPais ? wiflags(r.autorPais, { lang: 'es', ciudades: CIUDADES_ISO, paises: PAISES_90 }) : { html: '' };
      const ms = parseFechaD1(r.creado);
      const fechaTxt = ms ? `${wiTiempo(ms, 'es')} · ${formatearFechaHora(ms, 'es')}` : '';
      const fotosHtml = renderFotosReview(r.fotos, { wrapCls: 'cl-fotos', imgCls: 'cl-rev-foto', alt: r.autorNombre || 'Viajero', size: 64 });
      return `
      <article class="cl-card" data-rev-id="${Number(r.id)}">
        <div class="cl-card-top">
          <div class="cl-meta">
            <strong>${esc(r.autorNombre)}</strong>
            ${r.autorPais ? `<span class="cl-chip">${flag.html || ''}${esc(r.autorPais)}</span>` : ''}
            ${r.autorEmail ? `<span class="cl-chip">${esc(r.autorEmail)}</span>` : ''}
            <span class="cl-chip is-${esc(r.estado)}">${esc(r.estado.toUpperCase())}</span>
            <span class="cl-chip">${esc(r.tourSlug)}</span>
            ${fechaTxt ? `<span class="cl-chip"><i class="fa-regular fa-clock" aria-hidden="true"></i> ${esc(fechaTxt)}</span>` : ''}
          </div>
          <span class="cl-stars" aria-label="${Number(r.rating)}/5">${stars}</span>
        </div>

        <p class="cl-comment">${esc(r.comentario)}</p>
        ${fotosHtml}

        <div class="cl-reply-box">
          <input type="text" class="cl-reply-inp" data-cl-reply value="${esc(r.respuestaGestor || '')}" placeholder="Escribe una respuesta oficial del equipo..." />
          <button type="button" class="cl-btn" data-cl-act="responder" data-id="${Number(r.id)}">
            <i class="fa-solid fa-paper-plane" aria-hidden="true"></i> Responder
          </button>
        </div>

        <div class="cl-card-btns">
          ${r.estado !== 'aprobada' ? `<button type="button" class="cl-btn is-ok" data-cl-act="aprobar" data-id="${Number(r.id)}"><i class="fa-solid fa-check"></i> Aceptar</button>` : ''}
          ${r.estado !== 'rechazada' ? `<button type="button" class="cl-btn is-no" data-cl-act="declinar" data-id="${Number(r.id)}"><i class="fa-solid fa-xmark"></i> Declinar</button>` : ''}
          <button type="button" class="cl-btn ${verOn ? 'is-on' : ''}" data-cl-act="verificar" data-val="${verOn ? '0' : '1'}" data-id="${Number(r.id)}">
            <i class="fa-solid fa-shield-halved"></i> ${verOn ? 'Verificado ✓' : 'Marcar verificado'}
          </button>
          <button type="button" class="cl-btn is-del" data-cl-act="eliminar" data-id="${Number(r.id)}">
            <i class="fa-solid fa-trash"></i> Eliminar
          </button>
        </div>
      </article>`;
    }).join('');
    imgwii.ver(listEl);
    if (!window.__twClientesGaleria) {
      window.__twClientesGaleria = wiGaleria('.cl-rev-foto', { altFallback: 'Reseña' });
    }
  };

  const cargar = async () => {
    wiSpin(syncBtn, true, 'Cargando...');
    try {
      const data = await apiAdmin(`/api/gestor/reviews?estado=${encodeURIComponent(estadoFiltro)}`);
      items = data.reviews || [];
      const c = data.conteo || {};
      if ($('clCntPend')) $('clCntPend').textContent = `(${c.pendiente || 0})`;
      if ($('clCntApro')) $('clCntApro').textContent = `(${c.aprobada || 0})`;
      if ($('clCntRech')) $('clCntRech').textContent = `(${c.rechazada || 0})`;
      if ($('clCntTodas')) $('clCntTodas').textContent = `(${c.todas || 0})`;
      if ($('clPendBadge')) $('clPendBadge').textContent = `${c.pendiente || 0} pendientes`;
      renderLista();
    } catch (err) {
      if (listEl) listEl.innerHTML = `<p class="cl-empty">${esc(err?.message || 'No se pudo conectar con /api/gestor/reviews (D1).')}</p>`;
    } finally {
      wiSpin(syncBtn, false);
    }
  };

  $('clFiltros')?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-cl-estado]') : null;
    if (!btn) return;
    estadoFiltro = btn.getAttribute('data-cl-estado') || 'pendiente';
    $('clFiltros')?.querySelectorAll('[data-cl-estado]').forEach((b) => b.classList.toggle('is-active', b === btn));
    cargar();
  });

  $('clTourFilter')?.addEventListener('change', (e) => {
    slugFiltro = e.target instanceof HTMLSelectElement ? e.target.value : '';
    renderLista();
  });

  $('clFechaFilter')?.addEventListener('change', (e) => {
    diasFiltro = e.target instanceof HTMLSelectElement ? Number(e.target.value || 0) : 0;
    renderLista();
  });

  $('clOrden')?.addEventListener('change', (e) => {
    ordenFiltro = e.target instanceof HTMLSelectElement ? e.target.value : 'recientes';
    renderLista();
  });

  $('clSearch')?.addEventListener('input', (e) => {
    queryFiltro = e.target instanceof HTMLInputElement ? e.target.value.trim() : '';
    renderLista();
  });

  syncBtn?.addEventListener('click', cargar);

  listEl?.addEventListener('click', async (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-cl-act]') : null;
    if (!(btn instanceof HTMLButtonElement)) return;
    const id = Number(btn.getAttribute('data-id') || 0);
    const accion = btn.getAttribute('data-cl-act') || '';
    if (!id || !accion) return;

    if (accion === 'eliminar') {
      const ok = await wiConfirmar('¿Eliminar permanentemente esta reseña de Cloudflare D1?', {
        titulo: 'Eliminar Reseña',
        tipo: 'danger',
        siTexto: 'Eliminar',
        noTexto: 'Cancelar'
      });
      if (!ok) return;
    }

    const card = btn.closest('.cl-card');
    const respuesta = card?.querySelector('[data-cl-reply]')?.value?.trim() || '';
    const verificada = btn.getAttribute('data-val') === '1';

    wiSpin(btn, true);
    try {
      await apiAdmin('/api/gestor/reviews', {
        method: 'POST',
        body: JSON.stringify({ id, accion, respuesta, verificada })
      });
      Notificacion('Reseña actualizada en D1.', 'success');
      await cargar();
    } catch (err) {
      Notificacion(err?.message || 'Error moderando reseña.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  cargar();
}

export const init = inicializarClientes;
