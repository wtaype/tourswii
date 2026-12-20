// src/feature/reservar/reservar.js
// 🗓️ Controlador /reservar v3 — Promos en Vivo por Fecha, Calendario Lun..Dom, Hawka.jpg (wiGaleria) & widev

import { configurar, STORAGE_KEY, WHATSAPP_DEFECTO, formatearTarifa, buildWaUrl } from '@semillas';
import { resolverPrecioTour } from '@semillas/tablas/toursTabla.js';
import { savels, getls, removels } from '@widev/storage.js';
import { wiSelect } from '@widev/wiselect.js';
import { wiGaleria } from '@widev/galeria.js';
import { wiflags } from '@widev/flags.js';
import { wicopy } from '@widev/copy.js';
import { wiSpin } from '@widev/spin.js';
import { Notificacion } from '@widev/mensajes.js';
import { wiTip } from '@widev/witip.js';
import { ahoraPeru, parseHoraMinutos, turnoDisponiblePeru, crearReservaFirestore, leerReservaPorCodigo, construirUrlReserva, construirGoogleCalendarUrl, formatReservaId, prefetchReservas, CODIGO_RE } from './reservasDb.js';

const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DRAFT_KEY = 'tw_res_draft';
const LAST_TICKET_KEY = 'tw_last_ticket';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const soloNombre = (full = '') => String(full || '').trim().split(/\s+/)[0] || '';
const enmascararCorreo = (email = '') => {
  const [local = '', dom = ''] = String(email || '').trim().split('@');
  if (!dom) return '';
  const tail = local.length > 4 ? local.slice(-4) : local.slice(-2);
  return `******${tail}@${dom}`;
};

const capFirst = (s = '') => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
const fmtFechaHumana = (iso, lang) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return iso || '';
  const [y, m, d] = iso.split('-').map(Number);
  return capFirst(new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(y, m - 1, d)));
};
const fmtCorta = (iso, lang) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d));
};

const getMonedaActual = () => {
  try {
    const m = localStorage.getItem(configurar.storageKeys.moneda);
    return m === 'pen' || m === 'usd' ? m : (getls(STORAGE_KEY)?.tarifas?.monedaPrincipal || 'usd');
  } catch {
    return 'usd';
  }
};

const leerJson = (id, fb) => {
  try { return JSON.parse($(id)?.textContent || 'null') || fb; } catch { return fb; }
};

function descargarIcs({ codigo, titulo, fecha, hora, duracion, lugar, detalle }) {
  const mins = parseHoraMinutos(hora);
  const startH = mins !== null ? Math.floor(mins / 60) : 15;
  const startM = mins !== null ? mins % 60 : 0;
  const durH = Math.max(1, Number((String(duracion || '').match(/(\d+(?:\.\d+)?)/) || [])[1] || 4));
  const [y, mo, d] = String(fecha || '').split('-').map(Number);
  const pad = (n) => String(n).padStart(2, '0');
  const ini = new Date(Date.UTC(y, (mo || 1) - 1, d || 1, startH + 5, startM));
  const fin = new Date(ini.getTime() + durH * 3600000);
  const stamp = (dt) => `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00Z`;
  const clean = (t = '') => String(t).replace(/[\r\n]+/g, ' ').replace(/[,;]/g, ' ');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SandBoardEvolution//Tourswii//ES', 'BEGIN:VEVENT',
    `UID:${codigo}@tourswii`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(ini)}`, `DTEND:${stamp(fin)}`,
    `SUMMARY:${clean(titulo)}`, `LOCATION:${clean(lugar)}`, `DESCRIPTION:${clean(detalle)}`,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  a.download = `${codigo}.ics`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
}

export function initReservar() {
  const root = $('twReservarRoot');
  const form = $('twResForm');
  const okCard = $('resSuccessCard');
  if (!root || !form || !okCard || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  wiTip(null);
  if (!window.__twMeetGal) window.__twMeetGal = wiGaleria('.tw-res-meet-img', { altFallback: 'Punto de encuentro' });

  const catalogo = leerJson('twResCatalogo', []);
  const ui = leerJson('twResUi', {});
  if (!catalogo.length) return;

  const lang = root.dataset.lang || document.documentElement?.lang || 'es';
  const hoyIso = root.dataset.hoy || ahoraPeru().iso;
  const mananaIso = root.dataset.manana || hoyIso;
  const encuentroDir = root.dataset.encuentro || 'Av. Ángela Perotti s/n, Huacachina';
  const encuentroRef = root.dataset.referencia || 'Hospedaje Hawka';
  const encuentroFull = encuentroRef ? `${encuentroDir} (Ref: ${encuentroRef})` : encuentroDir;
  const wsTel = (root.dataset.wsTel || WHATSAPP_DEFECTO).replace(/\D/g, '');
  const waTpl = root.dataset.waTpl || 'Hola, quiero reservar "{tour}" | {fecha} | {pax} pax | {horario} | {total}';

  const tourSel = $('resTourSel');
  const calGrid = $('resCalGrid');
  const calMesLbl = $('resCalMesLbl');
  const calPrev = $('resCalPrev');
  const calNext = $('resCalNext');
  const hoursGrid = $('resHoursGrid');
  const noHoursEl = $('resNoHours');
  const nomInp = $('resNombre');
  const mailInp = $('resEmail');
  const dialSel = $('resDialSel');
  const dialFlag = $('resDialFlag');
  const waInp = $('resWa');
  const notasInp = $('resNotas');
  const btnSub = $('resBtnSubmit');
  const mobBar = $('resMobileBar');
  const mobBtn = $('resMobSubmit');

  let ultimaReserva = null;
  let enviado = false;
  let _qrUrl = '';
  const setView = (v = 'form') => {
    root.dataset.view = v;
    form.hidden = v !== 'form';
    if (mobBar) mobBar.hidden = v !== 'form';
  };
  async function renderQrTicket(url = '') {
    const box = $('resOkQr');
    const wrap = $('resOkQrWrap');
    if (!box || !wrap || !url) return;
    _qrUrl = url;
    try {
      const { default: QRCode } = await import('qrcode');
      box.innerHTML = await QRCode.toString(url, {
        type: 'svg', margin: 1, width: 132, errorCorrectionLevel: 'M',
        color: { dark: '#0f172a', light: '#ffffff' }
      });
      wrap.hidden = false;
    } catch {
      wrap.hidden = true;
    }
  }

  const estado = {
    tour: catalogo.find((t) => t.id === Number(tourSel?.value)) || catalogo[0],
    fecha: mananaIso,
    hora: '',
    pax: 1,
    mesCursor: (() => {
      const [y, m] = mananaIso.split('-').map(Number);
      return { y, m: m - 1 };
    })()
  };

  // Borrador local (TTL 30 min = 0.5h)
  let borradorCargado = false;
  try {
    const draft = getls(DRAFT_KEY);
    if (draft && typeof draft === 'object') {
      const hit = catalogo.find((t) => t.id === Number(draft.tourId));
      if (hit) { estado.tour = hit; if (tourSel) tourSel.value = String(hit.id); }
      if (/^\d{4}-\d{2}-\d{2}$/.test(draft.fecha || '') && draft.fecha >= hoyIso) {
        estado.fecha = draft.fecha;
        const [dy, dm] = draft.fecha.split('-').map(Number);
        estado.mesCursor = { y: dy, m: dm - 1 };
      }
      if (draft.hora) estado.hora = String(draft.hora);
      if (draft.pax >= 1 && draft.pax <= 40) estado.pax = Math.trunc(draft.pax);
      if (nomInp && draft.nombre) nomInp.value = String(draft.nombre);
      if (mailInp && draft.email) mailInp.value = String(draft.email);
      if (dialSel && draft.dial) dialSel.value = String(draft.dial);
      if (waInp && draft.wa) waInp.value = String(draft.wa);
      if (notasInp && draft.notas) notasInp.value = String(draft.notas);
      borradorCargado = Boolean(draft.nombre || draft.email || draft.notas);
    }
  } catch {}

  // Autocompletar WiSmile
  try {
    const rawUser = localStorage.getItem('wismile') || localStorage.getItem('wiSmile');
    if (rawUser) {
      const u = (JSON.parse(rawUser)?.value) || JSON.parse(rawUser);
      if (u && (u.uid || u.email)) {
        if ($('resAuthPill') && u.uid) $('resAuthPill').hidden = false;
        if (nomInp && !nomInp.value) nomInp.value = `${u.nombre || ''} ${u.apellidos || ''}`.trim() || (u.usuario || '');
        if (mailInp && !mailInp.value && u.email) mailInp.value = u.email;
        const telU = String(u.celular || u.whatsapp || u.telefono || '').trim();
        if (waInp && !waInp.value && telU) waInp.value = telU;
      }
    }
  } catch {}

  // Parámetros URL (?tour=10001&fecha=...&hora=...&pax=...)
  try {
    const qs = new URLSearchParams(window.location.search);
    const qTour = qs.get('tour') || qs.get('slug') || '';
    if (qTour) {
      const hit = catalogo.find((t) => String(t.id) === qTour.trim() || t.slug === qTour.trim());
      if (hit) { estado.tour = hit; if (tourSel) tourSel.value = String(hit.id); }
    }
    const qPax = Math.trunc(Number(qs.get('pax') || 0));
    if (qPax >= 1 && qPax <= 40) estado.pax = qPax;
    const qFecha = qs.get('fecha') || '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(qFecha) && qFecha >= hoyIso) {
      estado.fecha = qFecha;
      const [qy, qm] = qFecha.split('-').map(Number);
      estado.mesCursor = { y: qy, m: qm - 1 };
    }
    const qHora = (qs.get('hora') || '').trim();
    if (qHora) {
      const matchH = (estado.tour.horarios || []).find((h) => h.toLowerCase() === qHora.toLowerCase() || h.toLowerCase().includes(qHora.toLowerCase()));
      if (matchH) estado.hora = matchH;
    }
  } catch {}

  const pintarFlagDial = () => {
    if (!dialFlag || !(dialSel instanceof HTMLSelectElement)) return;
    const iso = dialSel.selectedOptions?.[0]?.getAttribute('data-iso') || 'pe';
    dialFlag.innerHTML = wiflags(iso, { lang }).html || '';
  };
  const armarTelefono = () => {
    const raw = (waInp?.value || '').trim();
    if (!raw) return '';
    return raw.startsWith('+') ? raw : `${dialSel?.value || '+51'} ${raw}`;
  };
  pintarFlagDial();

  let draftTimer = null;
  const guardarBorrador = () => {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      savels(DRAFT_KEY, {
        tourId: estado.tour.id, fecha: estado.fecha, hora: estado.hora, pax: estado.pax,
        nombre: nomInp?.value || '', email: mailInp?.value || '',
        dial: dialSel?.value || '+51', wa: waInp?.value || '', notas: notasInp?.value || ''
      }, 0.5);
    }, 280);
  };

  const selectApi = wiSelect('#resTourSel', {
    placeholder: ui.lblTour || 'Tour',
    searchPlaceholder: ui.searchTour || 'Buscar tour...',
    onChange: (val) => {
      const hit = catalogo.find((t) => String(t.id) === String(val));
      if (!hit) return;
      estado.tour = hit;
      renderHorarios(); syncResumen(); guardarBorrador();
    }
  });

  function setErr(inp, errId, ok, showMsg) {
    const errEl = $(errId);
    inp?.classList.toggle('is-invalid', Boolean(showMsg && !ok));
    inp?.classList.toggle('is-valid', Boolean(ok && String(inp?.value || '').trim().length > 0));
    if (errEl) errEl.hidden = !(showMsg && !ok);
    return ok;
  }

  function validarCampo(campo, showMsg = false) {
    if (campo === 'nombre') return setErr(nomInp, 'errNombre', (nomInp?.value.trim().length || 0) >= 2, showMsg);
    if (campo === 'email') return setErr(mailInp, 'errEmail', EMAIL_RE.test(mailInp?.value.trim() || ''), showMsg);
    if (campo === 'wa') return setErr(waInp, 'errWa', armarTelefono().replace(/\D/g, '').length >= 6, showMsg);
    return true;
  }

  const mesMinY = Number(hoyIso.slice(0, 4));
  const mesMinM = Number(hoyIso.slice(5, 7)) - 1;
  const wdLabels = Array.from({ length: 7 }, (_, i) => ({
    txt: capFirst(new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(new Date(2026, 11, 14 + i)).replace(/\.$/, '')),
    wknd: i >= 5
  }));

  function renderCalendario() {
    if (!calGrid || !calMesLbl) return;
    const { y, m } = estado.mesCursor;
    calMesLbl.textContent = capFirst(new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(new Date(y, m, 1)));
    if (calPrev instanceof HTMLButtonElement) calPrev.disabled = y < mesMinY || (y === mesMinY && m <= mesMinM);

    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const offset = (new Date(y, m, 1).getDay() + 6) % 7;
    const heads = wdLabels.map((w) => `<span class="tw-res-cal-wd ${w.wknd ? 'is-wknd' : ''}">${esc(w.txt)}</span>`).join('');
    const empties = Array.from({ length: offset }, () => '<span></span>').join('');
    const days = Array.from({ length: daysInMonth }, (_, i) => {
      const d = i + 1;
      const dow = new Date(y, m, d).getDay();
      const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const cls = ['tw-res-cal-day', iso === hoyIso ? 'is-today' : '', iso === estado.fecha ? 'is-selected' : '', (dow === 0 || dow === 6) ? 'is-wknd' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-cal-date="${iso}" aria-label="${iso}" ${iso < hoyIso ? 'disabled' : ''}>${d}</button>`;
    }).join('');
    calGrid.innerHTML = `${heads}${empties}${days}`;

    document.querySelectorAll('#resQuickDays .tw-res-chip').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-qdate') === estado.fecha);
    });
  }

  function renderHorarios() {
    if (!hoursGrid) return;
    const lista = estado.tour.horarios || ['3:00 PM'];
    const disponibles = lista.filter((h) => turnoDisponiblePeru(estado.fecha, h));
    if (!disponibles.includes(estado.hora)) estado.hora = disponibles[0] || '';

    hoursGrid.innerHTML = lista.map((h) => {
      const ok = turnoDisponiblePeru(estado.fecha, h);
      const on = ok && h === estado.hora;
      const tip = ok ? '' : ` data-witip="${esc(ui.noHorarios || '')}"`;
      return `<button type="button" class="tw-res-hour-btn ${on ? 'is-selected' : ''}" data-hour="${esc(h)}"${tip} ${ok ? '' : 'disabled'}><i class="fa-regular fa-clock" aria-hidden="true"></i> <span>${esc(h)}</span></button>`;
    }).join('');
    if (noHoursEl) noHoursEl.hidden = disponibles.length > 0;
  }

  function setStep(id, num, ok) {
    const li = $(id);
    if (!li) return;
    li.classList.toggle('is-ok', ok);
    const dot = li.querySelector('.tw-res-dot');
    if (dot) dot.innerHTML = ok ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : num;
  }

  function syncResumen(moneda = getMonedaActual()) {
    const t = estado.tour;
    const pr = resolverPrecioTour({ precios: { usd: t.usd, pen: t.pen }, promo: t.promo }, estado.fecha);
    const unitTxt = formatearTarifa(pr.penFinal, pr.usdFinal, moneda, 1);
    const totTxt = formatearTarifa(pr.penFinal, pr.usdFinal, moneda, estado.pax);
    const baseTxt = formatearTarifa(pr.penBase, pr.usdBase, moneda, 1);

    const otaAhUsd = Math.max(0, t.refUsd - pr.usdFinal);
    const otaAhPen = Math.max(0, t.refPen - pr.penFinal);
    const hasSave = pr.enPromo || (moneda === 'pen' ? otaAhPen : otaAhUsd) > 0;
    const saveTxt = pr.enPromo
      ? formatearTarifa(pr.ahorroPen, pr.ahorroUsd, moneda, estado.pax)
      : (hasSave ? formatearTarifa(otaAhPen, otaAhUsd, moneda, estado.pax) : '');
    const badgeTxt = pr.enPromo
      ? (pr.fin ? String(ui.promoBadge || '-{pct}%').replace('{pct}', String(pr.pct)).replace('{fecha}', fmtCorta(pr.fin, lang)) : `-${pr.pct}%`)
      : (t.ahorroPct > 0 ? String(ui.ahorroTxt || '-{pct}%').replace('{pct}', String(t.ahorroPct)) : '');

    // Trust Card D1
    if ($('resTrustImg') instanceof HTMLImageElement) { $('resTrustImg').src = t.imagen; $('resTrustImg').alt = t.titulo; }
    if ($('resTrustTit')) $('resTrustTit').textContent = t.titulo;
    if ($('resTrustDur')) $('resTrustDur').textContent = t.duracion || '6h';
    if ($('resTrustLink') instanceof HTMLAnchorElement) $('resTrustLink').href = t.urlDetalle || '/';
    if ($('resTrustStatus')) {
      $('resTrustStatus').className = `tw-res-status ${t.agotado ? 'is-sold' : 'is-ok'}`;
      if ($('resTrustStatusTxt')) $('resTrustStatusTxt').textContent = t.agotado ? (ui.agotadoTag || 'Agotado') : (ui.disponibleHoy || 'Disponible');
    }
    if ($('resTourSave')) {
      $('resTourSave').hidden = !badgeTxt;
      $('resTourSave').textContent = badgeTxt;
    }
    if ($('resTrustRate')) {
      const hasRev = Number(t.reviewsTotal || 0) > 0;
      $('resTrustRate').hidden = !hasRev;
      if (hasRev) {
        if ($('resTrustRateVal')) $('resTrustRateVal').textContent = t.rating;
        if ($('resTrustRevCnt')) $('resTrustRevCnt').textContent = `(${String(ui.resumenReviews || '{n}').replace('{n}', String(t.reviewsTotal))})`;
      }
    }
    if ($('resTourCupo')) {
      const sp = $('resTourCupo').querySelector('span');
      if (sp) sp.textContent = t.cupoDia > 0 ? String(ui.cuposDia || '{n}/día').replace('{n}', String(t.cupoDia)) : (ui.sinLimite || 'Flexible');
    }
    if ($('resTrustIncluye')) {
      const incs = Array.isArray(t.incluye) ? t.incluye : [];
      $('resTrustIncluye').hidden = !incs.length;
      $('resTrustIncluye').innerHTML = incs.map((x) => `<span class="tw-res-inc-chip"><i class="fa-solid fa-check" aria-hidden="true"></i> ${esc(x)}</span>`).join('');
    }
    if ($('resSoldBanner')) $('resSoldBanner').hidden = !t.agotado;

    // Aviso si eligió fecha fuera del rango de promo activa
    const fueraPromo = pr.activa && !pr.enPromo && Boolean(pr.fin);
    if ($('resPromoNote')) $('resPromoNote').hidden = !fueraPromo;
    if (fueraPromo && $('resPromoNoteTxt')) {
      $('resPromoNoteTxt').textContent = String(ui.promoFueraRango || '')
        .replace('{pct}', String(pr.pct))
        .replace('{fecha}', fmtCorta(pr.fin, lang));
    }

    // Pax & chips
    if ($('resPaxVal')) $('resPaxVal').textContent = String(estado.pax);
    document.querySelectorAll('#resPaxChips .tw-res-chip').forEach((b) => {
      b.classList.toggle('is-active', Number(b.getAttribute('data-qpax')) === estado.pax);
    });

    // Ticket
    const fechaTxt = estado.hora ? `${fmtFechaHumana(estado.fecha, lang)} · ${estado.hora}` : fmtFechaHumana(estado.fecha, lang);
    if ($('resSumFecha')) $('resSumFecha').textContent = fechaTxt;
    if ($('resSumEntrega')) $('resSumEntrega').textContent = encuentroRef;
    if ($('resSumMath')) $('resSumMath').textContent = String(ui.unitLbl || '{unit} × {pax}').replace('{unit}', unitTxt).replace('{pax}', String(estado.pax));
    if ($('resSumSub')) $('resSumSub').textContent = totTxt;
    if ($('resSumSaveRow')) $('resSumSaveRow').hidden = !hasSave;
    if ($('resSumSaveLbl')) {
      $('resSumSaveLbl').innerHTML = pr.enPromo
        ? `<i class="fa-solid fa-tag" aria-hidden="true"></i> ${esc(ui.precioRegular || 'Regular')}: ${esc(baseTxt)}`
        : `<i class="fa-solid fa-tag" aria-hidden="true"></i> ${esc(String(ui.ahorroTxt || '-{pct}%').replace('{pct}', String(t.ahorroPct)))}`;
    }
    if ($('resSumSaveAmt')) $('resSumSaveAmt').textContent = saveTxt ? `-${saveTxt}` : '';
    if ($('resSumTotal')) {
      $('resSumTotal').setAttribute('data-price-pen', String(pr.penFinal));
      $('resSumTotal').setAttribute('data-price-usd', String(pr.usdFinal));
      $('resSumTotal').setAttribute('data-price-pax', String(estado.pax));
      $('resSumTotal').textContent = totTxt;
    }
    if ($('resCancelTxt')) {
      $('resCancelTxt').textContent = t.cancelHoras > 0
        ? String(ui.cancelTxt || '').replace('{h}', String(t.cancelHoras))
        : (ui.sinCancelTxt || '');
    }

    // Progreso
    const p1 = Boolean(t.id && !t.agotado);
    const p2 = Boolean(estado.fecha && estado.hora);
    const p3 = validarCampo('nombre', false) && validarCampo('email', false) && validarCampo('wa', false);
    const pct = enviado ? 100 : (p1 ? 25 : 0) + (p2 ? 25 : 0) + (p3 ? 25 : 0);
    setStep('resStep1', '1', p1);
    setStep('resStep2', '2', p2);
    setStep('resStep3', '3', p3);
    setStep('resStep4', '4', enviado);
    if ($('resProgPct')) $('resProgPct').textContent = `${pct}%`;
    if ($('resProgFill')) $('resProgFill').style.width = `${pct}%`;

    const block = Boolean(t.agotado || !estado.hora);
    if (btnSub instanceof HTMLButtonElement) btnSub.disabled = block;
    if (mobBtn instanceof HTMLButtonElement) mobBtn.disabled = block;
    if ($('resMobTotal')) $('resMobTotal').textContent = totTxt;
    if ($('resMobMeta')) $('resMobMeta').textContent = `${estado.pax} pax · ${estado.hora || fmtFechaHumana(estado.fecha, lang)}`;

    const msgAlt = waTpl
      .replace(/\{tour\}/g, t.titulo)
      .replace(/\{precio\}/g, unitTxt)
      .replace(/\{fecha\}/g, estado.fecha)
      .replace(/\{pax\}/g, String(estado.pax))
      .replace(/\{horario\}/g, estado.hora || t.horarios?.[0] || '3:00 PM')
      .replace(/\{total\}/g, totTxt);
    $('resWaAltLink')?.setAttribute('href', buildWaUrl(msgAlt, wsTel));
  }

  // Eventos
  $('resSwitchAvailBtn')?.addEventListener('click', () => {
    const avail = catalogo.find((t) => !t.agotado);
    if (!avail) return;
    estado.tour = avail;
    selectApi?.setValue(String(avail.id));
    renderHorarios(); syncResumen(); guardarBorrador();
  });

  $('resPaxMinus')?.addEventListener('click', () => { if (estado.pax > 1) { estado.pax--; syncResumen(); guardarBorrador(); } });
  $('resPaxPlus')?.addEventListener('click', () => { if (estado.pax < 40) { estado.pax++; syncResumen(); guardarBorrador(); } });
  $('resPaxChips')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-qpax]') : null;
    const n = Number(b?.getAttribute('data-qpax') || 0);
    if (n >= 1 && n <= 40) { estado.pax = n; syncResumen(); guardarBorrador(); }
  });

  calPrev?.addEventListener('click', () => {
    let { y, m } = estado.mesCursor;
    m--; if (m < 0) { m = 11; y--; }
    if (y > mesMinY || (y === mesMinY && m >= mesMinM)) { estado.mesCursor = { y, m }; renderCalendario(); }
  });
  calNext?.addEventListener('click', () => {
    let { y, m } = estado.mesCursor;
    m++; if (m > 11) { m = 0; y++; }
    estado.mesCursor = { y, m }; renderCalendario();
  });

  calGrid?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-cal-date]') : null;
    if (!(btn instanceof HTMLButtonElement) || btn.disabled) return;
    estado.fecha = btn.getAttribute('data-cal-date') || estado.fecha;
    renderCalendario(); renderHorarios(); syncResumen(); guardarBorrador();
  });

  $('resQuickDays')?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-qdate]') : null;
    const iso = btn?.getAttribute('data-qdate');
    if (!iso) return;
    estado.fecha = iso;
    const [y, m] = iso.split('-').map(Number);
    estado.mesCursor = { y, m: m - 1 };
    renderCalendario(); renderHorarios(); syncResumen(); guardarBorrador();
  });

  hoursGrid?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-hour]') : null;
    if (!(btn instanceof HTMLButtonElement) || btn.disabled) return;
    estado.hora = btn.getAttribute('data-hour') || '';
    renderHorarios(); syncResumen(); guardarBorrador();
  });

  dialSel?.addEventListener('change', () => { pintarFlagDial(); validarCampo('wa', false); syncResumen(); guardarBorrador(); });

  [
    { el: nomInp, key: 'nombre' },
    { el: mailInp, key: 'email' },
    { el: waInp, key: 'wa' }
  ].forEach(({ el, key }) => {
    if (!(el instanceof HTMLInputElement)) return;
    el.addEventListener('input', () => { validarCampo(key, el.classList.contains('is-invalid')); syncResumen(); guardarBorrador(); });
    el.addEventListener('blur', () => { if (el.value.trim()) validarCampo(key, true); syncResumen(); });
  });
  let _prefetched = false;
  const dispararPrefetch = () => {
    if (_prefetched) return;
    _prefetched = true;
    prefetchReservas();
    import('qrcode').catch(() => {});
  };
  [nomInp, mailInp, waInp].forEach((el) => el?.addEventListener('focus', dispararPrefetch, { once: true }));
  notasInp?.addEventListener('input', guardarBorrador);

  $('resNotaChips')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-qnote]') : null;
    const txt = b?.getAttribute('data-qnote');
    if (!txt || !notasInp) return;
    const cur = notasInp.value.trim();
    if (cur.includes(txt)) return;
    notasInp.value = cur ? `${cur}, ${txt}` : txt;
    b.classList.add('is-active');
    guardarBorrador();
  });

  if (!root.dataset.monedaBound) {
    root.dataset.monedaBound = '1';
    window.addEventListener('wimoneda-changed', (e) => syncResumen(e?.detail || getMonedaActual()));
  }

  mobBtn?.addEventListener('click', () => form.requestSubmit());

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if ($('resTrap')?.value || estado.tour.agotado) return;
    if (!estado.hora) { Notificacion(ui.errFecha || 'Elige un turno disponible.', 'warning'); return; }

    const checks = [
      [validarCampo('nombre', true), nomInp, ui.errNombre || ui.errDatos],
      [validarCampo('email', true), mailInp, ui.errEmail || ui.errDatos],
      [validarCampo('wa', true), waInp, ui.errWa || ui.errDatos]
    ];
    const fail = checks.find(([ok]) => !ok);
    if (fail) {
      fail[1]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      fail[1]?.focus();
      Notificacion(fail[2] || ui.errDatos || 'Completa los campos requeridos.', 'warning');
      return;
    }

    const moneda = getMonedaActual();
    const pr = resolverPrecioTour({ precios: { usd: estado.tour.usd, pen: estado.tour.pen }, promo: estado.tour.promo }, estado.fecha);
    const precio = moneda === 'pen' ? pr.penFinal : pr.usdFinal;
    const sp = wiSpin(btnSub, true, ui.btnSending || 'Registrando...');
    const spMob = mobBtn ? wiSpin(mobBtn, true, '...') : null;

    try {
      const res = await crearReservaFirestore({
        tourId: estado.tour.id, tourSlug: estado.tour.slug, tourTitulo: estado.tour.titulo,
        agotado: estado.tour.agotado, fecha: estado.fecha, hora: estado.hora, pax: estado.pax,
        moneda, precio, descuento: pr.enPromo ? pr.pct : estado.tour.ahorroPct,
        direccion: encuentroFull,
        clienteNombre: nomInp?.value.trim() || '', clienteEmail: mailInp?.value.trim() || '',
        clienteNumero: armarTelefono(), notas: notasInp?.value.trim() || '', idioma: lang
      });

      removels(DRAFT_KEY);
      if ($('resLastTicketPill')) $('resLastTicketPill').hidden = true;
      savels(LAST_TICKET_KEY, { codigo: res.codigo, reservaId: res.reservaId }, 720);
      enviado = true;
      ultimaReserva = { ...res, duracion: estado.tour.duracion };
      pintarBoardingPass(res, {
        moneda,
        totTxt: formatearTarifa(pr.penFinal, pr.usdFinal, moneda, estado.pax),
        duracion: estado.tour.duracion
      });
      try { window.history.replaceState(null, '', `?n=${encodeURIComponent(res.codigo)}`); } catch {}
      syncResumen(moneda);
      okCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      Notificacion(`${ui.confirmed || '¡Registrada!'} #${formatReservaId(res.reservaId)}`, 'success', 3500);
    } catch (err) {
      const code = err?.message || 'errSave';
      const txt = String(ui[code] || ui.errSave || 'Error').replace('{min}', String(err?.min || 1));
      Notificacion(txt, 'error', 4000);
    } finally {
      sp.restaurar();
      spMob?.restaurar();
      if (btnSub instanceof HTMLButtonElement) btnSub.disabled = Boolean(estado.tour.agotado || !estado.hora);
      if (mobBtn instanceof HTMLButtonElement) mobBtn.disabled = Boolean(estado.tour.agotado || !estado.hora);
    }
  });

  function pintarBoardingPass(res, { totTxt = '', duracion = '', privada = false } = {}) {
    const urlRes = res.urlReserva || construirUrlReserva(res.codigo, lang, window.location.origin);
    const linkBox = $('resOkLinkBox');
    const linkA = $('resOkDirectLink');
    const tourPill = $('resOkTourBadge');
    const dirTxt = $('resOkDirTxt');
    const guestTxt = $('resOkGuestTxt');
    const numRaw = res.reservaId ? String(Math.trunc(Number(res.reservaId))) : '';
    const numFmt = numRaw ? formatReservaId(numRaw) : '';
    const copyVal = numRaw || res.codigo;

    if ($('resOkCodigo')) {
      $('resOkCodigo').textContent = numFmt || res.codigo;
      $('resOkCodigo').dataset.copyVal = copyVal;
    }
    if (tourPill) {
      tourPill.hidden = !res.tourId;
      if (res.tourId) tourPill.textContent = `${ui.okTourNum || 'Tour'} #${res.tourId}`;
    }
    if ($('resOkEstadoPill')) {
      const st = String(res.estado || 'pendiente').toLowerCase();
      $('resOkEstadoPill').textContent = st === 'confirmada' ? '✓ Confirmada' : st === 'completada' ? '✓ Completada' : (ui.estadoPendiente || 'Pendiente');
    }
    if (dirTxt && res.direccion) dirTxt.textContent = res.direccion;
    if (linkBox) linkBox.hidden = false;
    if (linkA instanceof HTMLAnchorElement) linkA.href = urlRes;
    if ($('resOkLinkTxt')) $('resOkLinkTxt').textContent = urlRes.replace(/^https?:\/\//, '');
    $('resOkCopyLinkBtn')?.setAttribute('data-copy-url', urlRes);

    const resumenEl = $('resOkResumen');
    const calBtn = $('resOkCalBtn');
    const icsBtn = $('resOkIcsBtn');
    if (privada) {
      if ($('resOkQrWrap')) $('resOkQrWrap').hidden = true;
      if ($('resOkEmailTxt')) $('resOkEmailTxt').textContent = ui.okPrivada || 'Inicia sesión con tu correo para ver todos los detalles o escríbenos por WhatsApp.';
      if (guestTxt) guestTxt.textContent = '';
      if (resumenEl) { resumenEl.hidden = true; resumenEl.innerHTML = ''; }
      if (calBtn) calBtn.hidden = true;
      if (icsBtn) icsBtn.hidden = true;
      $('resOkWsBtn')?.setAttribute('href', buildWaUrl(`[${copyVal}] Hola, consulto el estado de mi reserva ${copyVal}.`, wsTel));
    } else {
      const fechaSolo = fmtFechaHumana(res.fecha, lang);
      const total = totTxt || (res.moneda === 'pen' ? `S/ ${Number(res.precioTotal || 0).toFixed(2)}` : `$ ${Number(res.precioTotal || 0).toFixed(2)} USD`);
      const nomCorto = soloNombre(res.clienteNombre);
      const emailMask = enmascararCorreo(res.clienteEmail);
      const refLbl = numFmt ? `#${numFmt}` : res.codigo;
      if (guestTxt) guestTxt.textContent = [nomCorto, numFmt ? `#${numFmt}` : ''].filter(Boolean).join(' · ');
      if ($('resOkEmailTxt')) $('resOkEmailTxt').textContent = emailMask ? `${ui.okEmail || ''} ${emailMask}` : '';
      if (resumenEl) {
        resumenEl.hidden = false;
        resumenEl.innerHTML = `
          ${nomCorto ? `<div class="tw-res-trow"><span>${esc(ui.okNombre || 'Nombre')}</span><strong>${esc(nomCorto)}</strong></div>` : ''}
          <div class="tw-res-trow"><span>${esc(ui.okTourNum || 'Tour')}</span><strong>#${esc(res.tourId)} · ${esc(res.tourTitulo)}</strong></div>
          <div class="tw-res-trow"><span>${esc(ui.okFecha || 'Fecha')}</span><strong>${esc(fechaSolo)}</strong></div>
          <div class="tw-res-trow"><span>${esc(ui.okTurno || 'Turno')}</span><strong>${esc(res.hora || '—')}</strong></div>
          <div class="tw-res-trow"><span>${esc(ui.viajerosLbl || 'Viajeros')}</span><strong>${res.pax}</strong></div>
          <div class="tw-res-trow"><span>${esc(ui.okEncuentro || 'Punto de encuentro')}</span><strong>${esc(encuentroRef)}</strong></div>
          <div class="tw-res-trow is-total"><span>${esc(ui.okTotal || 'Total')}</span><strong>${esc(total)}</strong></div>
        `;
      }
      if (calBtn) {
        calBtn.hidden = false;
        calBtn.setAttribute('href', construirGoogleCalendarUrl({
          titulo: `${res.tourTitulo} (${refLbl})`, fecha: res.fecha, hora: res.hora,
          duracion: duracion || '6h', direccion: res.direccion || encuentroFull,
          detalle: `Ticket: ${refLbl} · Viajeros: ${res.pax} · Total: ${total} · ${urlRes}`
        }));
      }
      if (icsBtn) icsBtn.hidden = false;
      $('resOkWsBtn')?.setAttribute('href', buildWaUrl(`[${refLbl}] ${res.tourTitulo} | ${fechaSolo} · ${res.hora} | ${res.pax} pax | ${total} | ${nomCorto} | ${urlRes}`, wsTel));
      renderQrTicket(urlRes);
    }

    setView('ticket');
  }

  $('resOkQrDlBtn')?.addEventListener('click', async () => {
    if (!_qrUrl || !ultimaReserva?.codigo) return;
    try {
      const { default: QRCode } = await import('qrcode');
      const dataUrl = await QRCode.toDataURL(_qrUrl, { width: 480, margin: 2, color: { dark: '#0f172a', light: '#ffffff' } });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `ticket-${ultimaReserva.reservaId || ultimaReserva.codigo}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {}
  });

  $('resOkCopyBtn')?.addEventListener('click', (e) => {
    const el = $('resOkCodigo');
    const cod = el?.dataset?.copyVal || el?.textContent || '';
    if (cod) wicopy(cod, e.currentTarget, ui.copiado || '¡Copiado!');
  });
  $('resOkCopyLinkBtn')?.addEventListener('click', (e) => {
    const url = e.currentTarget?.getAttribute('data-copy-url') || '';
    if (url) wicopy(url, e.currentTarget, ui.copiado || '¡Copiado!');
  });
  $('resOkIcsBtn')?.addEventListener('click', () => {
    if (!ultimaReserva) return;
    descargarIcs({
      codigo: ultimaReserva.codigo, titulo: `${ultimaReserva.tourTitulo} (${ultimaReserva.codigo})`,
      fecha: ultimaReserva.fecha, hora: ultimaReserva.hora, duracion: ultimaReserva.duracion,
      lugar: encuentroFull, detalle: `Código: ${ultimaReserva.codigo} · ${ultimaReserva.pax} pax`
    });
  });
  $('resOkPrintBtn')?.addEventListener('click', () => window.print());
  const volverAForm = () => {
    enviado = false;
    ultimaReserva = null;
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.has('n')) { u.searchParams.delete('n'); window.history.replaceState(null, '', u.pathname + u.search); }
    } catch {}
    if (notasInp) notasInp.value = '';
    document.querySelectorAll('#resNotaChips .tw-res-chip').forEach((b) => b.classList.remove('is-active'));
    setView('form');
    renderCalendario(); renderHorarios(); syncResumen();
  };
  $('resOkNewBtn')?.addEventListener('click', volverAForm);
  $('resNfNewBtn')?.addEventListener('click', volverAForm);

  // Vista directa de Boarding Pass por enlace corto (?n=k7m4p9x) con skeleton pre-paint
  const qRaw = (new URLSearchParams(window.location.search).get('n') || '').trim();
  const qCod = qRaw.toLowerCase();
  if (qRaw) {
    setView('loading');
    const mostrarNoEncontrada = () => {
      if ($('resNfCodeBadge')) $('resNfCodeBadge').textContent = `#${qRaw.slice(0, 14)}`;
      $('resNfWaBtn')?.setAttribute('href', buildWaUrl(`Hola, busqué el código #${qRaw} y no aparece mi reserva.`, wsTel));
      setView('notfound');
    };
    if (!CODIGO_RE.test(qCod)) {
      mostrarNoEncontrada();
    } else {
      leerReservaPorCodigo(qCod).then((resp) => {
        if (resp.ok && resp.reserva) {
          if (resp.reserva.activo === false) { mostrarNoEncontrada(); return; }
          const hit = catalogo.find((t) => t.id === Number(resp.reserva.tourId));
          ultimaReserva = { ...resp.reserva, duracion: hit?.duracion || '6h' };
          enviado = true;
          pintarBoardingPass(resp.reserva, { duracion: ultimaReserva.duracion });
        } else if (resp.motivo === 'privada') {
          pintarBoardingPass({ codigo: qCod }, { privada: true });
        } else {
          mostrarNoEncontrada();
        }
      }).catch(mostrarNoEncontrada);
    }
  } else {
    setView('form');
    renderCalendario();
    renderHorarios();
    syncResumen();
    if (borradorCargado && ui.draftRestored) Notificacion(ui.draftRestored, 'info', 2500);
    try {
      const last = getls(LAST_TICKET_KEY);
      const pill = $('resLastTicketPill');
      if (pill && last?.codigo && CODIGO_RE.test(last.codigo)) {
        pill.href = construirUrlReserva(last.codigo, lang, window.location.origin);
        const lbl = last.reservaId ? `${ui.lastTicketTxt || 'Ver mi última reserva'} (#${formatReservaId(last.reservaId)})` : (ui.lastTicketTxt || 'Ver mi última reserva');
        if ($('resLastTicketTxt')) $('resLastTicketTxt').textContent = lbl;
        pill.hidden = false;
      }
    } catch {}
  }
}

export const init = initReservar;
