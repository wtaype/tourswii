// src/feature/tours/tours.js
// 🏜️ Controlador Cliente Detalle de Tour — Galería (@widev/galeria.js), Calculadora WA & wimoneda (0 KB dataProductos)

import { wiGaleria, abrirGaleria } from '@widev/galeria.js';
import { wiVista } from '@widev/animacion.js';
import { getls, savels, removels } from '@widev/storage.js';
import { avatar } from '@widev/nombre.js';
import { wiTiempo, formatearFechaHora, parseFechaD1 } from '@widev/fecha.js';
import { wiSmart } from '@widev/wismart.js';
import { leerMetricaLocal, refrescarMetrica, alternarLike } from '@core/servicios/metricas.js';
import '@widev/witip.js';
import { configurar, STORAGE_KEY, WHATSAPP_DEFECTO, formatearTarifa, buildWaUrl } from '@semillas';

const $ = (id) => document.getElementById(id);

function getMoneda() {
  try {
    const c = localStorage.getItem(configurar.storageKeys.moneda);
    return c === 'pen' || c === 'usd' ? c : (getls(STORAGE_KEY)?.tarifas?.monedaPrincipal || 'usd');
  } catch {
    return 'usd';
  }
}

function construirUrlWa({ pen, usd, titulo, tpl, tel, moneda, pax, fecha, horario }) {
  const p = Math.max(1, Number(pax) || 1);
  const precioUnit = formatearTarifa(pen, usd, moneda, 1);
  const totalFmt = formatearTarifa(pen, usd, moneda, p);
  const msg = String(tpl || 'Hola, quiero reservar "{tour}" ({precio}).')
    .replace(/\{tour\}/g, titulo || 'Tour Huacachina')
    .replace(/\{precio\}/g, precioUnit)
    .replace(/\{fecha\}/g, fecha || 'Por definir')
    .replace(/\{pax\}/g, String(p))
    .replace(/\{horario\}/g, horario || '3:00 PM')
    .replace(/\{total\}/g, totalFmt);
  return buildWaUrl(msg, tel || WHATSAPP_DEFECTO);
}

export function initTours() {
  const root = $('tourDetallePage');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const docId = root.dataset.docId || '';
  const tourId = root.dataset.tourId || docId;
  const slug = root.dataset.slug || '';
  const resBase = root.dataset.resBase || '/reservar/';
  const lang = document.documentElement?.lang || 'es';

  const cacheTours = getls('tw_tours_cache');
  const cachedTour = Array.isArray(cacheTours) ? cacheTours.find((t) => t.docId === docId || t.slug === slug) : null;
  const cacheAj = getls('tw_tours_ajustes_cache');
  const cacheApp = getls(STORAGE_KEY);

  const hoyIso = new Date().toISOString().slice(0, 10);
  const pr = cachedTour?.promo;
  const enPromo = Boolean(pr?.activa && Number(pr?.pct) > 0 && (!pr.inicio || hoyIso >= pr.inicio) && (!pr.fin || hoyIso <= pr.fin));
  const mult = enPromo ? (100 - Math.min(90, Math.max(0, Number(pr.pct)))) / 100 : 1;
  const pen = cachedTour?.precios?.pen !== undefined ? Math.round(Number(cachedTour.precios.pen) * mult) : Number(root.dataset.pen ?? 0);
  const usd = cachedTour?.precios?.usd !== undefined ? Math.round(Number(cachedTour.precios.usd) * mult * 100) / 100 : Number(root.dataset.usd ?? 0);
  const tLang = cachedTour?.idiomas?.[lang] || cachedTour?.idiomas?.es || {};
  const titulo = tLang?.detalle?.tituloLargo || tLang?.titulo || root.dataset.titulo || slug;
  const horarioDef = cachedTour?.horaSalida || root.dataset.horarioDef || '3:00 PM';
  const waTpl = cacheAj?.idiomas?.[lang]?.waPlantillaDetalle || cacheAj?.idiomas?.es?.waPlantillaDetalle || root.dataset.waTpl || '';
  const waTel = cacheAj?.whatsappOverride || cacheApp?.contacto?.whatsapp || root.dataset.waTel || '';

  if (!window.__twTourPageGaleria) {
    window.__twTourPageGaleria = wiGaleria('.tw-tp-gal-img', { altFallback: slug });
  }

  let galIdxActivo = 0;
  const heroImg = $('tpGalHeroImg');
  const thumbs = Array.from(root.querySelectorAll('.tw-tp-thumb'));

  thumbs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      galIdxActivo = idx;
      thumbs.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      const img = btn.querySelector('img');
      if (img && heroImg instanceof HTMLImageElement) {
        const realSrc = img.dataset.src || img.getAttribute('src') || img.src || '';
        if (realSrc) {
          if (img.dataset.src) {
            img.src = realSrc;
            delete img.dataset.src;
          }
          heroImg.src = realSrc;
        }
        heroImg.alt = img.alt;
      }
    });
  });

  const abrirLightboxActual = () => {
    const imgs = Array.from(root.querySelectorAll('.tw-tp-gal-img'));
    const target = imgs[galIdxActivo] || imgs[0];
    if (target instanceof HTMLImageElement) {
      abrirGaleria(target, '.tw-tp-gal-img', heroImg?.alt || slug);
    }
  };

  $('tpGalMain')?.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('#tpLikeBtn')) return;
    abrirLightboxActual();
  });
  $('tpGalMain')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirLightboxActual(); }
  });

  const refImg = $('tpRefImg');
  if (refImg instanceof HTMLImageElement) {
    const abrirRef = () => {
      if (refImg.dataset.src) {
        refImg.src = refImg.dataset.src;
        delete refImg.dataset.src;
      }
      abrirGaleria(refImg, '.tw-tp-ref-img', refImg.alt || slug);
    };
    refImg.addEventListener('click', abrirRef);
    refImg.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirRef(); }
    });
  }

  const fechaInp = $('tpFecha');
  const horarioSel = $('tpHorario');
  const paxValEl = $('tpPaxVal');
  const totalEl = $('tpTotal');
    const waBtn = $('tpWaBtn');
  const resBtn = $('tpReserveBtn');
  const stickyBar = $('tpStickyBar');
  const stickyPriceEl = $('tpStickyPrice');
  const stickyMetaEl = $('tpStickyMetaTxt');
  const stickyWaBtn = $('tpStickyWaBtn');
  const stickyResBtn = $('tpStickyResBtn');
  const bookCard = $('tpBookCard');

  const fmtIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (fechaInp instanceof HTMLInputElement) {
    const h = new Date();
    const manana = new Date(h.getFullYear(), h.getMonth(), h.getDate() + 1);
    fechaInp.min = fmtIso(h);
    if (!fechaInp.value) fechaInp.value = fmtIso(manana);
  }

  let pax = 1;
  const actualizarCalculo = (moneda = getMoneda()) => {
    if (paxValEl) paxValEl.textContent = String(pax);
    const totalTxt = formatearTarifa(pen, usd, moneda, pax);
    [totalEl, stickyPriceEl].forEach((el) => {
      if (!el) return;
      el.setAttribute('data-price-pax', String(pax));
      el.textContent = totalTxt;
    });
    const rawFecha = fechaInp instanceof HTMLInputElement ? fechaInp.value : '';
    if (stickyMetaEl) {
      const [, mm, dd] = rawFecha.split('-');
      stickyMetaEl.textContent = dd && mm ? `${dd}/${mm} · ${pax} pax` : `${pax} pax`;
    }
    const fechaTxt = rawFecha ? rawFecha.replace(/-/g, '/') : '';
    const horaTxt = horarioSel instanceof HTMLSelectElement ? horarioSel.value : horarioDef;
    const waUrl = construirUrlWa({ pen, usd, titulo, tpl: waTpl, tel: waTel, moneda, pax, fecha: fechaTxt, horario: horaTxt });
    waBtn?.setAttribute('href', waUrl);
    stickyWaBtn?.setAttribute('href', waUrl);
    const resParams = new URLSearchParams({ tour: tourId, pax: String(pax) });
    if (rawFecha) resParams.set('fecha', rawFecha);
    if (horaTxt) resParams.set('hora', horaTxt);
    const resUrl = `${resBase}?${resParams.toString()}`;
    resBtn?.setAttribute('href', resUrl);
    stickyResBtn?.setAttribute('href', resUrl);
  };

  $('tpStickyGoForm')?.addEventListener('click', () => {
    bookCard?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  if (stickyBar && bookCard && 'IntersectionObserver' in window) {
    const ioBook = new IntersectionObserver(
      (entries) => stickyBar.classList.toggle('is-hidden', Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.15 }
    );
    ioBook.observe(bookCard);
  }

  $('tpPaxMinus')?.addEventListener('click', () => { if (pax > 1) { pax--; actualizarCalculo(); } });
  $('tpPaxPlus')?.addEventListener('click', () => { if (pax < 20) { pax++; actualizarCalculo(); } });
  fechaInp?.addEventListener('change', () => actualizarCalculo());
  horarioSel?.addEventListener('change', () => actualizarCalculo());
  actualizarCalculo();

  window.__twTourMonedaHandler && window.removeEventListener('wimoneda-changed', window.__twTourMonedaHandler);
  window.__twTourMonedaHandler = (e) => actualizarCalculo(e?.detail || getMoneda());
  window.addEventListener('wimoneda-changed', window.__twTourMonedaHandler);

  root.querySelectorAll('.tw-tp-faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.tw-tp-faq');
      if (item) btn.setAttribute('aria-expanded', String(item.classList.toggle('is-open')));
    });
  });

  wiVista('#tourDetallePage .tw-tp-anim', null, { anim: 'wi_fadeUp', stagger: 90 });
  initTourLike(tourId);
  initReviewsD1(slug);
}

function initTourLike(rawTourId) {
  const btn = $('tpLikeBtn');
  const cnt = $('tpLikeCnt');
  const id = Math.trunc(Number(rawTourId || btn?.getAttribute('data-tp-like') || 0));
  if (!btn || !id || btn.dataset.bound === '1') return;
  btn.dataset.bound = '1';

  const pintar = (st) => {
    if (!st) return;
    if (cnt && st.likes !== null && st.likes !== undefined) cnt.textContent = String(st.likes);
    btn.classList.toggle('is-liked', Boolean(st.liked));
    btn.setAttribute('aria-pressed', String(Boolean(st.liked)));
  };

  pintar(leerMetricaLocal('tours', id));
  wiSmart({ js: [async () => refrescarMetrica('tours', id, pintar)] });

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const base = Number(btn.getAttribute('data-base-likes') || cnt?.textContent || 0);
    btn.classList.remove('is-pop');
    void btn.offsetWidth;
    btn.classList.add('is-pop');
    alternarLike('tours', id, { likesActual: base, onUpdate: pintar });
  });
}

const escHtml = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function initReviewsD1(slug) {
  const box = $('tpReviews');
  const list = $('tpRevList');
  if (!box || !list || !slug || box.dataset.rv === '1') return;
  box.dataset.rv = '1';

  const form = $('tpRevForm');
  const msgEl = $('tpRevMsg');
  const statEl = $('tpRevStat');
  const topRate = $('tpTopRate');
  const topRateTxt = $('tpTopRateTxt');
  const rateInp = $('tpRevRating');
  const scoreTxt = $('tpRevScoreTxt');
  const moodEl = $('tpRevMood');
  const starsWrap = form?.querySelector('[data-moods]');
  const moods = (() => {
    try { return JSON.parse(starsWrap?.getAttribute('data-moods') || '{}'); } catch { return {}; }
  })();

  const draftKey = `tw_rev_draft_${slug}`;
  const setCampo = (name, valor) => {
    const el = form?.querySelector(`[name="${name}"]`);
    if (el && valor) el.value = valor;
  };
  const guardarBorrador = () => {
    if (!form) return;
    const fd = new FormData(form);
    savels(draftKey, {
      nombre: String(fd.get('nombre') || ''),
      pais: String(fd.get('pais') || ''),
      email: String(fd.get('email') || ''),
      rating: Number(fd.get('rating') || 5),
      comentario: String(fd.get('comentario') || '')
    }, 24);
  };

  const wiUser = getls('wismile');
  if (wiUser) {
    setCampo('nombre', [wiUser.nombre, wiUser.apellidos].filter(Boolean).join(' ') || wiUser.usuario || '');
    if (wiUser.email) setCampo('email', wiUser.email);
  }

  const syncStars = (n = 5, guardar = false) => {
    const val = Math.max(1, Math.min(5, Number(n) || 5));
    if (rateInp) rateInp.value = String(val);
    if (scoreTxt) scoreTxt.textContent = `${val}/5`;
    if (moodEl) {
      moodEl.textContent = moods[String(val)] || '';
      moodEl.classList.toggle('is-good', val >= 4);
      moodEl.classList.toggle('is-mid', val === 3);
      moodEl.classList.toggle('is-bad', val <= 2);
    }
    form?.querySelectorAll('[data-star]').forEach((s) => s.classList.toggle('is-on', Number(s.getAttribute('data-star')) <= val));
    if (guardar) guardarBorrador();
  };

  const borrador = getls(draftKey);
  if (borrador && typeof borrador === 'object') {
    setCampo('nombre', borrador.nombre);
    setCampo('pais', borrador.pais);
    setCampo('email', borrador.email);
    setCampo('comentario', borrador.comentario);
    if (borrador.rating) syncStars(borrador.rating);
  }

  topRate?.addEventListener('click', (e) => {
    e.preventDefault();
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => $('tpRevNombre')?.focus(), 380);
  });

  form?.addEventListener('input', guardarBorrador);
  form?.querySelectorAll('[data-star]').forEach((btn) => {
    btn.addEventListener('click', () => syncStars(btn.getAttribute('data-star'), true));
  });

  const lang = document.documentElement?.lang || 'es';
  const sumEl = $('tpRevSummary');
  const bigScoreEl = $('tpRevBigScore');
  const bigCntEl = $('tpRevBigCount');
  const barsEl = $('tpRevBars');
  const toolsEl = $('tpRevTools');
  const pillsEl = $('tpRevPills');
  const starChipEl = $('tpRevStarChip');
  const qEl = $('tpRevQ');
  const paisInp = $('tpRevPais');
  const revCacheKey = `tw_rev_v2_${slug}`;
  const filtro = { dias: 0, orden: 'recientes', estrella: 0, verificada: false, q: '' };
  let rawReviews = [];
  let revMods = null;
  let lastSnap = '';
  let revSmartEnqueued = false;

  const getRevMods = () => (revMods ||= Promise.all([
    import('@widev/flags.js'),
    import('./lib/listaPais.js'),
    import('@widev/imgwii.js'),
    import('@widev/wismart.js')
  ]).then(([f, p, img, sm]) => ({ wiflags: f.wiflags, ...p, imgwii: img.imgwii, wiSmart: sm.wiSmart })));

  const hidratarFotosRev = (imgwii) => {
    imgwii?.ver(list);
    if (!window.__twRevGaleria) {
      window.__twRevGaleria = wiGaleria('.tw-tp-rev-foto', { altFallback: slug });
    }
  };

  if (paisInp) {
    paisInp.addEventListener('focus', async () => {
      try {
        const [{ wiSugerencias }, { getSugerenciasPais }] = await Promise.all([
          import('@widev/sugerencias.js'),
          import('./lib/listaPais.js')
        ]);
        wiSugerencias(paisInp, {
          sugerencias: () => getSugerenciasPais(lang),
          maxResultados: 6,
          onSelect: () => guardarBorrador()
        });
        paisInp.dispatchEvent(new Event('input'));
      } catch {}
    }, { once: true });
  }

  const setMsg = (txt, tipo = '') => {
    if (!msgEl) return;
    const span = msgEl.querySelector('span');
    const ico = msgEl.querySelector('i');
    msgEl.classList.remove('is-ok', 'is-err');
    if (tipo === 'ok') {
      msgEl.classList.add('is-ok');
      if (ico) ico.className = 'fa-solid fa-circle-check';
    } else if (tipo === 'err') {
      msgEl.classList.add('is-err');
      if (ico) ico.className = 'fa-solid fa-circle-exclamation';
    } else if (ico) {
      ico.className = 'fa-solid fa-shield-halved';
    }
    if (span) span.textContent = txt || msgEl.dataset.hint || '';
  };

  const syncPillsUI = () => {
    const isDefault = !filtro.dias && !filtro.estrella && !filtro.verificada && !filtro.q && filtro.orden === 'recientes';
    pillsEl?.querySelector('[data-rev-reset]')?.classList.toggle('is-on', isDefault);
    pillsEl?.querySelectorAll('[data-rev-dias]').forEach((b) =>
      b.classList.toggle('is-on', filtro.dias === Number(b.getAttribute('data-rev-dias')))
    );
    pillsEl?.querySelectorAll('[data-rev-sort]').forEach((b) =>
      b.classList.toggle('is-on', filtro.orden === b.getAttribute('data-rev-sort'))
    );
    pillsEl?.querySelector('[data-rev-ver]')?.classList.toggle('is-on', filtro.verificada);
    barsEl?.querySelectorAll('[data-rstar]').forEach((b) =>
      b.classList.toggle('is-on', filtro.estrella === Number(b.getAttribute('data-rstar')))
    );
    if (starChipEl) {
      starChipEl.hidden = !filtro.estrella;
      if (filtro.estrella) starChipEl.innerHTML = `<i class="fa-solid fa-xmark" aria-hidden="true"></i> ${filtro.estrella} <i class="fa-solid fa-star" aria-hidden="true"></i>`;
    }
  };

  const renderCards = async () => {
    if (!rawReviews.length) {
      list.innerHTML = `<p class="tw-tp-rev-empty">${escHtml(list.dataset.empty)}</p>`;
      return;
    }
    const { wiflags, filtrarOrdenarReviews, renderFotosReview, PAISES_90, CIUDADES_ISO, imgwii, wiSmart } = await getRevMods();
    const numMap = new Map([...rawReviews].sort((a, b) => Number(a.id) - Number(b.id)).map((r, i) => [r.id, i + 1]));
    const items = filtrarOrdenarReviews(rawReviews, filtro);
    list.innerHTML = items.length
      ? items.map((r) => {
        const num = Number(r.revNum || numMap.get(r.id) || 1);
        const stars = '<i class="fa-solid fa-star" aria-hidden="true"></i>'.repeat(Math.max(1, Math.min(5, Number(r.rating || 5))));
        const ms = parseFechaD1(r.creado);
        const rel = ms ? wiTiempo(ms, lang) : '';
        const abs = ms ? formatearFechaHora(ms, lang) : '';
        const flag = r.autorPais ? wiflags(r.autorPais, { lang, ciudades: CIUDADES_ISO, paises: PAISES_90 }) : { html: '' };
        const respMs = parseFechaD1(r.respondido);
        const respRel = respMs ? wiTiempo(respMs, lang) : '';
        const fotosHtml = renderFotosReview(r.fotos, { alt: r.autorNombre || slug });
        return `<article class="tw-tp-rev-card">
          <div class="tw-tp-rev-card-top">
            <div class="tw-tp-rev-author">
              <span class="tw-tp-rev-ava" aria-hidden="true">${escHtml(avatar(r.autorNombre || 'V'))}</span>
              <div>
                <div class="tw-tp-rev-who">
                  <span class="tw-tp-rev-num ${num === 1 ? 'is-first' : ''}">#${num}</span>
                  <strong>${escHtml(r.autorNombre)}</strong>
                  ${r.autorPais ? `<span class="tw-tp-rev-pais">${flag.html || ''}${escHtml(r.autorPais)}</span>` : ''}
                  ${Number(r.verificada) === 1 ? `<span class="tw-tp-rev-ver"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> ${escHtml(list.dataset.verified)}</span>` : ''}
                </div>
                ${rel ? `<span class="tw-tp-rev-time" data-witip="${escHtml(abs)}"><i class="fa-regular fa-clock" aria-hidden="true"></i> ${escHtml(rel)} · ${escHtml(abs)}</span>` : ''}
              </div>
            </div>
            <span class="tw-tp-rev-score" aria-label="${Number(r.rating || 5)}/5">${stars}</span>
          </div>
          <p class="tw-tp-rev-bubble">${escHtml(r.comentario)}</p>
          ${fotosHtml}
          ${r.respuestaGestor ? `<div class="tw-tp-rev-reply">
            <div class="tw-tp-rev-replyhead">
              <strong><i class="fa-solid fa-compass" aria-hidden="true"></i> ${escHtml(list.dataset.reply)}</strong>
              ${respRel ? `<span>${escHtml(respRel)}</span>` : ''}
            </div>
            <div>${escHtml(r.respuestaGestor)}</div>
          </div>` : ''}
        </article>`;
      }).join('')
      : `<p class="tw-tp-rev-empty">${escHtml(list.dataset.empty)}</p>`;

    if (items.some((r) => Array.isArray(r.fotos) && r.fotos.length)) {
      if (getls('wiSmart')) {
        hidratarFotosRev(imgwii);
      } else if (!revSmartEnqueued) {
        revSmartEnqueued = true;
        wiSmart?.({ fn: [async () => { hidratarFotosRev(imgwii); }] });
      }
    }
  };

  let visibleEnViewport = !('IntersectionObserver' in window);
  const intentarPintarLista = () => { if (visibleEnViewport) renderCards(); };

  const pintarResumen = (total, prom, desglose) => {
    if (!sumEl) return;
    sumEl.hidden = total <= 0;
    if (total <= 0) return;
    if (bigScoreEl) bigScoreEl.textContent = prom;
    if (bigCntEl) {
      const lbl = lang === 'es'
        ? (total === 1 ? 'opinión real' : 'opiniones reales')
        : lang === 'en'
          ? (total === 1 ? 'verified opinion' : 'verified opinions')
          : (bigCntEl.dataset.lbl || '');
      bigCntEl.textContent = `${total} ${lbl}`.trim();
    }
    const d = desglose || rawReviews.reduce((acc, r) => {
      const k = Math.max(1, Math.min(5, Math.round(Number(r.rating || 5))));
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});
    barsEl?.querySelectorAll('[data-rstar]').forEach((row) => {
      const s = Number(row.getAttribute('data-rstar'));
      const q = Number(d[s] || 0);
      const pct = total > 0 ? Math.round((q / total) * 100) : 0;
      const fill = row.querySelector('.tw-tp-rev-barfill');
      const cnt = row.querySelector('.tw-tp-rev-barcnt');
      if (fill instanceof HTMLElement) fill.style.width = `${pct}%`;
      if (cnt) cnt.textContent = String(q);
    });
  };

  const pintar = (data) => {
    rawReviews = Array.isArray(data?.reviews) ? data.reviews : [];
    const total = Number(data?.total || rawReviews.length || 0);
    const prom = Number(data?.promedio || 0).toFixed(1);
    if (statEl) {
      statEl.hidden = total <= 0;
      if (total > 0) statEl.innerHTML = `<i class="fa-solid fa-star" aria-hidden="true"></i> ${prom} (${total})`;
    }
    if (topRateTxt && total > 0) topRateTxt.textContent = `${prom} (${total})`;
    pintarResumen(total, prom, data?.desglose);
    if (toolsEl) toolsEl.hidden = total <= 1;
    syncPillsUI();
    intentarPintarLista();
  };

  const cachedRev = getls(revCacheKey);
  if (cachedRev && typeof cachedRev === 'object') {
    lastSnap = JSON.stringify(cachedRev);
    pintar(cachedRev);
  }

  const ssrBaked = Number(list.dataset.ssrTotal || 0) > 0;
  let revPedido = false;
  const revalidarReviews = () => {
    if (revPedido) return;
    revPedido = true;
    fetch(`/api/reviews?slug=${encodeURIComponent(slug)}`)
      .then((r) => r.json().catch(() => null))
      .then((json) => {
        const data = json?.ok ? json : null;
        if (!data) {
          if (!lastSnap && !ssrBaked) pintar({ reviews: [] });
          return;
        }
        const snap = JSON.stringify(data);
        if (snap === lastSnap) return;
        lastSnap = snap;
        savels(revCacheKey, data, 1 / 6);
        pintar(data);
      })
      .catch(() => { if (!lastSnap && !ssrBaked) pintar({ reviews: [] }); });
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        visibleEnViewport = true;
        io.disconnect();
        revalidarReviews();
        if (rawReviews.length || !ssrBaked) renderCards();
        else if (list.querySelector('.tw-tp-rev-foto')) getRevMods().then(({ imgwii }) => hidratarFotosRev(imgwii)).catch(() => {});
      }
    }, { rootMargin: '350px' });
    io.observe(box);
  }
  if ('requestIdleCallback' in window) {
    requestIdleCallback(revalidarReviews, { timeout: 2000 });
  } else {
    setTimeout(revalidarReviews, 900);
  }

  const aplicarFiltro = () => {
    syncPillsUI();
    renderCards();
  };

  barsEl?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-rstar]') : null;
    if (!btn) return;
    const star = Number(btn.getAttribute('data-rstar') || 0);
    filtro.estrella = filtro.estrella === star ? 0 : star;
    aplicarFiltro();
  });

  pillsEl?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('button') : null;
    if (!btn) return;
    if (btn.hasAttribute('data-rev-reset')) {
      Object.assign(filtro, { dias: 0, orden: 'recientes', estrella: 0, verificada: false, q: '' });
      if (qEl instanceof HTMLInputElement) qEl.value = '';
    } else if (btn.id === 'tpRevStarChip') {
      filtro.estrella = 0;
    } else if (btn.hasAttribute('data-rev-dias')) {
      const d = Number(btn.getAttribute('data-rev-dias') || 0);
      filtro.dias = filtro.dias === d ? 0 : d;
    } else if (btn.hasAttribute('data-rev-ver')) {
      filtro.verificada = !filtro.verificada;
    } else if (btn.hasAttribute('data-rev-sort')) {
      const s = btn.getAttribute('data-rev-sort') || 'recientes';
      filtro.orden = filtro.orden === s ? 'recientes' : s;
    }
    aplicarFiltro();
  });

  qEl?.addEventListener('input', () => {
    filtro.q = qEl instanceof HTMLInputElement ? qEl.value : '';
    aplicarFiltro();
  });

  const fotosInp = $('tpRevFotos');
  const fotosPrev = $('tpRevFPrev');
  const fotosTxt = $('tpRevFotosTxt');
  let selectedFotos = [];

  const syncFotosUI = () => {
    if (fotosTxt) fotosTxt.textContent = `${fotosTxt.dataset.lbl || 'Fotos'} (${selectedFotos.length}/3)`;
    if (fotosInp instanceof HTMLInputElement) fotosInp.disabled = selectedFotos.length >= 3;
    if (!fotosPrev) return;
    fotosPrev.hidden = !selectedFotos.length;
    fotosPrev.innerHTML = selectedFotos.map((item, i) =>
      `<div class="tw-tp-rev-fchip"><img src="${item.url}" alt="" /><button type="button" class="tw-tp-rev-fdel" data-fidx="${i}" aria-label="×">&times;</button></div>`
    ).join('');
  };

  fotosPrev?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-fidx]') : null;
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-fidx') ?? -1);
    const [removed] = selectedFotos.splice(idx, 1);
    if (removed?.url) URL.revokeObjectURL(removed.url);
    syncFotosUI();
  });

  fotosInp?.addEventListener('change', async () => {
    if (!(fotosInp instanceof HTMLInputElement)) return;
    const libres = 3 - selectedFotos.length;
    const picked = Array.from(fotosInp.files || []).filter((f) => f.type?.startsWith('image/')).slice(0, libres);
    fotosInp.value = '';
    if (!picked.length) return;
    const { convertirAWebP } = await import('@servicios/r2Storage.js');
    for (const f of picked) {
      const opt = await convertirAWebP(f, 1280, 0.82).catch(() => ({ file: f }));
      selectedFotos.push({ file: opt.file, url: URL.createObjectURL(opt.file) });
    }
    syncFotosUI();
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('tpRevSend');
    if (!(btn instanceof HTMLButtonElement) || btn.disabled) return;
    const fd = new FormData(form);
    const payload = {
      tourSlug: slug,
      website: String(fd.get('website') || ''),
      autorNombre: String(fd.get('nombre') || '').trim(),
      autorPais: String(fd.get('pais') || '').trim(),
      autorEmail: String(fd.get('email') || '').trim(),
      rating: Number(fd.get('rating') || 5),
      comentario: String(fd.get('comentario') || '').trim()
    };
    btn.disabled = true;
    setMsg(msgEl?.dataset.hint || '');
    try {
      let fetchOpts;
      if (selectedFotos.length) {
        const bodyForm = new FormData();
        bodyForm.append('payload', JSON.stringify(payload));
        selectedFotos.forEach((x) => bodyForm.append('fotos', x.file));
        fetchOpts = { method: 'POST', body: bodyForm };
      } else {
        fetchOpts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) };
      }
      const res = await fetch('/api/reviews', fetchOpts);
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || 'Error al enviar reseña');
      removels(draftKey);
      selectedFotos.forEach((x) => URL.revokeObjectURL(x.url));
      selectedFotos = [];
      syncFotosUI();
      form.reset();
      syncStars(5);
      if (json.estado === 'aprobada' && json.review) {
        const nextList = [json.review, ...rawReviews.filter((r) => Number(r.id) !== Number(json.review.id))];
        const nextTotal = Number(json.total || nextList.length);
        const nextProm = Number(json.promedio || (nextList.reduce((s, r) => s + Number(r.rating || 5), 0) / nextList.length));
        const nextData = { ok: true, total: nextTotal, promedio: nextProm, desglose: json.desglose, reviews: nextList };
        lastSnap = JSON.stringify(nextData);
        savels(revCacheKey, nextData, 1 / 6);
        visibleEnViewport = true;
        pintar(nextData);
        setMsg(list.dataset.sent || 'Publicada abajo al instante.', 'ok');
      } else {
        setMsg(lang === 'en' ? 'Received! Our team will review it shortly.' : 'Recibida. Nuestro equipo la revisará en breve.', 'ok');
      }
    } catch (err) {
      guardarBorrador();
      setMsg(err?.message || 'Error', 'err');
    } finally {
      btn.disabled = false;
    }
  });
}

export const init = initTours;
initTours();
