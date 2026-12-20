// src/feature/cliente/cliente.js
// Orquestador SPA del Portal del Viajero (/cliente) — Firestore privado, Recordatorios, Favoritos y 10 idiomas
import { configurarCliente, buildWaUrl, formatearTarifa } from '@semillas';
import { alternarTema, obtenerTema, escucharTemaSistema } from '@widev/tema.js';
import { getls } from '@widev/storage.js';
import { leerMetricaLocal, alternarLike } from '@core/servicios/metricas.js';
import { construirUrlReserva, construirGoogleCalendarUrl, formatReservaId } from '@feature/reservar/reservasDb.js';
import { salir } from '@feature/auth/sesion.js';
import { tCli, getCliLang } from './idioma.js';
import {
  cargarPortalCliente,
  leerPortalLocal,
  diasHasta,
  guardarPerfilCliente,
  reenviarVerificacionCorreo,
  cambiarPasswordCliente
} from './dataCliente.js';

const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const parseJson = (id, fb) => { try { return JSON.parse($(id)?.textContent || ''); } catch { return fb; } };
const getPath = (obj, path) => path.split('.').reduce((a, k) => (a && a[k] !== undefined ? a[k] : undefined), obj);

let toastTimer = null;
function toast(msg) {
  const el = $('clToast');
  if (!el || !msg) return;
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2400);
}

function fmtMoney(r = {}) {
  return r.moneda === 'pen'
    ? `S/ ${Number(r.precioTotal || 0).toFixed(2)}`
    : `$${Number(r.precioTotal || 0).toFixed(2)} USD`;
}

const capFirst = (s = '') => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
function fmtFechaCorta(iso = '', lang = 'es', conDia = true) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return String(iso || '—');
  const [y, m, d] = iso.split('-').map(Number);
  const opts = conDia ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short' };
  try { return capFirst(new Intl.DateTimeFormat(lang, opts).format(new Date(y, m - 1, d)).replace(/\./g, '')); }
  catch { return iso; }
}

let _langNow = 'es';
function syncTemaIco() {
  const t = document.documentElement.dataset.theme || obtenerTema('luz');
  const txt = tCli(_langNow);
  document.documentElement.classList.toggle('noche', t === 'noche');
  const ico = $('clThemeIco');
  if (ico) ico.className = t === 'noche' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  const lbl = $('clThemeLbl');
  if (lbl) lbl.textContent = t === 'noche' ? txt.temaLuz : txt.temaNoche;
}

export function initCliente() {
  const main = $('clMain');
  if (!main || main.dataset.ready === '1') return;
  main.dataset.ready = '1';

  const tours = parseJson('clToursData', []);
  const meta = parseJson('clAppMeta', {});
  const wismile = getls('wismile') || {};
  const uid = String(wismile.uid || '');

  let lang = getCliLang(document.documentElement.dataset.cliLang || wismile.idioma || 'es');
  let filtro = 'todas';
  let queryTxt = '';
  let state = leerPortalLocal(uid) || {
    uid,
    clienteId: wismile.clienteId ?? null,
    emailVerified: false,
    isGoogle: false,
    perfil: { ...wismile },
    reservas: []
  };

  const rutaPref = () => (lang === 'es' ? '' : `/${lang}`);
  const syncLangDrop = () => {
    if ($('clLangLbl')) $('clLangLbl').textContent = lang.toUpperCase();
    const flagSlot = $('clLangFlag');
    document.querySelectorAll('[data-cl-lang]').forEach((btn) => {
      const active = btn.getAttribute('data-cl-lang') === lang;
      btn.classList.toggle('is-active', active);
      if (active && flagSlot) {
        const svg = btn.querySelector('.cl-flag-slot')?.innerHTML;
        if (svg) flagSlot.innerHTML = svg;
      }
    });
  };
  const closeLangDrop = () => {
    $('clLangDrop')?.classList.remove('is-open');
    $('clLangBtn')?.setAttribute('aria-expanded', 'false');
  };

  const aplicarIdioma = () => {
    _langNow = lang;
    const t = tCli(lang);
    document.documentElement.dataset.cliLang = lang;
    document.documentElement.lang = lang;
    syncLangDrop();
    syncTemaIco();
    document.querySelectorAll('[data-cl-t]').forEach((el) => {
      const val = getPath(t, el.getAttribute('data-cl-t') || '');
      if (typeof val === 'string') el.textContent = val;
    });
    document.querySelectorAll('[data-cl-ph]').forEach((el) => {
      const val = getPath(t, el.getAttribute('data-cl-ph') || '');
      if (typeof val === 'string' && el instanceof HTMLInputElement) el.placeholder = val;
    });
    const bookHref = `${rutaPref()}/reservar/`;
    const toursHref = `${rutaPref()}/tours/`;
    const waHeroHref = buildWaUrl(t.waHeroMsg, meta.whatsapp);
    $('clHeroBookLink')?.setAttribute('href', bookHref);
    $('clEmptyToursLink')?.setAttribute('href', toursHref);
    $('clFavBrowseLink')?.setAttribute('href', toursHref);
    $('clHomeLink')?.setAttribute('href', `${rutaPref()}/`);
    $('clHeroWaLink')?.setAttribute('href', waHeroHref);
    $('clMobWaLink')?.setAttribute('href', waHeroHref);
    if ($('clGuideHorario')) $('clGuideHorario').textContent = meta.checkinHorario || '2:50 PM – 3:20 PM';
    if ($('clGuideBase')) $('clGuideBase').textContent = `${meta.referencia || 'Hospedaje Hawka'} · ${meta.direccion || ''}`.trim();
    renderTodo();
  };

  const pintarTopUsuario = () => {
    const p = state.perfil || wismile;
    const nombre = p.nombre || wismile.nombre || p.usuario || 'Viajero';
    const ini = (wismile.iniciales || nombre.slice(0, 2)).toUpperCase();
    const t = tCli(lang);
    const h = new Date().getHours();
    const sal = h < 12 ? t.saludos[0] : h < 19 ? t.saludos[1] : t.saludos[2];
    if ($('clTopName')) $('clTopName').textContent = nombre;
    if ($('clHeroNombre')) $('clHeroNombre').textContent = nombre;
    if ($('clHeroSaludo')) $('clHeroSaludo').textContent = sal;
    const ava = $('clTopAva');
    if (ava) {
      const src = typeof p.avatar === 'string' && /^(https?:\/\/|\/(?!\/))/i.test(p.avatar.trim()) ? p.avatar.trim() : '';
      if (src) {
        ava.innerHTML = `<img src="${esc(src)}" alt="${esc(nombre)}" referrerpolicy="no-referrer" />`;
      } else {
        ava.textContent = ini;
      }
    }
    const pill = $('clClienteIdPill');
    if (pill) {
      pill.hidden = !state.clienteId;
      if (state.clienteId) pill.textContent = `#${state.clienteId}`;
    }
    if ($('clVerifyBanner')) $('clVerifyBanner').hidden = Boolean(state.emailVerified || !state.perfil?.email);
  };

  const recordatorioTxt = (r, t) => {
    if (r.estado === 'completada') return '';
    if (r.estado === 'pendiente') return t.remPend;
    const d = diasHasta(r.fecha);
    if (d === 0) return t.remHoy;
    if (d === 1) return t.remManana;
    if (d !== null && d > 1) return t.remDias.replace('{n}', String(d));
    return '';
  };

  const badgeEstado = (estado, t) => {
    const cls = estado === 'confirmada' ? 'is-ok' : estado === 'completada' ? 'is-done' : 'is-pend';
    return `<span class="cl-badge ${cls}"><i class="fa-solid fa-circle" aria-hidden="true"></i> ${esc(t.estados[estado] || estado)}</span>`;
  };

  const accionesReserva = (r, t) => {
    const ticketUrl = construirUrlReserva(r.codigo, lang, location.origin);
    const refNum = r.reservaId ? formatReservaId(r.reservaId) : (r.codigo || '');
    const calUrl = construirGoogleCalendarUrl({
      titulo: r.tourTitulo || 'Huacachina Tour',
      fecha: r.fecha,
      hora: r.hora,
      direccion: `${meta.referencia || 'Hospedaje Hawka'} · ${meta.direccion || ''}`,
      detalle: `Ticket #${refNum} · ${ticketUrl}`
    });
    const waMsg = t.waBookMsg
      .replace('{codigo}', refNum)
      .replace('{titulo}', r.tourTitulo || 'Tour')
      .replace('{fecha}', r.fecha || '')
      .replace('{hora}', r.hora || '')
      .replace('{pax}', String(r.pax || 1));
    const reviewHref = `${rutaPref()}/${r.tourSlug || ''}#resenas`;
    return `
      <a href="${esc(ticketUrl)}" class="cl-btn is-pri is-sm"><i class="fa-solid fa-ticket" aria-hidden="true"></i> ${esc(t.ticket)}</a>
      ${r.estado !== 'completada' ? `<a href="${esc(buildWaUrl(waMsg, meta.whatsapp))}" target="_blank" rel="noopener noreferrer" class="cl-btn is-wa is-sm"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> ${esc(t.waConfirm)}</a>` : ''}
      ${r.estado !== 'completada' ? `<a href="${esc(calUrl)}" target="_blank" rel="noopener noreferrer" class="cl-btn is-sec is-sm"><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i> ${esc(t.calendar)}</a>` : ''}
      ${r.estado !== 'completada' ? `<a href="${esc(meta.mapsUrl || '#')}" target="_blank" rel="noopener noreferrer" class="cl-btn is-sec is-sm"><i class="fa-solid fa-map-location-dot" aria-hidden="true"></i> ${esc(t.mapa)}</a>` : ''}
      ${r.estado === 'completada' && r.tourSlug ? `<a href="${esc(reviewHref)}" class="cl-btn is-sec is-sm"><i class="fa-solid fa-star" aria-hidden="true"></i> ${esc(t.resena)}</a>` : ''}
    `;
  };

  const renderInicio = () => {
    const t = tCli(lang);
    const list = state.reservas || [];
    const done = list.filter((r) => r.estado === 'completada').length;
    const prox = list.find((r) => r.estado !== 'completada' && (diasHasta(r.fecha) ?? -1) >= 0) || list.find((r) => r.estado !== 'completada');

    if ($('clKpiTotal')) $('clKpiTotal').textContent = String(list.length);
    if ($('clKpiDone')) $('clKpiDone').textContent = String(done);
    if ($('clKpiNext')) $('clKpiNext').textContent = prox ? fmtFechaCorta(prox.fecha, lang, false) : '—';
    if ($('clKpiNextSub')) $('clKpiNextSub').textContent = prox ? `${prox.hora || ''} · #${prox.reservaId ? formatReservaId(prox.reservaId) : prox.codigo}` : t.kpiNextSub;

    const box = $('clNextBox');
    if (!box) return;
    if (!prox) {
      box.className = 'cl-next-empty';
      box.innerHTML = `<i class="fa-regular fa-calendar" aria-hidden="true"></i><strong>${esc(t.nextEmptyTit)}</strong><p>${esc(t.nextEmptySub)}</p><a href="${rutaPref()}/tours/" class="cl-btn is-pri"><i class="fa-solid fa-compass" aria-hidden="true"></i> ${esc(t.nextEmptyBtn)}</a>`;
      return;
    }
    const rem = recordatorioTxt(prox, t);
    box.className = 'cl-next-card';
    box.innerHTML = `
      <div class="cl-res-top">
        <button type="button" class="cl-code-btn" data-copy-code="${esc(prox.reservaId || prox.codigo)}"><i class="fa-regular fa-copy" aria-hidden="true"></i> #${esc(prox.reservaId ? formatReservaId(prox.reservaId) : prox.codigo)}</button>
        ${badgeEstado(prox.estado, t)}
      </div>
      ${rem ? `<div class="cl-rem-bar ${prox.estado === 'confirmada' ? 'is-ok' : ''}"><i class="fa-solid fa-bell" aria-hidden="true"></i> <span>${esc(rem)}</span></div>` : ''}
      <h3 class="cl-res-tit">${esc(prox.tourTitulo || prox.tourSlug || 'Tour Huacachina')}</h3>
      <div class="cl-res-meta">
        <span><i class="fa-regular fa-calendar" aria-hidden="true"></i> ${esc(fmtFechaCorta(prox.fecha, lang))}</span>
        <span><i class="fa-solid fa-users" aria-hidden="true"></i> ${esc(prox.pax || 1)} ${esc(t.pax)}</span>
        <span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${esc(prox.hora || '—')}</span>
        <span><i class="fa-solid fa-tag" aria-hidden="true"></i> ${esc(fmtMoney(prox))}</span>
      </div>
      <div class="cl-res-acts">${accionesReserva(prox, t)}</div>
    `;
  };

  const renderReservas = () => {
    const t = tCli(lang);
    const wrap = $('clResList');
    if (!wrap) return;
    const q = queryTxt.trim().toLowerCase();
    const qSp = q.replace(/\s+/g, '');
    const list = (state.reservas || []).filter((r) => {
      if (filtro !== 'todas' && r.estado !== filtro) return false;
      if (q) {
        const hay = `${r.codigo} ${r.reservaId || ''} ${r.tourTitulo || ''} ${r.fecha || ''} ${r.clienteNombre || ''}`.toLowerCase();
        if (!hay.includes(q) && !(qSp.length >= 3 && hay.replace(/\s+/g, '').includes(qSp))) return false;
      }
      return true;
    });
    if (!list.length) {
      wrap.innerHTML = `<div class="cl-next-empty"><i class="fa-solid fa-ticket" aria-hidden="true"></i><strong>${esc(t.resEmpty)}</strong><a href="${rutaPref()}/tours/" class="cl-btn is-pri">${esc(t.nextEmptyBtn)}</a></div>`;
      return;
    }
    wrap.innerHTML = list.map((r) => {
      const rem = recordatorioTxt(r, t);
      return `<article class="cl-res-card">
        <div class="cl-res-top">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <button type="button" class="cl-code-btn" data-copy-code="${esc(r.reservaId || r.codigo)}"><i class="fa-regular fa-copy" aria-hidden="true"></i> #${esc(r.reservaId ? formatReservaId(r.reservaId) : r.codigo)}</button>
            ${r.tourId ? `<span class="cl-badge">Tour #${esc(r.tourId)}</span>` : ''}
          </div>
          ${badgeEstado(r.estado, t)}
        </div>
        ${rem && r.estado === 'confirmada' && (diasHasta(r.fecha) ?? 99) <= 2 ? `<div class="cl-rem-bar is-ok"><i class="fa-solid fa-bell" aria-hidden="true"></i> <span>${esc(rem)}</span></div>` : ''}
        <h3 class="cl-res-tit">${esc(r.tourTitulo || r.tourSlug || 'Tour Huacachina')}</h3>
        <div class="cl-res-meta">
          <span><i class="fa-regular fa-calendar" aria-hidden="true"></i> ${esc(fmtFechaCorta(r.fecha, lang))}</span>
          <span><i class="fa-solid fa-users" aria-hidden="true"></i> ${esc(r.pax || 1)} ${esc(t.pax)}</span>
          <span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${esc(r.hora || '—')}</span>
          <span><i class="fa-solid fa-tag" aria-hidden="true"></i> ${esc(fmtMoney(r))}</span>
        </div>
        <div class="cl-res-acts">${accionesReserva(r, t)}</div>
      </article>`;
    }).join('');
  };

  const renderFavoritos = () => {
    const t = tCli(lang);
    const grid = $('clFavGrid');
    if (!grid) return;
    const favs = tours.filter((tr) => leerMetricaLocal('tours', tr.id)?.liked);
    if (!favs.length) {
      grid.innerHTML = `<div class="cl-next-empty" style="grid-column:1/-1"><i class="fa-regular fa-heart" aria-hidden="true"></i><strong>${esc(t.favEmpty)}</strong><a href="${rutaPref()}/tours/" class="cl-btn is-pri">${esc(t.favBtn)}</a></div>`;
      return;
    }
    grid.innerHTML = favs.map((tr) => {
      const tit = tr.titulos?.[lang] || tr.titulos?.en || tr.titulos?.es || tr.slug;
      return `
      <article class="cl-fav-card">
        <img src="${esc(tr.imagen)}" alt="${esc(tit)}" loading="lazy" />
        <div class="cl-fav-body">
          <div>
            <h3>${esc(tit)}</h3>
            <span class="cl-fav-price">${esc(formatearTarifa(tr.pen, tr.usd, 'usd', 1))}</span>
          </div>
          <div class="cl-fav-acts">
            <a href="${rutaPref()}/${esc(tr.slug)}/" class="cl-btn is-pri is-sm">${esc(t.verTour)}</a>
            <button type="button" class="cl-btn is-sec is-sm" data-unfav="${tr.id}"><i class="fa-solid fa-heart-crack" aria-hidden="true"></i> ${esc(t.quitarFav)}</button>
          </div>
        </div>
      </article>
    `;
    }).join('');
  };

  const renderPerfil = () => {
    const p = state.perfil || wismile;
    const t = tCli(lang);
    if ($('clPfNom')) $('clPfNom').value = p.nombre || '';
    if ($('clPfApe')) $('clPfApe').value = p.apellidos || '';
    if ($('clPfUser')) $('clPfUser').value = p.usuario || '';
    if ($('clPfEmail')) $('clPfEmail').value = p.email || '';
    if ($('clPfWa')) $('clPfWa').value = p.whatsapp || '';
    if ($('clPfLang')) $('clPfLang').value = getCliLang(lang || p.idioma);
    if ($('clPfAvatar')) $('clPfAvatar').value = p.avatar || '';
    const vb = $('clPfVerifyBadge');
    if (vb) {
      vb.className = `cl-badge ${state.emailVerified ? 'is-ok' : 'is-pend'}`;
      vb.innerHTML = `<i class="fa-solid ${state.emailVerified ? 'fa-circle-check' : 'fa-circle-exclamation'}" aria-hidden="true"></i> ${esc(state.emailVerified ? t.pfVerifOk : t.pfVerifNo)}`;
    }
    if ($('clGoogleNote')) $('clGoogleNote').hidden = !state.isGoogle;
    if ($('clPassForm')) $('clPassForm').hidden = Boolean(state.isGoogle);
  };

  const renderTodo = () => {
    pintarTopUsuario();
    renderInicio();
    renderReservas();
    renderFavoritos();
    renderPerfil();
  };

  const activarModulo = (mod, push = true) => {
    const id = ['inicio', 'reservas', 'favoritos', 'perfil'].includes(mod) ? mod : 'inicio';
    main.dataset.modulo = id;
    document.querySelectorAll('[data-cl-panel]').forEach((p) => p.classList.toggle('is-active', p.getAttribute('data-cl-panel') === id));
    document.querySelectorAll('.cl-nav-item[data-cl-nav], .cl-mob-dock [data-cl-nav]').forEach((a) => {
      a.classList.toggle('is-active', a.getAttribute('data-cl-nav') === id);
    });
    if (push) history.pushState(null, '', id === 'inicio' ? '/cliente/' : `/cliente/${id}/`);
    if (id === 'favoritos') renderFavoritos();
  };

  // Navegación SPA & controles shell
  document.addEventListener('click', async (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const langOpt = target.closest('[data-cl-lang]');
    if (langOpt) {
      lang = getCliLang(langOpt.getAttribute('data-cl-lang') || 'es');
      try { localStorage.setItem('tw_cli_lang', lang); } catch {}
      closeLangDrop();
      aplicarIdioma();
      return;
    }
    if (!target.closest('#clLangDrop')) closeLangDrop();

    const nav = target.closest('[data-cl-nav]');
    if (nav) { e.preventDefault(); activarModulo(nav.getAttribute('data-cl-nav') || 'inicio'); return; }

    const copyBtn = target.closest('[data-copy-code]');
    if (copyBtn) {
      const code = copyBtn.getAttribute('data-copy-code') || '';
      try { await navigator.clipboard.writeText(code); toast(`${tCli(lang).copied}: #${code}`); } catch {}
      return;
    }

    const unf = target.closest('[data-unfav]');
    if (unf) {
      const tid = Number(unf.getAttribute('data-unfav'));
      if (tid) alternarLike('tours', tid, { onUpdate: renderFavoritos });
      renderFavoritos();
      return;
    }

    const fp = target.closest('[data-cl-f]');
    if (fp) {
      filtro = fp.getAttribute('data-cl-f') || 'todas';
      document.querySelectorAll('[data-cl-f]').forEach((b) => b.classList.toggle('is-on', b === fp));
      renderReservas();
    }
  });

  $('clLangBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const drop = $('clLangDrop');
    const open = Boolean(drop?.classList.toggle('is-open'));
    $('clLangBtn')?.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLangDrop();
  });
  $('clCollapseBtn')?.addEventListener('click', () => {
    const col = document.documentElement.classList.toggle('cl-collapsed');
    try { localStorage.setItem(configurarCliente.sidebarKey, String(col)); } catch {}
  });
  $('clThemeBtn')?.addEventListener('click', () => { alternarTema(); syncTemaIco(); });
  $('clLogoutBtn')?.addEventListener('click', () => salir());
  $('clMobLogoutBtn')?.addEventListener('click', () => salir());
  $('clSearchInp')?.addEventListener('input', (e) => {
    queryTxt = e.target instanceof HTMLInputElement ? e.target.value : '';
    if (main.dataset.modulo !== 'reservas') activarModulo('reservas');
    renderReservas();
  });

  let lastSyncTs = Date.now();
  let syncing = false;
  const sincronizarPortal = async ({ forzar = true, mostrarToast = true, btn = null } = {}) => {
    if (syncing) return;
    syncing = true;
    if (btn) btn.disabled = true;
    const mini = $('clNextSyncBtn');
    mini?.classList.add('is-spin');
    try {
      state = await cargarPortalCliente(uid, forzar);
      lastSyncTs = Date.now();
      let savedLang = '';
      try { savedLang = localStorage.getItem('tw_cli_lang') || ''; } catch {}
      lang = getCliLang(savedLang || state.perfil?.idioma || lang);
      aplicarIdioma();
      if (mostrarToast) toast(tCli(lang).syncOk);
    } catch {} finally {
      syncing = false;
      if (btn) btn.disabled = false;
      mini?.classList.remove('is-spin');
    }
  };

  $('clSyncBtn')?.addEventListener('click', () => sincronizarPortal({ btn: $('clSyncBtn') }));
  $('clNextSyncBtn')?.addEventListener('click', () => sincronizarPortal({ btn: $('clNextSyncBtn') }));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastSyncTs > 30_000) {
      sincronizarPortal({ forzar: true, mostrarToast: false });
    }
  });

  $('clVerifyBtn')?.addEventListener('click', async () => {
    try { await reenviarVerificacionCorreo(); toast(tCli(lang).verifySent); }
    catch (err) { toast(err?.message || 'Error'); }
  });

  $('clPfForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('clPfSaveBtn');
    if (btn) btn.disabled = true;
    try {
      const next = await guardarPerfilCliente(uid, {
        nombre: $('clPfNom')?.value,
        apellidos: $('clPfApe')?.value,
        usuario: $('clPfUser')?.value,
        whatsapp: $('clPfWa')?.value,
        idioma: $('clPfLang')?.value,
        avatar: $('clPfAvatar')?.value
      });
      state.perfil = { ...(state.perfil || {}), ...next };
      lang = getCliLang(next.idioma || lang);
      try { localStorage.setItem('tw_cli_lang', lang); } catch {}
      aplicarIdioma();
      toast(tCli(lang).savedOk);
    } catch (err) {
      toast(err?.message || 'Error');
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  $('clPassForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const t = tCli(lang);
    const act = $('clPassAct')?.value || '';
    const neu = $('clPassNew')?.value || '';
    const conf = $('clPassConf')?.value || '';
    if (neu.length < 6) return toast(t.errPassLen);
    if (neu !== conf) return toast(t.errPassMatch);
    const btn = $('clPassBtn');
    if (btn) btn.disabled = true;
    try {
      await cambiarPasswordCliente(act, neu);
      e.target.reset();
      toast(t.passOk);
    } catch (err) {
      toast(err?.message || 'Error');
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  window.addEventListener('popstate', () => {
    const seg = location.pathname.replace(/^\/cliente\/?|\/$/g, '');
    activarModulo(seg || 'inicio', false);
  });

  syncTemaIco();
  escucharTemaSistema(syncTemaIco);
  aplicarIdioma();
  sincronizarPortal({ forzar: false, mostrarToast: false });
}

document.addEventListener('astro:page-load', initCliente);
initCliente();
