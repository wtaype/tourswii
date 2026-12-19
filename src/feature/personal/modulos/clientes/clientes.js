// src/feature/personal/modulos/clientes/clientes.js
// 👥 Controlador /personal/clientes — Reservas Directas (Firestore) + Moderación Reviews (Cloudflare D1)

import { wiSpin } from '@widev/spin.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { Notificacion } from '@widev/mensajes.js';
import { wiTiempo, formatearFechaHora, parseFechaD1 } from '@widev/fecha.js';
import { wiflags } from '@widev/flags.js';
import { imgwii } from '@widev/imgwii.js';
import { wiGaleria } from '@widev/galeria.js';
import { filtrarOrdenarReviews, renderFotosReview, PAISES_90, CIUDADES_ISO } from '@feature/tours/lib/listaPais.js';
import { getDb, obtenerHeadersGestor } from '@servicios/firebase.js';
import { buildWaUrl } from '@semillas/configurar.js';
import { COLECCION_RESERVAS, ahoraPeru } from '@feature/reservar/reservasDb.js';

const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ESTADOS_RES = [
  ['pendiente', 'Pendientes'],
  ['confirmada', 'Confirmadas'],
  ['completada', 'Completadas'],
  ['cancelada', 'Canceladas'],
  ['todas', 'Todas']
];

const ESTADOS_REV = [
  ['pendiente', 'Pendientes'],
  ['aprobada', 'Aprobadas'],
  ['rechazada', 'Declinadas'],
  ['todas', 'Todas']
];

let _fsApi = null;
const getFsApi = () => (_fsApi ||= import('firebase/firestore/lite'));

const toMs = (v) => {
  if (!v) return 0;
  if (typeof v?.toMillis === 'function') return v.toMillis();
  if (typeof v?.seconds === 'number') return v.seconds * 1000;
  const p = parseFechaD1(String(v));
  return p || Date.parse(String(v)) || 0;
};

const fmtTotal = (r = {}) => (r.moneda === 'pen' ? `S/ ${Number(r.totalEstimado || 0).toFixed(2)}` : `$ ${Number(r.totalEstimado || 0).toFixed(2)} USD`);

async function apiGestor(path, opts = {}) {
  const hdrs = await obtenerHeadersGestor(true);
  if (!hdrs) throw new Error('Sesión expirada. Vuelve a iniciar sesión.');
  const res = await fetch(path, { ...opts, headers: { ...hdrs, ...(opts.headers || {}) } });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.ok === false) throw new Error(json.error || `Error HTTP ${res.status}`);
  return json;
}

export function inicializarClientes() {
  const panel = $('panel-clientes');
  if (!panel || panel.dataset.clReady === '1') return;
  panel.dataset.clReady = '1';

  let tab = 'reservas';
  let estadoRes = 'pendiente';
  let estadoRev = 'pendiente';
  let tourVal = '';
  let tourIdSel = '';
  let diasFiltro = 0;
  let ordenFiltro = 'recientes';
  let queryFiltro = '';
  let reservas = [];
  let reviews = [];
  let revConteo = {};
  let revLoaded = false;

  const listEl = $('clMainList');
  const filtrosEl = $('clFiltros');
  const syncBtn = $('clBtnSync');
  const tourSel = $('clTourFilter');

  const renderFiltros = () => {
    if (!filtrosEl) return;
    const defs = tab === 'reservas' ? ESTADOS_RES : ESTADOS_REV;
    const activo = tab === 'reservas' ? estadoRes : estadoRev;
    const counts = tab === 'reservas'
      ? {
          pendiente: reservas.filter((r) => r.estado === 'pendiente').length,
          confirmada: reservas.filter((r) => r.estado === 'confirmada').length,
          completada: reservas.filter((r) => r.estado === 'completada').length,
          cancelada: reservas.filter((r) => r.estado === 'cancelada').length,
          todas: reservas.length
        }
      : { pendiente: revConteo.pendiente || 0, aprobada: revConteo.aprobada || 0, rechazada: revConteo.rechazada || 0, todas: revConteo.todas || 0 };

    filtrosEl.innerHTML = defs.map(([k, lbl]) => `
      <button type="button" class="cl-filter ${activo === k ? 'is-active' : ''}" data-cl-estado="${k}">
        <span>${lbl}</span><b>(${counts[k] || 0})</b>
      </button>`).join('');

    if ($('clPendBadge')) $('clPendBadge').textContent = `${counts.pendiente || 0} pendientes`;
    if ($('clTabResCnt')) $('clTabResCnt').textContent = `(${reservas.length})`;
    if ($('clTabRevCnt') && revLoaded) $('clTabRevCnt').textContent = `(${revConteo.pendiente ?? reviews.length})`;
  };

  const renderReservas = () => {
    if (!listEl) return;
    const q = queryFiltro.toLowerCase();
    const hoyIso = ahoraPeru().iso;
    const hoyMs = Date.parse(`${hoyIso}T00:00:00Z`) || Date.now();

    const lista = reservas
      .filter((r) => estadoRes === 'todas' || r.estado === estadoRes)
      .filter((r) => !tourIdSel || String(r.tourId) === String(tourIdSel) || r.tourSlug === tourVal)
      .filter((r) => {
        if (!diasFiltro) return true;
        const ms = Date.parse(`${r.fecha}T12:00:00Z`);
        if (!ms) return true;
        const diffDias = (ms - hoyMs) / 86400000;
        return diasFiltro === 1 ? r.fecha === hoyIso : diffDias >= -1 && diffDias <= diasFiltro;
      })
      .filter((r) => !q || [r.codigo, r.clienteNombre, r.clienteEmail, r.clienteWhatsapp, r.tourTitulo, r.tourId, r.recojoDetalle, r.notas]
        .some((v) => String(v || '').toLowerCase().includes(q)))
      .sort((a, b) => {
        if (ordenFiltro === 'antiguas') return toMs(a.creado) - toMs(b.creado);
        if (ordenFiltro === 'proxima') return String(a.fecha || '').localeCompare(String(b.fecha || ''));
        return toMs(b.creado) - toMs(a.creado);
      });

    if (!lista.length) {
      listEl.innerHTML = `<p class="cl-empty">No hay reservas en "${esc(estadoRes)}" con estos filtros.</p>`;
      return;
    }

    listEl.innerHTML = lista.map((r) => {
      const creadoMs = toMs(r.creado);
      const tiempoTxt = creadoMs ? `${wiTiempo(creadoMs, 'es')} · ${formatearFechaHora(creadoMs, 'es')}` : '';
      const waMsg = `¡Hola ${r.clienteNombre}! Confirmamos tu reserva ${r.codigo} para ${r.tourTitulo} el ${r.fecha} (${r.hora}), ${r.pax} pax. ¡Te esperamos en Huacachina!`;
      const waUrl = buildWaUrl(waMsg, r.clienteWhatsapp);
      return `
      <article class="cl-card" data-res-id="${esc(r.codigo)}">
        <div class="cl-card-top">
          <div class="cl-meta">
            <span class="cl-chip is-cod">${esc(r.codigo)}</span>
            <span class="cl-chip is-${esc(r.estado || 'pendiente')}">${esc(String(r.estado || 'pendiente').toUpperCase())}</span>
            <span class="cl-chip">#${esc(r.tourId)} · ${esc(r.tourTitulo)}</span>
            <span class="cl-chip"><i class="fa-regular fa-calendar"></i> ${esc(r.fecha)} · ${esc(r.hora)}</span>
            <span class="cl-chip ${r.correoEnviado ? 'is-confirmada' : ''}">
              <i class="fa-regular fa-envelope"></i> ${r.correoEnviado ? 'Correo ✓' : 'Sin correo'}
            </span>
          </div>
          <span class="cl-res-price">${Number(r.pax || 1)} pax · ${esc(fmtTotal(r))}</span>
        </div>

        <div class="cl-res-grid">
          <div><strong>Turista:</strong> ${esc(r.clienteNombre)} (${esc(r.idioma || 'es')})</div>
          <div><strong>Email:</strong> <a class="cl-res-link" href="mailto:${esc(r.clienteEmail)}">${esc(r.clienteEmail)}</a></div>
          <div><strong>WhatsApp:</strong> <a class="cl-res-link" href="${esc(waUrl)}" target="_blank" rel="noopener">${esc(r.clienteWhatsapp)}</a></div>
          <div><strong>${r.recojoTipo === 'hotel' ? 'Hotel recojo:' : 'Encuentro:'}</strong> ${esc(r.recojoDetalle || r.puntoEncuentro || '-')}</div>
        </div>
        ${r.notas ? `<p class="cl-comment"><strong>Notas:</strong> ${esc(r.notas)}</p>` : ''}
        ${tiempoTxt ? `<div class="cl-meta"><span class="cl-chip"><i class="fa-regular fa-clock"></i> Recibida ${esc(tiempoTxt)}</span></div>` : ''}

        <div class="cl-card-btns">
          ${r.estado !== 'confirmada' ? `<button type="button" class="cl-btn is-ok" data-res-act="confirmar" data-id="${esc(r.codigo)}"><i class="fa-solid fa-check"></i> Confirmar</button>` : ''}
          <button type="button" class="cl-btn is-mail" data-res-act="correo" data-id="${esc(r.codigo)}">
            <i class="fa-solid fa-paper-plane"></i> ${r.estado !== 'confirmada' ? 'Confirmar + Correo' : 'Reenviar Correo'}
          </button>
          <a class="cl-btn is-wa" href="${esc(waUrl)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
          ${r.estado !== 'completada' && r.estado !== 'cancelada' ? `<button type="button" class="cl-btn" data-res-act="completar" data-id="${esc(r.codigo)}"><i class="fa-solid fa-flag-checkered"></i> Completar</button>` : ''}
          ${r.estado !== 'cancelada' ? `<button type="button" class="cl-btn is-no" data-res-act="cancelar" data-id="${esc(r.codigo)}"><i class="fa-solid fa-ban"></i> Cancelar</button>` : ''}
          <button type="button" class="cl-btn is-del" data-res-act="eliminar" data-id="${esc(r.codigo)}"><i class="fa-solid fa-trash"></i> Eliminar</button>
        </div>
      </article>`;
    }).join('');
  };

  const renderReviews = () => {
    if (!listEl) return;
    const porTour = reviews.filter((r) => !tourVal || r.tourSlug === tourVal);
    const filtradas = filtrarOrdenarReviews(porTour, { dias: diasFiltro, orden: ordenFiltro, q: queryFiltro });
    if (!filtradas.length) {
      listEl.innerHTML = `<p class="cl-empty">No hay reseñas que coincidan en "${esc(estadoRev)}".</p>`;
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
          <button type="button" class="cl-btn" data-cl-act="responder" data-id="${Number(r.id)}"><i class="fa-solid fa-paper-plane"></i> Responder</button>
        </div>
        <div class="cl-card-btns">
          ${r.estado !== 'aprobada' ? `<button type="button" class="cl-btn is-ok" data-cl-act="aprobar" data-id="${Number(r.id)}"><i class="fa-solid fa-check"></i> Aceptar</button>` : ''}
          ${r.estado !== 'rechazada' ? `<button type="button" class="cl-btn is-no" data-cl-act="declinar" data-id="${Number(r.id)}"><i class="fa-solid fa-xmark"></i> Declinar</button>` : ''}
          <button type="button" class="cl-btn ${verOn ? 'is-on' : ''}" data-cl-act="verificar" data-val="${verOn ? '0' : '1'}" data-id="${Number(r.id)}">
            <i class="fa-solid fa-shield-halved"></i> ${verOn ? 'Verificado ✓' : 'Marcar verificado'}
          </button>
          <button type="button" class="cl-btn is-del" data-cl-act="eliminar" data-id="${Number(r.id)}"><i class="fa-solid fa-trash"></i> Eliminar</button>
        </div>
      </article>`;
    }).join('');

    imgwii.ver(listEl);
    if (!window.__twClientesGaleria) window.__twClientesGaleria = wiGaleria('.cl-rev-foto', { altFallback: 'Reseña' });
  };

  const renderActual = () => {
    renderFiltros();
    tab === 'reservas' ? renderReservas() : renderReviews();
  };

  const cargarReservas = async () => {
    wiSpin(syncBtn, true, 'Cargando...');
    try {
      const [db, fs] = await Promise.all([getDb(), getFsApi()]);
      const snap = await fs.getDocs(fs.query(fs.collection(db, COLECCION_RESERVAS), fs.orderBy('creado', 'desc'), fs.limit(120)));
      reservas = snap.docs.map((d) => ({ ...d.data(), codigo: d.id }));
      renderActual();
    } catch (err) {
      if (listEl) listEl.innerHTML = `<p class="cl-empty">${esc(err?.message || 'No se pudieron leer las reservas desde Firestore (App Check / Reglas).')}</p>`;
    } finally {
      wiSpin(syncBtn, false);
    }
  };

  const cargarReviews = async () => {
    wiSpin(syncBtn, true, 'Cargando...');
    try {
      const data = await apiGestor(`/api/gestor/reviews?estado=${encodeURIComponent(estadoRev)}`);
      reviews = data.reviews || [];
      revConteo = data.conteo || {};
      revLoaded = true;
      renderActual();
    } catch (err) {
      if (listEl) listEl.innerHTML = `<p class="cl-empty">${esc(err?.message || 'No se pudo conectar con /api/gestor/reviews (D1).')}</p>`;
    } finally {
      wiSpin(syncBtn, false);
    }
  };

  $('clTabs')?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-cl-tab]') : null;
    if (!btn) return;
    tab = btn.getAttribute('data-cl-tab') || 'reservas';
    $('clTabs')?.querySelectorAll('[data-cl-tab]').forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (tab === 'reviews' && !revLoaded) cargarReviews();
    else renderActual();
  });

  filtrosEl?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-cl-estado]') : null;
    if (!btn) return;
    const est = btn.getAttribute('data-cl-estado') || 'pendiente';
    if (tab === 'reservas') {
      estadoRes = est;
      renderActual();
    } else {
      estadoRev = est;
      cargarReviews();
    }
  });

  tourSel?.addEventListener('change', () => {
    tourVal = tourSel.value || '';
    tourIdSel = tourSel.selectedOptions?.[0]?.getAttribute('data-tour-id') || '';
    renderActual();
  });

  $('clFechaFilter')?.addEventListener('change', (e) => {
    diasFiltro = e.target instanceof HTMLSelectElement ? Number(e.target.value || 0) : 0;
    renderActual();
  });

  $('clOrden')?.addEventListener('change', (e) => {
    ordenFiltro = e.target instanceof HTMLSelectElement ? e.target.value : 'recientes';
    renderActual();
  });

  $('clSearch')?.addEventListener('input', (e) => {
    queryFiltro = e.target instanceof HTMLInputElement ? e.target.value.trim() : '';
    renderActual();
  });

  syncBtn?.addEventListener('click', () => (tab === 'reservas' ? cargarReservas() : cargarReviews()));

  listEl?.addEventListener('click', async (e) => {
    // 1. Acciones sobre Reservas (Firestore + Correo)
    const resBtn = e.target instanceof Element ? e.target.closest('[data-res-act]') : null;
    if (resBtn instanceof HTMLButtonElement) {
      const codigo = resBtn.getAttribute('data-id') || '';
      const act = resBtn.getAttribute('data-res-act') || '';
      const r = reservas.find((x) => x.codigo === codigo);
      if (!r || !act) return;

      if (act === 'eliminar' || act === 'cancelar') {
        const esDel = act === 'eliminar';
        const ok = await wiConfirmar(
          esDel ? `¿Eliminar definitivamente la reserva ${codigo}?` : `¿Marcar como cancelada la reserva ${codigo}?`,
          { titulo: esDel ? 'Eliminar Reserva' : 'Cancelar Reserva', tipo: esDel ? 'danger' : 'warning', siTexto: esDel ? 'Eliminar' : 'Cancelar reserva', noTexto: 'Volver' }
        );
        if (!ok) return;
      }

      wiSpin(resBtn, true);
      try {
        const [db, fs] = await Promise.all([getDb(), getFsApi()]);
        const ref = fs.doc(db, COLECCION_RESERVAS, codigo);

        if (act === 'eliminar') {
          await fs.deleteDoc(ref);
          reservas = reservas.filter((x) => x.codigo !== codigo);
          Notificacion(`Reserva ${codigo} eliminada de Firestore.`, 'success');
          renderActual();
          return;
        }

        const estadoMap = { confirmar: 'confirmada', correo: 'confirmada', completar: 'completada', cancelar: 'cancelada' };
        const nuevoEstado = estadoMap[act] || r.estado || 'pendiente';
        const envioCorreo = act === 'correo';
        let correoOk = false;
        let correoSkipped = false;

        if (envioCorreo) {
          const resMail = await apiGestor('/api/correo/enviar', {
            method: 'POST',
            body: JSON.stringify({
              tipo: 'reserva-tour',
              estadoForzado: 'confirmada',
              reserva: { ...r, creado: undefined, actualizado: undefined, estado: 'confirmada' }
            })
          });
          correoSkipped = Boolean(resMail?.skipped);
          correoOk = Boolean(resMail?.ok && !correoSkipped);
        }

        const patch = { estado: nuevoEstado, actualizado: fs.serverTimestamp(), ...(correoOk ? { correoEnviado: true } : {}) };
        await fs.updateDoc(ref, patch);
        r.estado = nuevoEstado;
        if (correoOk) r.correoEnviado = true;

        Notificacion(
          envioCorreo
            ? (correoOk ? `Confirmada ${codigo} y correo enviado al turista.` : `Confirmada ${codigo} en Firestore (enlaza Service Binding CORREO para enviar email).`)
            : `Reserva ${codigo} actualizada a "${nuevoEstado}".`,
          correoSkipped ? 'warning' : 'success'
        );
        renderActual();
      } catch (err) {
        Notificacion(err?.message || 'No se pudo actualizar la reserva en Firestore.', 'error');
      } finally {
        wiSpin(resBtn, false);
      }
      return;
    }

    // 2. Acciones sobre Reviews (D1)
    const revBtn = e.target instanceof Element ? e.target.closest('[data-cl-act]') : null;
    if (!(revBtn instanceof HTMLButtonElement)) return;
    const id = Number(revBtn.getAttribute('data-id') || 0);
    const accion = revBtn.getAttribute('data-cl-act') || '';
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

    const card = revBtn.closest('.cl-card');
    const respuesta = card?.querySelector('[data-cl-reply]')?.value?.trim() || '';
    const verificada = revBtn.getAttribute('data-val') === '1';

    wiSpin(revBtn, true);
    try {
      await apiGestor('/api/gestor/reviews', { method: 'POST', body: JSON.stringify({ id, accion, respuesta, verificada }) });
      Notificacion('Reseña actualizada en D1.', 'success');
      await cargarReviews();
    } catch (err) {
      Notificacion(err?.message || 'Error moderando reseña.', 'error');
    } finally {
      wiSpin(revBtn, false);
    }
  });

  renderFiltros();
  cargarReservas();
}

export const init = inicializarClientes;
