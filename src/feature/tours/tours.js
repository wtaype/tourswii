// src/feature/tours/tours.js
// 🏜️ Controlador Cliente Detalle de Tour — Galería (@widev/galeria.js), Calculadora WA & wimoneda (0 KB dataProductos)

import { wiGaleria, abrirGaleria } from '@widev/galeria.js';
import { wiVista } from '@widev/animacion.js';
import { getls, savels, removels } from '@widev/storage.js';
import { avatar } from '@widev/nombre.js';
import { wiTiempo, formatearFechaHora, parseFechaD1 } from '@widev/fecha.js';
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
  const slug = root.dataset.slug || '';
  const lang = document.documentElement?.lang || 'es';

  const cacheTours = getls('tw_tours_cache');
  const cachedTour = Array.isArray(cacheTours) ? cacheTours.find((t) => t.docId === docId || t.slug === slug) : null;
  const cacheAj = getls('tw_tours_ajustes_cache');
  const cacheApp = getls(STORAGE_KEY);

  const pen = Number(cachedTour?.precios?.pen ?? root.dataset.pen ?? 0);
  const usd = Number(cachedTour?.precios?.usd ?? root.dataset.usd ?? 0);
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

  $('tpGalMain')?.addEventListener('click', abrirLightboxActual);
  $('tpGalMain')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirLightboxActual(); }
  });

  const fechaInp = $('tpFecha');
  const horarioSel = $('tpHorario');
  const paxValEl = $('tpPaxVal');
  const totalEl = $('tpTotal');
  const waBtn = $('tpWaBtn');
  const stickyBar = $('tpStickyBar');
  const stickyPriceEl = $('tpStickyPrice');
  const stickyMetaEl = $('tpStickyMetaTxt');
  const stickyWaBtn = $('tpStickyWaBtn');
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
  initReviewsD1(slug);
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
  const toolsEl = $('tpRevTools');
  const sortEl = $('tpRevSort');
  const fechaFiltroEl = $('tpRevFechaFiltro');
  const paisInp = $('tpRevPais');
  let rawReviews = [];
  let revMods = null;

  const getRevMods = () => (revMods ||= Promise.all([
    import('@widev/flags.js'),
    import('./lib/listaPais.js'),
    import('@widev/imgwii.js')
  ]).then(([f, p, img]) => ({ wiflags: f.wiflags, ...p, imgwii: img.imgwii })));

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

  const renderCards = async () => {
    if (!rawReviews.length) {
      list.innerHTML = `<p class="tw-tp-rev-empty">${escHtml(list.dataset.empty)}</p>`;
      return;
    }
    const { wiflags, filtrarOrdenarReviews, PAISES_90, CIUDADES_ISO, imgwii } = await getRevMods();
    const orden = sortEl instanceof HTMLSelectElement ? sortEl.value : 'recientes';
    const dias = fechaFiltroEl instanceof HTMLSelectElement ? Number(fechaFiltroEl.value || 0) : 0;
    const items = filtrarOrdenarReviews(rawReviews, { dias, orden });
    list.innerHTML = items.length
      ? items.map((r) => {
        const stars = '<i class="fa-solid fa-star" aria-hidden="true"></i>'.repeat(Math.max(1, Math.min(5, Number(r.rating || 5))));
        const ms = parseFechaD1(r.creado);
        const rel = ms ? wiTiempo(ms, lang) : '';
        const abs = ms ? formatearFechaHora(ms, lang) : '';
        const flag = r.autor_pais ? wiflags(r.autor_pais, { lang, ciudades: CIUDADES_ISO, paises: PAISES_90 }) : { html: '' };
        const respMs = parseFechaD1(r.respondido);
        const respRel = respMs ? wiTiempo(respMs, lang) : '';
        return `<article class="tw-tp-rev-card">
          <div class="tw-tp-rev-card-top">
            <div class="tw-tp-rev-author">
              <span class="tw-tp-rev-ava" aria-hidden="true">${escHtml(avatar(r.autor_nombre || 'V'))}</span>
              <div>
                <div class="tw-tp-rev-who">
                  <strong>${escHtml(r.autor_nombre)}</strong>
                  ${r.autor_pais ? `<span class="tw-tp-rev-pais">${flag.html || ''}${escHtml(r.autor_pais)}</span>` : ''}
                  ${Number(r.verificada) === 1 ? `<span class="tw-tp-rev-ver"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> ${escHtml(list.dataset.verified)}</span>` : ''}
                </div>
                ${rel ? `<span class="tw-tp-rev-time" data-witip="${escHtml(abs)}"><i class="fa-regular fa-clock" aria-hidden="true"></i> ${escHtml(rel)} · ${escHtml(abs)}</span>` : ''}
              </div>
            </div>
            <span class="tw-tp-rev-score" aria-label="${Number(r.rating || 5)}/5">${stars}</span>
          </div>
          <p class="tw-tp-rev-bubble">${escHtml(r.comentario)}</p>
          ${r.respuesta_gestor ? `<div class="tw-tp-rev-reply">
            <div class="tw-tp-rev-replyhead">
              <strong><i class="fa-solid fa-compass" aria-hidden="true"></i> ${escHtml(list.dataset.reply)}</strong>
              ${respRel ? `<span>${escHtml(respRel)}</span>` : ''}
            </div>
            <div>${escHtml(r.respuesta_gestor)}</div>
          </div>` : ''}
        </article>`;
      }).join('')
      : `<p class="tw-tp-rev-empty">${escHtml(list.dataset.empty)}</p>`;
    imgwii?.ver(list);
  };

  let visibleEnViewport = !('IntersectionObserver' in window);
  const intentarPintarLista = () => { if (visibleEnViewport) renderCards(); };

  const pintar = (data) => {
    rawReviews = Array.isArray(data?.reviews) ? data.reviews : [];
    const total = Number(data?.total || rawReviews.length || 0);
    const prom = Number(data?.promedio || 0).toFixed(1);
    if (statEl) {
      statEl.hidden = total <= 0;
      if (total > 0) statEl.innerHTML = `<i class="fa-solid fa-star" aria-hidden="true"></i> ${prom} (${total})`;
    }
    if (topRateTxt && total > 0) topRateTxt.textContent = `${prom} (${total})`;
    if (toolsEl) toolsEl.hidden = total <= 1;
    intentarPintarLista();
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        visibleEnViewport = true;
        io.disconnect();
        renderCards();
      }
    }, { rootMargin: '250px' });
    io.observe(box);
  }

  sortEl?.addEventListener('change', renderCards);
  fechaFiltroEl?.addEventListener('change', renderCards);

  fetch(`/api/reviews?slug=${encodeURIComponent(slug)}`)
    .then((r) => r.json().catch(() => null))
    .then((json) => pintar(json?.ok ? json : { reviews: [] }))
    .catch(() => pintar({ reviews: [] }));

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('tpRevSend');
    if (!(btn instanceof HTMLButtonElement) || btn.disabled) return;
    const fd = new FormData(form);
    const payload = {
      slug,
      website: String(fd.get('website') || ''),
      nombre: String(fd.get('nombre') || '').trim(),
      pais: String(fd.get('pais') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      rating: Number(fd.get('rating') || 5),
      comentario: String(fd.get('comentario') || '').trim()
    };
    btn.disabled = true;
    setMsg(msgEl?.dataset.hint || '');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || 'Error al enviar reseña');
      removels(draftKey);
      form.reset();
      syncStars(5);
      setMsg(list.dataset.sent || 'Enviado', 'ok');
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
