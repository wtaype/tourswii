// src/feature/personal/modulos/clientes/clientes.js
// Controlador /personal/clientes Pro — CRM (70000001+), Reservas (600001+ / ?n=), Reviews D1 y Ajustes WA

import { wiSpin } from '@widev/spin.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { Notificacion } from '@widev/mensajes.js';
import { wicopy } from '@widev/copy.js';
import { wiTiempo, formatearFechaHora, parseFechaD1 } from '@widev/fecha.js';
import { wiflags } from '@widev/flags.js';
import { imgwii } from '@widev/imgwii.js';
import { wiGaleria } from '@widev/galeria.js';
import { avatar as calcIniciales } from '@widev/nombre.js';
import { filtrarOrdenarReviews, renderFotosReview, PAISES_90, CIUDADES_ISO } from '@feature/tours/lib/listaPais.js';
import { obtenerHeadersGestor, getDb } from '@servicios/firebase.js';
import { COLECCION_RESERVAS, ahoraPeru, formatReservaId } from '@feature/reservar/reservasDb.js';
import {
  BASE_CLIENTE_ID,
  BASE_RESERVA_ID,
  PLANTILLAS_WA_DEF,
  getFsApi,
  cargarDatosCrm,
  guardarClienteCrm,
  confirmarReservaConCrm,
  crearReservaManualCrm,
  guardarAjustesCrm,
  eliminarClienteCrm,
  construirEnlaceReserva,
  construirEnlaceResena,
  prepararMensajeWa,
  fmtTotal,
  exportarReservasCsv
} from './crmDb.js';

const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function enviarEstadoReserva(codigo, estado) {
  const headers = await obtenerHeadersGestor(true);
  if (!headers) return { ok: false, error: 'Sesión no disponible' };
  const res = await fetch('/api/correo/enviar', {
    method: 'POST', headers, body: JSON.stringify({ tipo: 'estado-reserva', codigo, estado })
  }).catch(() => null);
  const data = res ? await res.json().catch(() => null) : null;
  if (!res?.ok || data?.ok === false) return { ok: false, error: data?.error || 'Error enviando correo' };
  if (data.recordatorioEmailId || data.clearRecordatorio) {
    const [db, fs] = await Promise.all([getDb(), getFsApi()]);
    const val = data.recordatorioEmailId ? data.recordatorioEmailId : fs.deleteField();
    await fs.updateDoc(fs.doc(db, COLECCION_RESERVAS, codigo), { recordatorioEmailId: val }).catch(() => {});
    const row = reservas.find((x) => x.codigo === codigo);
    if (row) { if (data.recordatorioEmailId) row.recordatorioEmailId = data.recordatorioEmailId; else delete row.recordatorioEmailId; }
  }
  return data;
}

const ESTADOS_RES = [['pendiente', 'Pendientes'], ['hoy', 'Hoy'], ['confirmada', 'Confirmadas'], ['completada', 'Completadas'], ['cancelada', 'Canceladas'], ['todas', 'Todas']];
const ESTADOS_REV = [['todas', 'Todas'], ['aprobada', 'Aprobadas'], ['pendiente', 'Pendientes'], ['rechazada', 'Declinadas']];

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

  const puntoOficial = panel.dataset.punto || 'Av. Ángela Perotti s/n, Huacachina (Ref: Hospedaje Hawka)';
  const hoyIso = panel.dataset.hoy || ahoraPeru().iso;

  let tab = 'general';
  let mode = 'agregar';
  let dirFiltro = 'todos';
  let dirQuery = '';
  let estadoRes = 'todas';
  let resQuery = '';
  let resDias = 0;
  let resTourSlug = '';
  let resTourId = '';
  let estadoRev = 'todas';
  let revQuery = '';
  let revOrden = 'recientes';
  let revTour = '';
  let cliSelId = 0;

  let clientes = [];
  let reservas = [];
  let reviews = [];
  let revConteo = {};
  let revLoaded = false;
  let plantillasWa = { ...PLANTILLAS_WA_DEF };
  let ultCli = BASE_CLIENTE_ID - 1;
  let ultRes = BASE_RESERVA_ID - 1;
  let modalCtx = { url: '', texto: '' };

  const syncBtn = $('clBtnSync');
  const syncTimeEl = $('clSyncTime');

  const syncContadores = () => {
    if ($('clTabCliCnt')) $('clTabCliCnt').textContent = `(${clientes.length})`;
    if ($('clTabResCnt')) $('clTabResCnt').textContent = `(${reservas.length})`;
    if ($('clTabRevCnt') && revLoaded) {
      const pend = Number(revConteo.pendiente || 0);
      $('clTabRevCnt').textContent = pend > 0 ? `(${pend} pend.)` : `(${revConteo.todas ?? reviews.length})`;
    }
    const editId = Number($('clCliEditId')?.value || 0);
    if ($('clNextCliLabel')) $('clNextCliLabel').textContent = editId >= BASE_CLIENTE_ID ? `Editando #${editId}` : `Cliente #${ultCli + 1}`;
    if ($('clNextResLabel')) $('clNextResLabel').textContent = `Reserva #${ultRes + 1}`;
    if ($('clAjUltCli')) $('clAjUltCli').textContent = String(ultCli);
    if ($('clAjUltRes')) $('clAjUltRes').textContent = String(ultRes);
    if ($('clTplRec')) $('clTplRec').value = plantillasWa.recordatorio;
    if ($('clTplConf')) $('clTplConf').value = plantillasWa.confirmar;
    if ($('clTplAgr')) $('clTplAgr').value = plantillasWa.agradecer;
  };

  const syncHorariosManual = () => {
    const tourSel = $('clResTour');
    const horaSel = $('clResHora');
    const monSel = $('clResMoneda');
    const precioInp = $('clResPrecio');
    if (!(tourSel instanceof HTMLSelectElement) || !(horaSel instanceof HTMLSelectElement)) return;
    const opt = tourSel.selectedOptions?.[0];
    const hrs = (opt?.getAttribute('data-horarios') || '3:00 PM').split('|').filter(Boolean);
    horaSel.innerHTML = hrs.map((h) => `<option value="${esc(h)}">${esc(h)}</option>`).join('');
    if (precioInp instanceof HTMLInputElement) {
      const m = monSel instanceof HTMLSelectElement ? monSel.value : 'usd';
      precioInp.value = opt?.getAttribute(m === 'pen' ? 'data-pen' : 'data-usd') || '0';
    }
  };

  const actualizarPreviewMensaje = () => {
    if (mode !== 'recordatorio' && mode !== 'agradecer') return;
    const nom = $('clMsgNombre')?.value.trim() || 'viajero';
    const sel = $('clMsgTour');
    const opt = sel instanceof HTMLSelectElement ? sel.selectedOptions?.[0] : null;
    const slug = opt?.value || '';
    const tit = opt?.getAttribute('data-titulo') || 'Tour Huacachina';
    const cli = clientes.find((c) => c.clienteId === cliSelId);
    const ult = reservas.find((r) => String(r.clienteEmail || '').toLowerCase() === String(cli?.email || '').toLowerCase());
    const lang = cli?.idioma || ult?.idioma || 'es';
    const { texto } = prepararMensajeWa({
      plantilla: plantillasWa[mode],
      vars: {
        nombre: nom,
        codigo: ult?.codigo || '',
        reservaId: ult?.reservaId || ultRes + 1,
        tour: tit,
        fecha: $('clMsgFecha')?.value || hoyIso,
        hora: $('clMsgHora')?.value.trim() || '3:00 PM',
        pax: ult?.pax || 1,
        total: ult ? fmtTotal(ult) : '',
        punto: puntoOficial,
        enlace: ult?.codigo ? construirEnlaceReserva(ult.codigo, lang) : `${construirEnlaceReserva('', lang).replace(/\?n=$/, '')}/`,
        resenaUrl: construirEnlaceResena(slug, lang)
      }
    });
    if ($('clMsgTexto')) $('clMsgTexto').value = texto;
  };

  const setTab = (next) => {
    tab = next;
    $('clTabs')?.querySelectorAll('[data-cl-tab]').forEach((b) => {
      const on = b.getAttribute('data-cl-tab') === next;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['general', 'reservas', 'reviews', 'ajustes'].forEach((k) => {
      const el = $(`clPane${k.charAt(0).toUpperCase() + k.slice(1)}`);
      if (el) el.hidden = k !== next;
    });
    if (next === 'reviews' && !revLoaded) cargarReviews();
    else renderTodo();
  };

  const setMode = (next) => {
    mode = next;
    $('clModeTabs')?.querySelectorAll('[data-cl-mode]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-cl-mode') === next));
    $('clFormAgregar').hidden = next !== 'agregar';
    $('clFormConfirmar').hidden = next !== 'confirmar';
    $('clFormMensaje').hidden = next !== 'recordatorio' && next !== 'agradecer';
    if (next === 'recordatorio' || next === 'agradecer') {
      const esRec = next === 'recordatorio';
      if ($('clMsgTit')) $('clMsgTit').textContent = esRec ? 'Recordatorio por WhatsApp' : 'Agradecimiento post-tour';
      if ($('clMsgSub')) $('clMsgSub').textContent = esRec ? 'Antes del tour · Hospedaje Hawka' : 'Invita a dejar reseña D1';
      if ($('clMsgExtraRow')) $('clMsgExtraRow').hidden = !esRec;
      const ico = $('clMsgBanner')?.querySelector('.cl-mode-ico i');
      if (ico) ico.className = esRec ? 'fa-regular fa-bell' : 'fa-regular fa-heart';
      actualizarPreviewMensaje();
    }
    syncContadores();
  };

  const fillDesdeCliente = (c) => {
    cliSelId = c.clienteId;
    const full = `${c.nombre || ''} ${c.apellidos || ''}`.trim();
    if ($('clCliEditId')) $('clCliEditId').value = String(c.clienteId);
    if ($('clAddNombre')) $('clAddNombre').value = c.nombre || '';
    if ($('clAddApellidos')) $('clAddApellidos').value = c.apellidos || '';
    if ($('clAddEmail')) $('clAddEmail').value = c.email || '';
    if ($('clAddWa')) $('clAddWa').value = c.whatsapp || '';
    if ($('clAddIdioma')) $('clAddIdioma').value = c.idioma || 'es';
    if ($('clAddNotas')) $('clAddNotas').value = c.notas || '';
    if ($('clResNombre')) $('clResNombre').value = full;
    if ($('clResEmail')) $('clResEmail').value = c.email || '';
    if ($('clResWa')) $('clResWa').value = c.whatsapp || '';
    if ($('clMsgNombre')) $('clMsgNombre').value = full;
    if ($('clMsgWa')) $('clMsgWa').value = c.whatsapp || '';
    actualizarPreviewMensaje();
    syncContadores();
    renderDirectorio();
  };

  const limpiarFormularios = () => {
    cliSelId = 0;
    if ($('clCliEditId')) $('clCliEditId').value = '';
    $('clFormAgregar')?.reset();
    $('clFormConfirmar')?.reset();
    $('clFormMensaje')?.reset();
    syncHorariosManual();
    actualizarPreviewMensaje();
    syncContadores();
    renderDirectorio();
  };

  const setOkMailBadge = (tone = 'sending', txt = 'Enviando confirmación por correo...') => {
    const badge = $('clOkMailBadge');
    if (!badge) return;
    badge.className = `cl-ok-mail-badge is-${tone}`;
    const ico = tone === 'ok' ? 'fa-solid fa-circle-check' : tone === 'warn' ? 'fa-solid fa-triangle-exclamation' : 'fa-regular fa-envelope';
    badge.innerHTML = `<i class="${ico}" aria-hidden="true"></i> <span>${esc(txt)}</span>`;
  };

  const abrirModalOk = ({ reserva, cliente, urlReserva, waTexto, waUrl }) => {
    modalCtx = { url: urlReserva, texto: waTexto };
    const idFmt = reserva.reservaId ? formatReservaId(reserva.reservaId) : reserva.codigo;
    if ($('clOkTit')) $('clOkTit').textContent = `Reserva #${idFmt} guardada`;
    setOkMailBadge('sending', 'Enviando confirmación por correo...');
    if ($('clOkSummary')) {
      $('clOkSummary').innerHTML = `
        <strong>${esc(reserva.clienteNombre)} ${cliente?.clienteId ? `· Cliente #${cliente.clienteId}` : ''}</strong>
        <span>${esc(reserva.fecha)} · ${esc(reserva.hora)} · ${Number(reserva.pax || 1)} ${Number(reserva.pax || 1) === 1 ? 'viajero' : 'viajeros'}</span>
        <span class="is-hi">${esc(reserva.tourTitulo)} · ${esc(fmtTotal(reserva))}</span>
        <span>Código web: <b>${esc(reserva.codigo)}</b></span>
        <span class="cl-mono is-url" style="max-width:100%;">${esc(urlReserva.replace(/^https?:\/\//, ''))}</span>
      `;
    }
    if ($('clOkWaTxt')) $('clOkWaTxt').value = waTexto;
    if ($('clOkWaOpen') instanceof HTMLAnchorElement) $('clOkWaOpen').href = waUrl;
    if ($('clOkModal')) $('clOkModal').hidden = false;
  };

  const renderDirectorio = () => {
    const tbody = $('clDirBody');
    if (!tbody) return;
    const conCuenta = clientes.filter((c) => Boolean(c.userId)).length;
    if ($('clDirAllCnt')) $('clDirAllCnt').textContent = String(clientes.length);
    if ($('clDirAccCnt')) $('clDirAccCnt').textContent = String(conCuenta);
    if ($('clDirNoAccCnt')) $('clDirNoAccCnt').textContent = String(clientes.length - conCuenta);

    const q = dirQuery.toLowerCase();
    const lista = clientes
      .filter((c) => dirFiltro === 'todos' || (dirFiltro === 'cuenta' ? Boolean(c.userId) : !c.userId))
      .filter((c) => !q || [c.clienteId, c.nombre, c.apellidos, c.email, c.whatsapp].some((v) => String(v || '').toLowerCase().includes(q)));

    if (!lista.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="cl-td-empty">${clientes.length ? 'Ningún cliente coincide con el filtro.' : 'Aún no hay clientes registrados. Confirma una reserva o agrega uno a la derecha.'}</td></tr>`;
      return;
    }

    tbody.innerHTML = lista.map((c) => {
      const full = `${c.nombre || ''} ${c.apellidos || ''}`.trim() || 'Viajero';
      return `
      <tr data-cli-id="${c.clienteId}" class="${cliSelId === c.clienteId ? 'is-selected' : ''}">
        <td><span class="cl-id-badge">${c.clienteId}</span></td>
        <td>
          <div class="cl-person">
            <span class="cl-ava">${esc(calcIniciales(full))}</span>
            <div>
              <strong>${esc(full)}</strong>
              <span class="cl-cell-sub"><span class="cl-dot ${c.userId ? 'is-on' : ''}"></span> ${c.userId ? 'Cuenta activa' : 'Sin cuenta'}</span>
            </div>
          </div>
        </td>
        <td>
          <div class="cl-copy-line"><i class="fa-regular fa-envelope"></i><span>${esc(c.email)}</span><button type="button" class="cl-ico-mini" data-copy="${esc(c.email)}" title="Copiar correo"><i class="fa-regular fa-copy"></i></button></div>
          ${c.whatsapp ? `<div class="cl-copy-line"><i class="fa-brands fa-whatsapp"></i><span>${esc(c.whatsapp)}</span><button type="button" class="cl-ico-mini" data-copy="${esc(c.whatsapp)}" title="Copiar WhatsApp"><i class="fa-regular fa-copy"></i></button></div>` : ''}
        </td>
        <td>
          <span class="cl-cell-main">${Number(c.reservasCount || 0)} reservas</span>
          ${c.ultimaReserva ? `<span class="cl-cell-sub">${esc(c.ultimaReserva)}</span>` : ''}
        </td>
        <td class="is-right">
          <div class="cl-row-acts">
            <button type="button" class="cl-act-ico is-info" data-cli-act="confirmar" data-id="${c.clienteId}" title="Nueva reserva"><i class="fa-regular fa-calendar-plus"></i></button>
            <button type="button" class="cl-act-ico is-wa" data-cli-act="agradecer" data-id="${c.clienteId}" title="Enviar mensaje"><i class="fa-brands fa-whatsapp"></i></button>
            <button type="button" class="cl-act-ico is-del" data-cli-act="eliminar" data-id="${c.clienteId}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`;
    }).join('');
  };

  const filtrarReservasVisibles = () => {
    const q = resQuery.toLowerCase();
    const hoyMs = Date.parse(`${hoyIso}T00:00:00Z`) || Date.now();
    return reservas
      .filter((r) => (estadoRes === 'todas' ? true : estadoRes === 'hoy' ? r.fecha === hoyIso : r.estado === estadoRes))
      .filter((r) => !resTourId || String(r.tourId) === String(resTourId) || r.tourSlug === resTourSlug)
      .filter((r) => {
        if (!resDias) return true;
        const ms = Date.parse(`${r.fecha}T12:00:00Z`);
        if (!ms) return true;
        const diff = (ms - hoyMs) / 86400000;
        return resDias === 1 ? r.fecha === hoyIso : diff >= -1 && diff <= resDias;
      })
      .filter((r) => {
        if (!q) return true;
        const qSp = q.replace(/\s+/g, '');
        return [r.codigo, r.reservaId, r.clienteId, r.clienteNombre, r.clienteEmail, r.clienteNumero, r.tourTitulo, r.tourId]
          .some((v) => {
            const s = String(v || '').toLowerCase();
            return s.includes(q) || (qSp.length >= 3 && s.replace(/\s+/g, '').includes(qSp));
          });
      });
  };

  const renderReservas = () => {
    const tbody = $('clResBody');
    const filt = $('clFiltrosRes');
    const pendCnt = reservas.filter((r) => r.estado === 'pendiente').length;
    const hoyCnt = reservas.filter((r) => r.fecha === hoyIso && r.estado !== 'cancelada').length;
    const confCnt = reservas.filter((r) => r.estado === 'confirmada').length;
    const totalPax = reservas.filter((r) => r.estado !== 'cancelada').reduce((s, r) => s + Number(r.pax || 0), 0);

    if ($('clKpiPend')) $('clKpiPend').textContent = String(pendCnt);
    if ($('clKpiHoy')) $('clKpiHoy').textContent = String(hoyCnt);
    if ($('clKpiConf')) $('clKpiConf').textContent = String(confCnt);
    if ($('clKpiPax')) $('clKpiPax').textContent = `${totalPax} pax`;

    if (filt) {
      const cnts = {
        pendiente: pendCnt,
        hoy: hoyCnt,
        confirmada: confCnt,
        completada: reservas.filter((r) => r.estado === 'completada').length,
        cancelada: reservas.filter((r) => r.estado === 'cancelada').length,
        todas: reservas.length
      };
      filt.innerHTML = ESTADOS_RES.map(([k, lbl]) => `<button type="button" class="cl-filter ${estadoRes === k ? 'is-active' : ''}" data-res-estado="${k}"><span>${lbl}</span><b>(${cnts[k] || 0})</b></button>`).join('');
    }
    if (!tbody) return;

    const lista = filtrarReservasVisibles();
    if (!lista.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="cl-td-empty">No hay reservas en "${esc(estadoRes)}" con estos filtros.</td></tr>`;
      return;
    }

    tbody.innerHTML = lista.map((r) => {
      const urlRes = construirEnlaceReserva(r.codigo, r.idioma);
      const { url: waUrl } = prepararMensajeWa({
        plantilla: r.estado === 'confirmada' ? plantillasWa.confirmar : plantillasWa.recordatorio,
        vars: {
          nombre: r.clienteNombre, codigo: r.codigo, reservaId: r.reservaId ? formatReservaId(r.reservaId) : r.codigo,
          tour: r.tourTitulo, fecha: r.fecha, hora: r.hora, pax: r.pax,
          total: fmtTotal(r), punto: r.direccion || puntoOficial, enlace: urlRes
        },
        telefono: r.clienteNumero
      });
      return `
      <tr>
        <td>
          ${r.reservaId ? `<span class="cl-id-badge is-cod">#${esc(formatReservaId(r.reservaId))}</span><span class="cl-cell-sub cl-mono">${esc(r.codigo)}</span>` : `<span class="cl-id-badge is-cod">${esc(r.codigo)}</span>`}
        </td>
        <td>
          <span class="cl-cell-main">${esc(r.fecha)}</span>
          <span class="cl-cell-sub">${esc(r.hora)}</span>
        </td>
        <td>
          <span class="cl-cell-main">${esc(r.clienteNombre)} ${r.clienteId ? `<small class="cl-mono">#${esc(r.clienteId)}</small>` : ''}</span>
          <span class="cl-cell-sub">${esc(r.clienteNumero || '-')} · ${esc(r.clienteEmail)}</span>
        </td>
        <td>
          <span class="cl-cell-main">#${esc(r.tourId)} · ${esc(r.tourTitulo)}</span>
          <span class="cl-cell-sub">${Number(r.pax || 1)} pax · ${esc(r.origen || 'web')}</span>
        </td>
        <td>
          <span class="cl-chip is-${esc(r.estado || 'pendiente')}">${esc(String(r.estado || 'pendiente').toUpperCase())}</span>
        </td>
        <td><strong class="cl-mono">${esc(fmtTotal(r))}</strong></td>
        <td class="is-right">
          <div class="cl-row-acts">
            ${r.estado !== 'confirmada' && r.estado !== 'cancelada' ? `<button type="button" class="cl-act-ico is-ok" data-res-act="confirmar" data-id="${esc(r.codigo)}" title="Confirmar (#600001+ y #70000001+)"><i class="fa-solid fa-check"></i></button>` : ''}
            <button type="button" class="cl-act-ico" data-res-act="correo" data-id="${esc(r.codigo)}" title="Enviar correo de estado (${esc(r.estado || 'pendiente')})"><i class="fa-regular fa-envelope"></i></button>
            <a href="${esc(waUrl)}" target="_blank" rel="noopener" class="cl-act-ico is-wa" title="Abrir WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
            <button type="button" class="cl-act-ico" data-copy="${esc(urlRes)}" title="Copiar enlace ?n="><i class="fa-solid fa-link"></i></button>
            ${r.estado === 'confirmada' ? `<button type="button" class="cl-act-ico is-info" data-res-act="completar" data-id="${esc(r.codigo)}" title="Marcar completada"><i class="fa-solid fa-flag-checkered"></i></button>` : ''}
            ${r.estado !== 'cancelada' && r.estado !== 'completada' ? `<button type="button" class="cl-act-ico is-del" data-res-act="cancelar" data-id="${esc(r.codigo)}" title="Cancelar y notificar por correo"><i class="fa-solid fa-ban"></i></button>` : ''}
            <button type="button" class="cl-act-ico is-del" data-res-act="eliminar" data-id="${esc(r.codigo)}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`;
    }).join('');
  };

  const renderReviews = () => {
    const filt = $('clFiltrosRev');
    if (filt) {
      filt.innerHTML = ESTADOS_REV.map(([k, lbl]) => `<button type="button" class="cl-filter ${estadoRev === k ? 'is-active' : ''}" data-rev-estado="${k}"><span>${lbl}</span><b>(${revConteo[k] || 0})</b></button>`).join('');
    }
    const listEl = $('clRevList');
    if (!listEl) return;
    const porTour = reviews.filter((r) => !revTour || r.tourSlug === revTour);
    const filtradas = filtrarOrdenarReviews(porTour, { dias: 0, orden: revOrden, q: revQuery });
    if (!filtradas.length) {
      listEl.innerHTML = `<p class="cl-empty">No hay reseñas en "${esc(estadoRev)}".</p>`;
      return;
    }
    listEl.innerHTML = filtradas.map((r) => {
      const stars = '<i class="fa-solid fa-star" aria-hidden="true"></i>'.repeat(Math.max(1, Math.min(5, Number(r.rating || 5))));
      const verOn = Number(r.verificada) === 1;
      const flag = r.autorPais ? wiflags(r.autorPais, { lang: 'es', ciudades: CIUDADES_ISO, paises: PAISES_90 }) : { html: '' };
      const ms = parseFechaD1(r.creado);
      const fechaTxt = ms ? `${wiTiempo(ms, 'es')} · ${formatearFechaHora(ms, 'es')}` : '';
      return `
      <article class="cl-card is-${esc(r.estado)}" data-rev-id="${Number(r.id)}">
        <div class="cl-card-top">
          <div class="cl-rev-author">
            <span class="cl-rev-ava" aria-hidden="true">${esc(calcIniciales(r.autorNombre || 'V'))}</span>
            <div class="cl-meta">
              <strong>${esc(r.autorNombre)}</strong>
              ${r.autorPais ? `<span class="cl-chip">${flag.html || ''}${esc(r.autorPais)}</span>` : ''}
              <span class="cl-chip is-${esc(r.estado)}">${esc(r.estado.toUpperCase())}</span>
              <a href="/${esc(r.tourSlug)}/" target="_blank" rel="noopener" class="cl-chip cl-tour-link"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> ${esc(r.tourSlug)}</a>
              ${fechaTxt ? `<span class="cl-chip"><i class="fa-regular fa-clock"></i> ${esc(fechaTxt)}</span>` : ''}
            </div>
          </div>
          <span class="cl-stars">${stars}</span>
        </div>
        <p class="cl-comment">${esc(r.comentario)}</p>
        ${renderFotosReview(r.fotos, { wrapCls: 'cl-fotos', imgCls: 'cl-rev-foto', alt: r.autorNombre || 'Viajero', size: 64 })}
        <div class="cl-reply-box">
          <input type="text" class="cl-reply-inp" data-cl-reply value="${esc(r.respuestaGestor || '')}" placeholder="Respuesta oficial del equipo..." />
          <button type="button" class="cl-btn" data-cl-act="responder" data-id="${Number(r.id)}"><i class="fa-solid fa-paper-plane"></i> Responder</button>
        </div>
        <div class="cl-card-btns">
          ${r.estado !== 'aprobada' ? `<button type="button" class="cl-btn is-ok" data-cl-act="aprobar" data-id="${Number(r.id)}"><i class="fa-solid fa-check"></i> Aceptar</button>` : ''}
          ${r.estado !== 'rechazada' ? `<button type="button" class="cl-btn is-no" data-cl-act="declinar" data-id="${Number(r.id)}"><i class="fa-solid fa-xmark"></i> Declinar</button>` : ''}
          <button type="button" class="cl-btn ${verOn ? 'is-on' : ''}" data-cl-act="verificar" data-val="${verOn ? '0' : '1'}" data-id="${Number(r.id)}"><i class="fa-solid fa-shield-halved"></i> ${verOn ? 'Verificado' : 'Verificar'}</button>
          <button type="button" class="cl-btn is-del" data-cl-act="eliminar" data-id="${Number(r.id)}"><i class="fa-solid fa-trash"></i> Eliminar</button>
        </div>
      </article>`;
    }).join('');
    imgwii.ver(listEl);
    if (!window.__twClientesGaleria) window.__twClientesGaleria = wiGaleria('.cl-rev-foto', { altFallback: 'Reseña' });
  };

  const renderTodo = () => {
    syncContadores();
    renderDirectorio();
    renderReservas();
    if (tab === 'reviews') renderReviews();
  };

  const cargarTodoCrm = async () => {
    wiSpin(syncBtn, true, 'Cargando...');
    try {
      const data = await cargarDatosCrm();
      reservas = data.reservas;
      clientes = data.clientes;
      plantillasWa = data.ajustesCli.plantillasWa;
      ultCli = data.ajustesCli.ultimoId;
      ultRes = data.ultimoReservaId;
      if (syncTimeEl) syncTimeEl.textContent = `Actualizado: ${new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`;
      renderTodo();
    } catch (err) {
      const msg = esc(err?.message || 'Sin permisos en Firestore.');
      if ($('clDirBody')) $('clDirBody').innerHTML = `<tr><td colspan="5" class="cl-td-empty">${msg}</td></tr>`;
      if ($('clResBody')) $('clResBody').innerHTML = `<tr><td colspan="7" class="cl-td-empty">${msg}</td></tr>`;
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
      renderTodo();
    } catch (err) {
      if ($('clRevList')) $('clRevList').innerHTML = `<p class="cl-empty">${esc(err?.message || 'Error leyendo D1.')}</p>`;
    } finally {
      wiSpin(syncBtn, false);
    }
  };

  // Delegación de eventos globales del módulo
  $('clTabs')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-cl-tab]') : null;
    if (b) setTab(b.getAttribute('data-cl-tab') || 'general');
  });
  $('clModeTabs')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-cl-mode]') : null;
    if (b) setMode(b.getAttribute('data-cl-mode') || 'agregar');
  });
  $('clActClear')?.addEventListener('click', limpiarFormularios);
  syncBtn?.addEventListener('click', () => (tab === 'reviews' ? cargarReviews() : cargarTodoCrm()));
  $('clBtnNuevaRes')?.addEventListener('click', () => { setTab('general'); setMode('confirmar'); $('clResNombre')?.focus(); });
  $('clBtnNuevoCli')?.addEventListener('click', () => { setTab('general'); limpiarFormularios(); setMode('agregar'); $('clAddNombre')?.focus(); });
  $('clBtnExport')?.addEventListener('click', () => {
    const lista = filtrarReservasVisibles();
    if (!lista.length) return Notificacion('No hay reservas visibles para exportar.', 'warning');
    exportarReservasCsv(lista);
    Notificacion(`${lista.length} reservas exportadas a CSV.`, 'success');
  });

  // Filtros Directorio & Reservas & Reviews
  $('clDirPills')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-dir-filtro]') : null;
    if (!b) return;
    dirFiltro = b.getAttribute('data-dir-filtro') || 'todos';
    $('clDirPills')?.querySelectorAll('[data-dir-filtro]').forEach((x) => x.classList.toggle('is-active', x === b));
    renderDirectorio();
  });
  $('clDirSearch')?.addEventListener('input', (e) => { dirQuery = e.target?.value?.trim() || ''; renderDirectorio(); });
  $('clFiltrosRes')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-res-estado]') : null;
    if (b) { estadoRes = b.getAttribute('data-res-estado') || 'todas'; renderReservas(); }
  });
  $('clSearchRes')?.addEventListener('input', (e) => { resQuery = e.target?.value?.trim() || ''; renderReservas(); });
  $('clFechaFilter')?.addEventListener('change', (e) => { resDias = Number(e.target?.value || 0); renderReservas(); });
  $('clTourFilter')?.addEventListener('change', (e) => {
    resTourSlug = e.target?.value || '';
    resTourId = e.target?.selectedOptions?.[0]?.getAttribute('data-tour-id') || '';
    renderReservas();
  });
  $('clFiltrosRev')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-rev-estado]') : null;
    if (b) { estadoRev = b.getAttribute('data-rev-estado') || 'todas'; cargarReviews(); }
  });
  $('clSearchRev')?.addEventListener('input', (e) => { revQuery = e.target?.value?.trim() || ''; renderReviews(); });
  $('clOrdenRev')?.addEventListener('change', (e) => { revOrden = e.target?.value || 'recientes'; renderReviews(); });
  $('clTourRev')?.addEventListener('change', (e) => { revTour = e.target?.value || ''; renderReviews(); });

  // Copiar rápido global dentro del panel
  panel.addEventListener('click', (e) => {
    const cp = e.target instanceof Element ? e.target.closest('[data-copy]') : null;
    if (cp) {
      e.stopPropagation();
      wicopy(cp.getAttribute('data-copy') || '', cp, '¡Copiado!');
    }
  });

  // Clic en fila / acciones del Directorio
  $('clDirBody')?.addEventListener('click', async (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-cli-act]') : null;
    if (btn) {
      e.stopPropagation();
      const id = Number(btn.getAttribute('data-id') || 0);
      const act = btn.getAttribute('data-cli-act') || '';
      const cli = clientes.find((c) => c.clienteId === id);
      if (!cli) return;
      if (act === 'eliminar') {
        const ok = await wiConfirmar(`¿Eliminar la ficha de ${cli.nombre} (#${id}) de clientes?`, { titulo: 'Eliminar Cliente', tipo: 'danger', siTexto: 'Eliminar', noTexto: 'Cancelar' });
        if (!ok) return;
        try {
          await eliminarClienteCrm(id);
          clientes = clientes.filter((c) => c.clienteId !== id);
          if (cliSelId === id) limpiarFormularios();
          renderTodo();
          Notificacion(`Cliente #${id} eliminado.`, 'success');
        } catch (err) {
          Notificacion(err?.message || 'Error eliminando cliente.', 'error');
        }
        return;
      }
      fillDesdeCliente(cli);
      setMode(act === 'confirmar' ? 'confirmar' : 'agradecer');
      return;
    }
    const tr = e.target instanceof Element ? e.target.closest('tr[data-cli-id]') : null;
    if (tr) {
      const cli = clientes.find((c) => c.clienteId === Number(tr.getAttribute('data-cli-id')));
      if (cli) fillDesdeCliente(cli);
    }
  });

  // Acciones en tabla de Reservas
  $('clResBody')?.addEventListener('click', async (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-res-act]') : null;
    if (!(btn instanceof HTMLButtonElement)) return;
    const codigo = btn.getAttribute('data-id') || '';
    const act = btn.getAttribute('data-res-act') || '';
    const r = reservas.find((x) => x.codigo === codigo);
    if (!r) return;

    if (act === 'eliminar') {
      const ok = await wiConfirmar(`¿Eliminar definitivamente la reserva ${codigo}?`, { titulo: 'Eliminar Reserva', tipo: 'danger', siTexto: 'Eliminar', noTexto: 'Volver' });
      if (!ok) return;
    }
    if (act === 'cancelar') {
      const ok = await wiConfirmar(`¿Cancelar la reserva ${codigo} y avisar al viajero por correo?`, { titulo: 'Cancelar Reserva', tipo: 'danger', siTexto: 'Cancelar y avisar', noTexto: 'Volver' });
      if (!ok) return;
    }
    wiSpin(btn, true);
    try {
      if (act === 'eliminar') {
        const [db, fs] = await Promise.all([getDb(), getFsApi()]);
        await fs.deleteDoc(fs.doc(db, COLECCION_RESERVAS, codigo));
        reservas = reservas.filter((x) => x.codigo !== codigo);
        Notificacion(`Reserva ${codigo} eliminada.`, 'success');
        renderTodo();
        return;
      }
      if (act === 'confirmar') {
        const res = await confirmarReservaConCrm(r, clientes);
        const idx = reservas.findIndex((x) => x.codigo === codigo);
        if (idx >= 0) reservas[idx] = { ...reservas[idx], ...res.reserva };
        if (res.cliente) {
          const ci = clientes.findIndex((c) => c.clienteId === res.cliente.clienteId);
          if (ci >= 0) clientes[ci] = { ...clientes[ci], ...res.cliente };
          else clientes = [res.cliente, ...clientes].sort((a, b) => b.clienteId - a.clienteId);
        }
        if (res.ultimoReservaId) ultRes = res.ultimoReservaId;
        if (res.ultimoClienteId) ultCli = res.ultimoClienteId;
        renderTodo();
        const urlRes = construirEnlaceReserva(codigo, res.reserva.idioma);
        const { texto, url } = prepararMensajeWa({
          plantilla: plantillasWa.confirmar,
          vars: {
            nombre: res.reserva.clienteNombre, codigo, reservaId: res.reserva.reservaId ? formatReservaId(res.reserva.reservaId) : codigo,
            tour: res.reserva.tourTitulo, fecha: res.reserva.fecha, hora: res.reserva.hora,
            pax: res.reserva.pax, total: fmtTotal(res.reserva), punto: res.reserva.direccion || puntoOficial, enlace: urlRes
          },
          telefono: res.reserva.clienteNumero
        });
        abrirModalOk({ reserva: res.reserva, cliente: res.cliente, urlReserva: urlRes, waTexto: texto, waUrl: url });
        const mail = await enviarEstadoReserva(codigo, 'confirmada');
        if (mail?.ok) setOkMailBadge('ok', mail.recordatorioEmailId ? 'Correo enviado + recordatorio 24h' : 'Correo enviado');
        else setOkMailBadge('warn', `Correo pendiente (${mail?.error || 'revisa Resend'})`);
        Notificacion(
          mail?.ok ? `Confirmada #${formatReservaId(res.reserva.reservaId)} · ${mail.recordatorioEmailId ? 'Correo + recordatorio 24h' : 'Correo enviado'}` : `Confirmada #${formatReservaId(res.reserva.reservaId)} · Correo pendiente (${mail?.error || 'revisa Resend'})`,
          mail?.ok ? 'success' : 'warning'
        );
        return;
      }
      if (act === 'correo') {
        const estadoMail = r.estado === 'cancelada' ? 'cancelada' : (r.estado === 'confirmada' || r.estado === 'completada' ? 'confirmada' : 'pendiente');
        const mail = await enviarEstadoReserva(codigo, estadoMail);
        Notificacion(mail?.ok ? `Correo (${estadoMail}) enviado a ${mail.enviadoA || r.clienteEmail}` : (mail?.error || 'No se pudo enviar el correo.'), mail?.ok ? 'success' : 'error');
        return;
      }
      if (act === 'cancelar') {
        const [db, fs] = await Promise.all([getDb(), getFsApi()]);
        await fs.updateDoc(fs.doc(db, COLECCION_RESERVAS, codigo), { estado: 'cancelada', actualizado: fs.serverTimestamp() });
        r.estado = 'cancelada';
        renderTodo();
        const mail = await enviarEstadoReserva(codigo, 'cancelada');
        Notificacion(mail?.ok ? `Reserva ${codigo} cancelada · ${mail.recordatorioCancelado ? 'Correo y recordatorio cancelado' : 'Correo enviado'}` : `Reserva ${codigo} cancelada (sin correo: ${mail?.error || 'error'})`, mail?.ok ? 'success' : 'warning');
        return;
      }
      if (act === 'completar') {
        const [db, fs] = await Promise.all([getDb(), getFsApi()]);
        await fs.updateDoc(fs.doc(db, COLECCION_RESERVAS, codigo), { estado: 'completada', actualizado: fs.serverTimestamp() });
        r.estado = 'completada';
        renderTodo();
        Notificacion(`Reserva ${codigo} marcada completada.`, 'success');
      }
    } catch (err) {
      Notificacion(err?.message || 'Error actualizando reserva.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  // Reviews D1 acciones
  $('clRevList')?.addEventListener('click', async (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-cl-act]') : null;
    if (!(btn instanceof HTMLButtonElement)) return;
    const id = Number(btn.getAttribute('data-id') || 0);
    const accion = btn.getAttribute('data-cl-act') || '';
    if (!id || !accion) return;
    if (accion === 'eliminar') {
      const ok = await wiConfirmar('¿Eliminar esta reseña de Cloudflare D1?', { titulo: 'Eliminar Reseña', tipo: 'danger', siTexto: 'Eliminar', noTexto: 'Cancelar' });
      if (!ok) return;
    }
    const respuesta = btn.closest('.cl-card')?.querySelector('[data-cl-reply]')?.value?.trim() || '';
    const verificada = btn.getAttribute('data-val') === '1';
    wiSpin(btn, true);
    try {
      const out = await apiGestor('/api/gestor/reviews', { method: 'POST', body: JSON.stringify({ id, accion, respuesta, verificada }) });
      const idx = reviews.findIndex((x) => Number(x.id) === id);
      if (idx >= 0) {
        const prevEst = reviews[idx].estado;
        if (accion === 'eliminar') {
          reviews.splice(idx, 1);
          if (prevEst in revConteo) revConteo[prevEst] = Math.max(0, Number(revConteo[prevEst] || 0) - 1);
          revConteo.todas = Math.max(0, Number(revConteo.todas || 0) - 1);
        } else if (accion === 'aprobar' || accion === 'declinar') {
          const nextEst = out.estado || (accion === 'aprobar' ? 'aprobada' : 'rechazada');
          if (prevEst in revConteo && prevEst !== nextEst) revConteo[prevEst] = Math.max(0, Number(revConteo[prevEst] || 0) - 1);
          if (prevEst !== nextEst) revConteo[nextEst] = Number(revConteo[nextEst] || 0) + 1;
          if (estadoRev !== 'todas' && estadoRev !== nextEst) reviews.splice(idx, 1);
          else reviews[idx].estado = nextEst;
        } else if (accion === 'verificar') {
          reviews[idx].verificada = out.verificada ?? (verificada ? 1 : 0);
        } else if (accion === 'responder') {
          reviews[idx].respuestaGestor = out.respuestaGestor ?? respuesta;
          reviews[idx].respondido = out.respondido || new Date().toISOString();
        }
      }
      Notificacion('Reseña actualizada en D1.', 'success');
      renderTodo();
    } catch (err) {
      Notificacion(err?.message || 'Error moderando reseña.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  // Formularios del panel derecho
  $('clFormAgregar')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('clBtnSaveCli');
    wiSpin(btn, true, 'Guardando...');
    try {
      const { cliente, esNuevo } = await guardarClienteCrm({
        clienteId: $('clCliEditId')?.value || 0,
        nombre: $('clAddNombre')?.value, apellidos: $('clAddApellidos')?.value,
        email: $('clAddEmail')?.value, whatsapp: $('clAddWa')?.value,
        idioma: $('clAddIdioma')?.value, notas: $('clAddNotas')?.value
      }, clientes);
      const ci = clientes.findIndex((c) => c.clienteId === cliente.clienteId);
      if (ci >= 0) clientes[ci] = cliente;
      else clientes = [cliente, ...clientes].sort((a, b) => b.clienteId - a.clienteId);
      if (esNuevo && cliente.clienteId > ultCli) ultCli = cliente.clienteId;
      limpiarFormularios();
      renderTodo();
      Notificacion(esNuevo ? `Cliente #${cliente.clienteId} creado.` : `Cliente #${cliente.clienteId} actualizado.`, 'success');
    } catch (err) {
      Notificacion(err?.message || 'No se pudo guardar el cliente.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  $('clResTour')?.addEventListener('change', syncHorariosManual);
  $('clResMoneda')?.addEventListener('change', syncHorariosManual);

  $('clFormConfirmar')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('clBtnCrearRes');
    const tourSel = $('clResTour');
    const opt = tourSel instanceof HTMLSelectElement ? tourSel.selectedOptions?.[0] : null;
    wiSpin(btn, true, 'Guardando...');
    try {
      const res = await crearReservaManualCrm({
        tourId: Number(opt?.value || 0),
        tourSlug: opt?.getAttribute('data-slug') || '',
        tourTitulo: opt?.getAttribute('data-titulo') || '',
        clienteNombre: $('clResNombre')?.value,
        clienteEmail: $('clResEmail')?.value,
        clienteNumero: $('clResWa')?.value,
        pax: Number($('clResPax')?.value || 1),
        fecha: $('clResFecha')?.value,
        hora: $('clResHora')?.value,
        moneda: $('clResMoneda')?.value,
        precio: Number($('clResPrecio')?.value || 0),
        direccion: puntoOficial,
        notas: $('clResNotas')?.value
      }, clientes);
      reservas = [res.reserva, ...reservas];
      if (res.cliente) {
        const ci = clientes.findIndex((c) => c.clienteId === res.cliente.clienteId);
        if (ci >= 0) clientes[ci] = { ...clientes[ci], ...res.cliente };
        else clientes = [res.cliente, ...clientes].sort((a, b) => b.clienteId - a.clienteId);
      }
      if (res.ultimoReservaId) ultRes = res.ultimoReservaId;
      if (res.ultimoClienteId) ultCli = res.ultimoClienteId;
      renderTodo();
      const urlRes = construirEnlaceReserva(res.reserva.codigo, res.reserva.idioma);
      const { texto, url } = prepararMensajeWa({
        plantilla: plantillasWa.confirmar,
        vars: {
          nombre: res.reserva.clienteNombre, codigo: res.reserva.codigo, reservaId: res.reserva.reservaId ? formatReservaId(res.reserva.reservaId) : res.reserva.codigo,
          tour: res.reserva.tourTitulo, fecha: res.reserva.fecha, hora: res.reserva.hora,
          pax: res.reserva.pax, total: fmtTotal(res.reserva), punto: puntoOficial, enlace: urlRes
        },
        telefono: res.reserva.clienteNumero
      });
      abrirModalOk({ reserva: res.reserva, cliente: res.cliente, urlReserva: urlRes, waTexto: texto, waUrl: url });
      enviarEstadoReserva(res.reserva.codigo, 'confirmada').then((m) => {
        if (m?.ok) {
          setOkMailBadge('ok', m.recordatorioEmailId ? 'Correo enviado + recordatorio 24h' : 'Correo enviado');
          Notificacion(`Correo de confirmación enviado a ${m.enviadoA || res.reserva.clienteEmail}`, 'success');
        } else {
          setOkMailBadge('warn', `Correo pendiente (${m?.error || 'revisa Resend'})`);
        }
      }).catch(() => setOkMailBadge('warn', 'No se pudo enviar correo'));
    } catch (err) {
      Notificacion(err?.message || 'Error creando reserva.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  ['clMsgNombre', 'clMsgTour', 'clMsgFecha', 'clMsgHora'].forEach((id) => $(id)?.addEventListener('input', actualizarPreviewMensaje));
  $('clMsgTour')?.addEventListener('change', actualizarPreviewMensaje);
  $('clBtnCopyMsg')?.addEventListener('click', (e) => wicopy($('clMsgTexto')?.value || '', e.currentTarget, '¡Mensaje copiado!'));
  $('clFormMensaje')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const texto = $('clMsgTexto')?.value?.trim() || '';
    const tel = $('clMsgWa')?.value?.trim() || '';
    if (!texto) return Notificacion('Escribe un mensaje antes de enviar.', 'warning');
    const { url } = prepararMensajeWa({ plantilla: texto, vars: {}, telefono: tel });
    window.open(url, '_blank', 'noopener');
  });

  // Ajustes WhatsApp
  $('clAjReset')?.addEventListener('click', () => {
    if ($('clTplRec')) $('clTplRec').value = PLANTILLAS_WA_DEF.recordatorio;
    if ($('clTplConf')) $('clTplConf').value = PLANTILLAS_WA_DEF.confirmar;
    if ($('clTplAgr')) $('clTplAgr').value = PLANTILLAS_WA_DEF.agradecer;
  });
  $('clFormAjustes')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('clBtnSaveAj');
    wiSpin(btn, true, 'Guardando...');
    try {
      plantillasWa = await guardarAjustesCrm({
        recordatorio: $('clTplRec')?.value,
        confirmar: $('clTplConf')?.value,
        agradecer: $('clTplAgr')?.value
      });
      syncContadores();
      Notificacion('Plantillas guardadas.', 'success');
    } catch (err) {
      Notificacion(err?.message || 'Error guardando ajustes.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  // Modal Éxito
  const cerrarModal = () => { if ($('clOkModal')) $('clOkModal').hidden = true; };
  $('clOkClose')?.addEventListener('click', cerrarModal);
  $('clOkDone')?.addEventListener('click', cerrarModal);
  $('clOkModal')?.addEventListener('click', (e) => { if (e.target === $('clOkModal')) cerrarModal(); });
  $('clOkCopyLink')?.addEventListener('click', (e) => wicopy(modalCtx.url, e.currentTarget, '¡Enlace copiado!'));
  $('clOkCopyMsg')?.addEventListener('click', (e) => wicopy(modalCtx.texto, e.currentTarget, '¡Mensaje copiado!'));

  syncHorariosManual();
  renderTodo();
  cargarTodoCrm();
}

export const init = inicializarClientes;
