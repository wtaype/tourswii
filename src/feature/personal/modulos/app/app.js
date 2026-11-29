// src/feature/personal/modulos/app/app.js
// 🏜️ Controlador /personal/app — White-Label 1->2->"", Redes Bio (EN), Idiomas Selectivos & Fase 1 (0ms)

import { wiSpin } from '@widev/spin.js';
import { Notificacion } from '@widev/mensajes.js';
import { wiConfirmar } from '@widev/confirmar.js';
import {
  obtenerSnapshotApp,
  obtenerIdiomasGuardadosLocal,
  sincronizarAppFirestore,
  guardarAppCentral,
  normalizarApp,
  normalizarLinkRed,
  CATALOGO_REDES,
  getAppLang,
  calcularTrayectoria
} from './dataApp.js';
import { traducirPaqueteApp } from '@core/servicios/traductor.js';
import { obtenerSecretoServicio } from '@feature/personal/modulos/perfil/boveda.js';

const $ = (id) => document.getElementById(id);
const val = (id) => ($(id)?.value ?? '').trim();
const setVal = (id, v) => {
  const el = $(id);
  if (el) el.value = v ?? '';
};
const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function inicializarApp() {
  const panel = $('panel-app');
  if (!panel || panel.dataset.appReady === '1') return;
  panel.dataset.appReady = '1';

  window.__twAppCtrl?.abort();
  const ctrl = new AbortController();
  window.__twAppCtrl = ctrl;

  let memoria = obtenerSnapshotApp();
  let idiomasTocados = new Set(obtenerIdiomasGuardadosLocal());
  let idiomaActivo = 'es';
  let dirty = false;
  let credsR2 = null;

  const setDirty = (estado) => {
    dirty = estado;
    const badge = $('apSyncBadge');
    if (!badge) return;
    badge.classList.toggle('is-dirty', estado);
    badge.classList.toggle('is-ok', !estado);
    const span = badge.querySelector('span:last-child');
    if (span) span.textContent = estado ? 'Cambios sin guardar' : 'Sincronizado';
  };

  function actualizarCounter(id, len, warnAt, maxAt) {
    const el = $(id);
    if (!el) return;
    el.textContent = `${len} / ${maxAt}`;
    el.classList.toggle('is-warn', len > warnAt && len <= maxAt);
    el.classList.toggle('is-over', len > maxAt);
  }

  function renderBioPreview() {
    const bioImg = val('ap_bio_img') || val('ap_marca_logo');
    const bioUser = val('ap_bio_usuario');
    const bioTxt = val('ap_bio_texto');
    const metricas = [val('ap_bio_m1'), val('ap_bio_m2'), val('ap_bio_m3')].filter(Boolean);

    if ($('apBioPrevImg')) $('apBioPrevImg').src = bioImg || '';
    if ($('apBioPrevUser')) $('apBioPrevUser').textContent = bioUser;
    if ($('apBioPrevTxt')) $('apBioPrevTxt').textContent = bioTxt;
    if ($('apBioPrevMetrics')) {
      $('apBioPrevMetrics').innerHTML = metricas.map((m) => `<span>${esc(m)}</span>`).join('');
    }
    const linksEl = $('apBioPrevLinks');
    if (linksEl) {
      const activas = (memoria.redes || []).filter((r) => r.visible !== false && r.url);
      linksEl.innerHTML = activas
        .slice(0, 4)
        .map((r) => {
          const meta = CATALOGO_REDES.find((c) => c.id === r.id) || { icono: 'fa-solid fa-link' };
          return `<div class="ap-bio-btn" data-bio-id="${esc(r.id)}"><span class="ap-bio-btn-left"><i class="${esc(meta.icono)}" aria-hidden="true"></i><span>${esc(r.nombre || r.id)}</span></span><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></div>`;
        })
        .join('');
    }
  }

  function actualizarPreviews() {
    const heroImg = val('ap_hero_imagen') || memoria.portada.imagen;
    const logoUrl = val('ap_marca_logo');
    const logoFullUrl = val('ap_marca_logo_full');
    const favUrl = val('ap_marca_favicon') || '/favicon.ico';
    const nombre = val('ap_nombre') || memoria.marca.nombreComercial;
    const linkweb = val('ap_linkweb') || memoria.marca.linkweb;
    const fechaLanz = val('ap_fecha_lanzamiento');
    const usd = Number(val('ap_tarifa_usd') || 0);
    const pen = Number(val('ap_tarifa_pen') || 0);
    const rating = val('ap_rating') || 0;
    const reservasQ = val('ap_reservas_q') || 0;

    if ($('apHeadNombre')) $('apHeadNombre').textContent = nombre;
    if ($('apPrevHero')) $('apPrevHero').src = heroImg;
    if ($('apLinkHero')) $('apLinkHero').href = heroImg || '#';
    if ($('apPrevLogoImg')) $('apPrevLogoImg').src = logoUrl;
    if ($('apLinkLogo')) $('apLinkLogo').href = logoUrl || '#';
    if ($('apPrevLogoFullImg')) $('apPrevLogoFullImg').src = logoFullUrl;
    if ($('apLinkLogoFull')) $('apLinkLogoFull').href = logoFullUrl || '#';
    if ($('apPrevIcono')) $('apPrevIcono').className = val('ap_marca_icono') || 'fa-solid fa-circle';
    if ($('apPrevFavicon')) $('apPrevFavicon').src = favUrl;
    if ($('apLinkFavicon')) $('apLinkFavicon').href = favUrl;
    if ($('apLinkMaps')) $('apLinkMaps').href = val('ap_maps_url') || '#';

    const trayEl = $('apTrayectoriaLive')?.querySelector('span');
    if (trayEl) {
      const calc = calcularTrayectoria(fechaLanz);
      trayEl.textContent = calc ? `${calc} de experiencia` : 'Sin fecha';
    }

    const resumen = $('apTarifaResumen');
    if (resumen) {
      resumen.innerHTML = `<i class="fa-solid fa-star" aria-hidden="true"></i><span>Vista en portada: <strong>$ ${usd.toFixed(2)} · S/ ${pen.toFixed(2)}</strong> · <strong>${esc(rating)}★ (${esc(reservasQ)} reseñas)</strong></span>`;
    }

    // SERP Google Preview
    const seoTitulo = val('ap_seo_titulo');
    const seoDesc = val('ap_seo_desc');
    actualizarCounter('apCountSeoTitle', seoTitulo.length, 60, 65);
    actualizarCounter('apCountSeoDesc', seoDesc.length, 150, 160);

    if ($('apSerpFav')) $('apSerpFav').src = favUrl;
    if ($('apSerpBrand')) $('apSerpBrand').textContent = nombre;
    if ($('apSerpUrl')) {
      const base = linkweb.replace(/\/$/, '');
      $('apSerpUrl').textContent = idiomaActivo === 'es' ? base : `${base}/${idiomaActivo}`;
    }
    if ($('apSerpTitle')) $('apSerpTitle').textContent = seoTitulo;
    if ($('apSerpDesc')) $('apSerpDesc').textContent = seoDesc;
    if ($('apSerpThumb')) $('apSerpThumb').src = heroImg;
    const serpStatus = $('apSerpStatus');
    if (serpStatus) serpStatus.textContent = seoTitulo && seoDesc ? 'SEO ACTIVO' : 'INCOMPLETO';

    // Mini Preview Portada
    if ($('apMiniImg')) $('apMiniImg').src = heroImg;
    if ($('apMiniFloatTl')) $('apMiniFloatTl').textContent = val('ap_hero_float_tl');
    if ($('apMiniFloatTr')) $('apMiniFloatTr').textContent = val('ap_hero_float_tr');
    if ($('apMiniRating')) $('apMiniRating').innerHTML = `<i class="fa-solid fa-star" aria-hidden="true"></i> ${esc(rating)} (${esc(reservasQ)})`;
    if ($('apMiniShowTitle')) $('apMiniShowTitle').textContent = val('ap_hero_show_title');
    if ($('apMiniShowSub')) $('apMiniShowSub').textContent = val('ap_hero_show_sub');
    if ($('apMiniPrice')) $('apMiniPrice').textContent = `$${usd}`;
    if ($('apMiniBadge')) $('apMiniBadge').textContent = val('ap_hero_badge');
    if ($('apMiniH1Start')) $('apMiniH1Start').textContent = val('ap_hero_h1start');
    if ($('apMiniH1Hl')) $('apMiniH1Hl').textContent = val('ap_hero_h1hl');
    if ($('apMiniLead')) $('apMiniLead').textContent = val('ap_hero_lead1');

    const perksEl = $('apMiniPerks');
    if (perksEl) {
      perksEl.innerHTML = ['ap_perk_fogata', 'ap_perk_coctel', 'ap_perk_fotos', 'ap_perk_grupo']
        .map((id) => `<span>${esc(val(id))}</span>`)
        .join('');
    }
    if ($('apMiniDiariaTag')) $('apMiniDiariaTag').textContent = val('ap_diaria_tag');
    if ($('apMiniDiariaTit')) $('apMiniDiariaTit').textContent = val('ap_diaria_titulo');
    if ($('apMiniVipTag')) $('apMiniVipTag').textContent = val('ap_vip_tag');
    if ($('apMiniVipTit')) $('apMiniVipTit').textContent = val('ap_vip_titulo');

    renderBioPreview();
  }

  function llenarNivel1() {
    const m = memoria.marca;
    const t = memoria.tarifas;
    const p = memoria.portada;
    const c = memoria.contacto;
    const aj = memoria.ajustes;
    const b = memoria.redesBio;

    setVal('ap_nombre', m.nombreComercial);
    setVal('ap_subtitulo', m.sede);
    setVal('ap_marca_nombre', m.nombreHeader);
    setVal('ap_marca_subtitulo', m.etiquetaHeader);
    setVal('ap_linkweb', m.linkweb);
    setVal('ap_fecha_lanzamiento', m.fechaLanzamiento);
    setVal('ap_marca_icono', m.icono);
    setVal('ap_marca_logo', m.logo);
    setVal('ap_marca_logo_full', m.logoFull);
    setVal('ap_marca_favicon', m.favicon);

    setVal('ap_hero_imagen', p.imagen);

    setVal('ap_moneda_principal', t.monedaPrincipal || 'usd');
    setVal('ap_tarifa_usd', t.usd);
    setVal('ap_tarifa_pen', t.pen);
    setVal('ap_rating', t.rating);
    setVal('ap_reservas_q', t.reservasQ);

    setVal('ap_wa', c.whatsapp);
    setVal('ap_correo', c.correo);
    setVal('ap_direccion', c.direccion);
    setVal('ap_maps_url', c.mapsUrl);
    setVal('ap_maps_embed', c.mapsEmbed);

    setVal('ap_bio_img', b.img);
    setVal('ap_bio_usuario', b.usuario);
    setVal('ap_bio_texto', b.bio);
    setVal('ap_bio_m1', b.metricas?.[0] || '');
    setVal('ap_bio_m2', b.metricas?.[1] || '');
    setVal('ap_bio_m3', b.metricas?.[2] || '');

    const chkIco = $('ap_aj_icono_header');
    if (chkIco) chkIco.checked = Boolean(aj?.usarIconoHeader);
  }

  function leerNivel1AMemoria() {
    memoria.marca = {
      nombreComercial: val('ap_nombre'),
      sede: val('ap_subtitulo'),
      nombreHeader: val('ap_marca_nombre'),
      etiquetaHeader: val('ap_marca_subtitulo'),
      linkweb: val('ap_linkweb'),
      fechaLanzamiento: val('ap_fecha_lanzamiento'),
      icono: val('ap_marca_icono'),
      logo: val('ap_marca_logo'),
      logoFull: val('ap_marca_logo_full'),
      favicon: val('ap_marca_favicon') || '/favicon.ico'
    };
    memoria.portada = {
      imagen: val('ap_hero_imagen')
    };
    memoria.tarifas = {
      monedaPrincipal: val('ap_moneda_principal') || 'usd',
      usd: Number(val('ap_tarifa_usd') || 0),
      pen: Number(val('ap_tarifa_pen') || 0),
      rating: Number(val('ap_rating') || 0),
      reservasQ: Number(val('ap_reservas_q') || 0)
    };
    memoria.contacto = {
      whatsapp: val('ap_wa').replace(/\D/g, ''),
      correo: val('ap_correo'),
      direccion: val('ap_direccion'),
      mapsUrl: val('ap_maps_url'),
      mapsEmbed: val('ap_maps_embed')
    };
    memoria.ajustes = {
      usarIconoHeader: Boolean($('ap_aj_icono_header')?.checked)
    };
    memoria.redesBio = {
      img: val('ap_bio_img'),
      usuario: val('ap_bio_usuario'),
      bio: val('ap_bio_texto'),
      metricas: [val('ap_bio_m1'), val('ap_bio_m2'), val('ap_bio_m3')]
    };
  }

  function llenarIdiomaEnDOM(lang) {
    const t = getAppLang(memoria, lang);
    setVal('ap_seo_titulo', t.seo?.titulo);
    setVal('ap_seo_desc', t.seo?.descripcion);
    setVal('ap_seo_keywords', t.seo?.keywords);
    setVal('ap_lang_slogan', t.marca?.slogan);
    setVal('ap_lang_horario', t.contacto?.horario);
    setVal('ap_lang_wamsg', t.contacto?.waMsg);

    setVal('ap_hero_badge', t.hero?.badge);
    setVal('ap_hero_h1start', t.hero?.h1Start);
    setVal('ap_hero_h1hl', t.hero?.h1Highlight);
    setVal('ap_hero_lead1', t.hero?.lead1);
    setVal('ap_hero_lead2', t.hero?.lead2);
    setVal('ap_hero_show_title', t.hero?.showcaseTitle);
    setVal('ap_hero_show_sub', t.hero?.showcaseSub);
    setVal('ap_hero_float_tl', t.hero?.floatTopLeft);
    setVal('ap_hero_float_tr', t.hero?.floatTopRight);

    setVal('ap_perk_fogata', t.hero?.perks?.fogata);
    setVal('ap_perk_coctel', t.hero?.perks?.coctel);
    setVal('ap_perk_fotos', t.hero?.perks?.fotos);
    setVal('ap_perk_grupo', t.hero?.perks?.grupo);

    setVal('ap_diaria_tag', t.hero?.tarjetas?.diaria?.tag);
    setVal('ap_diaria_titulo', t.hero?.tarjetas?.diaria?.titulo);
    setVal('ap_diaria_sub', t.hero?.tarjetas?.diaria?.sub);
    setVal('ap_diaria_btn', t.hero?.tarjetas?.diaria?.btn);
    setVal('ap_diaria_wa', t.hero?.tarjetas?.diaria?.waMsg);

    setVal('ap_vip_tag', t.hero?.tarjetas?.vip?.tag);
    setVal('ap_vip_titulo', t.hero?.tarjetas?.vip?.titulo);
    setVal('ap_vip_sub', t.hero?.tarjetas?.vip?.sub);
    setVal('ap_vip_btn', t.hero?.tarjetas?.vip?.btn);
    setVal('ap_vip_wa', t.hero?.tarjetas?.vip?.waMsg);

    if ($('apActiveLangBadge')) $('apActiveLangBadge').textContent = lang.toUpperCase();
    panel.querySelectorAll('[data-ap-lang-lbl]').forEach((el) => {
      el.textContent = lang.toUpperCase();
    });
    pintarPillsIdioma();
    actualizarPreviews();
  }

  function leerIdiomaAMemoria(lang = idiomaActivo) {
    memoria.idiomas[lang] = {
      seo: {
        titulo: val('ap_seo_titulo'),
        descripcion: val('ap_seo_desc'),
        keywords: val('ap_seo_keywords')
      },
      marca: { slogan: val('ap_lang_slogan') },
      contacto: { horario: val('ap_lang_horario'), waMsg: val('ap_lang_wamsg') },
      hero: {
        badge: val('ap_hero_badge'),
        h1Start: val('ap_hero_h1start'),
        h1Highlight: val('ap_hero_h1hl'),
        lead1: val('ap_hero_lead1'),
        lead2: val('ap_hero_lead2'),
        showcaseTitle: val('ap_hero_show_title'),
        showcaseSub: val('ap_hero_show_sub'),
        floatTopLeft: val('ap_hero_float_tl'),
        floatTopRight: val('ap_hero_float_tr'),
        perks: {
          fogata: val('ap_perk_fogata'),
          coctel: val('ap_perk_coctel'),
          fotos: val('ap_perk_fotos'),
          grupo: val('ap_perk_grupo')
        },
        tarjetas: {
          diaria: {
            tag: val('ap_diaria_tag'),
            titulo: val('ap_diaria_titulo'),
            sub: val('ap_diaria_sub'),
            btn: val('ap_diaria_btn'),
            waMsg: val('ap_diaria_wa')
          },
          vip: {
            tag: val('ap_vip_tag'),
            titulo: val('ap_vip_titulo'),
            sub: val('ap_vip_sub'),
            btn: val('ap_vip_btn'),
            waMsg: val('ap_vip_wa')
          }
        }
      }
    };
  }

  function pintarPillsIdioma() {
    panel.querySelectorAll('[data-ap-lang]').forEach((btn) => {
      const code = btn.getAttribute('data-ap-lang');
      const activo = code === idiomaActivo;
      const enBd = code ? idiomasTocados.has(code) : false;
      btn.classList.toggle('is-active', activo);
      btn.classList.toggle('is-translated', enBd);
      btn.setAttribute('aria-selected', String(activo));
    });
  }

  // ── Redes Oficiales Sortables ──
  let dragIdx = -1;

  function renderRedes() {
    const listaEl = $('apRedesLista');
    const catEl = $('apRedesCatalogo');
    const countEl = $('apRedesCount');
    if (!listaEl || !catEl) return;

    const redes = Array.isArray(memoria.redes) ? memoria.redes : [];
    const activosSet = new Set(redes.map((r) => r.id));
    if (countEl) countEl.textContent = `${redes.filter((r) => r.visible !== false && r.url).length} activos`;

    listaEl.innerHTML = redes.length
      ? redes
          .map((item, idx) => {
            const meta = CATALOGO_REDES.find((c) => c.id === item.id) || {
              id: item.id,
              nombre: item.nombre || item.id,
              icono: 'fa-solid fa-link',
              placeholder: 'https://...'
            };
            const urlOk = item.url || '';
            return `
              <div class="ap-red-item" draggable="true" data-red-idx="${idx}">
                <div class="ap-red-top">
                  <div class="ap-red-name">
                    <span class="ap-red-grip" title="Arrastrar"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>
                    <i class="${esc(meta.icono)}" data-red-id="${esc(meta.id)}" aria-hidden="true"></i>
                    <span>${esc(meta.nombre)}</span>
                    <span class="ap-red-vis">${item.visible !== false ? 'VISIBLE' : 'OCULTO'}</span>
                  </div>
                  <div class="ap-red-tools">
                    <button type="button" class="ap-tool-btn" data-red-act="up" data-idx="${idx}" title="Subir" ${idx === 0 ? 'disabled' : ''}>
                      <i class="fa-solid fa-chevron-up" aria-hidden="true"></i>
                    </button>
                    <button type="button" class="ap-tool-btn" data-red-act="down" data-idx="${idx}" title="Bajar" ${idx === redes.length - 1 ? 'disabled' : ''}>
                      <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
                    </button>
                    <a href="${esc(urlOk || '#')}" target="_blank" rel="noopener noreferrer" class="ap-tool-btn" title="Probar enlace">
                      <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                    </a>
                    <button type="button" class="ap-tool-btn is-del" data-red-act="del" data-idx="${idx}" title="Quitar">
                      <i class="fa-solid fa-trash" aria-hidden="true"></i>
                    </button>
                  </div>
                </div>
                <input type="text" class="ap-inp" data-red-url="${idx}" value="${esc(urlOk)}" placeholder="${esc(meta.placeholder)}" />
              </div>`;
          })
          .join('')
      : `<p class="ap-sub">No hay canales agregados. Añade uno desde el catálogo derecho.</p>`;

    catEl.innerHTML = CATALOGO_REDES.map((c) => {
      const ya = activosSet.has(c.id);
      return `
        <button type="button" class="ap-cat-btn ${ya ? 'is-added' : ''}" data-add-red="${c.id}" ${ya ? 'disabled' : ''}>
          <span class="ap-cat-left">
            <i class="${esc(c.icono)}" data-red-id="${esc(c.id)}" aria-hidden="true"></i>
            <span>${esc(c.nombre)}</span>
          </span>
          <span class="ap-cat-tag">${ya ? 'Activo' : '+ Añadir'}</span>
        </button>`;
    }).join('');
    renderBioPreview();
  }

  const redesLista = $('apRedesLista');
  redesLista?.addEventListener('dragstart', (e) => {
    const item = e.target instanceof Element ? e.target.closest('[data-red-idx]') : null;
    if (!item) return;
    dragIdx = Number(item.getAttribute('data-red-idx'));
    item.classList.add('is-dragging');
  });
  redesLista?.addEventListener('dragend', (e) => {
    const item = e.target instanceof Element ? e.target.closest('[data-red-idx]') : null;
    item?.classList.remove('is-dragging');
    dragIdx = -1;
  });
  redesLista?.addEventListener('dragover', (e) => e.preventDefault());
  redesLista?.addEventListener('drop', (e) => {
    e.preventDefault();
    const destino = e.target instanceof Element ? e.target.closest('[data-red-idx]') : null;
    if (!destino || dragIdx < 0) return;
    const toIdx = Number(destino.getAttribute('data-red-idx'));
    if (toIdx === dragIdx || toIdx < 0) return;
    const arr = [...(memoria.redes || [])];
    const [mov] = arr.splice(dragIdx, 1);
    arr.splice(toIdx, 0, mov);
    memoria.redes = arr;
    setDirty(true);
    renderRedes();
  });

  // ── Eventos Reactivos Unificados ──
  const ES_CAMPO_IDIOMA = (id) =>
    id.startsWith('ap_seo_') ||
    id.startsWith('ap_lang_') ||
    (id.startsWith('ap_hero_') && id !== 'ap_hero_imagen') ||
    id.startsWith('ap_perk_') ||
    id.startsWith('ap_diaria_') ||
    id.startsWith('ap_vip_');

  panel.addEventListener('input', (e) => {
    const tgt = e.target;
    if (!(tgt instanceof HTMLInputElement || tgt instanceof HTMLTextAreaElement || tgt instanceof HTMLSelectElement)) return;

    const redUrlIdx = tgt.getAttribute('data-red-url');
    if (redUrlIdx !== null) {
      const idx = Number(redUrlIdx);
      if (memoria.redes[idx]) memoria.redes[idx].url = tgt.value;
      setDirty(true);
      renderBioPreview();
      return;
    }

    leerNivel1AMemoria();
    if (ES_CAMPO_IDIOMA(tgt.id)) {
      idiomasTocados.add(idiomaActivo);
      leerIdiomaAMemoria(idiomaActivo);
    }
    setDirty(true);
    pintarPillsIdioma();
    actualizarPreviews();
  });

  panel.addEventListener(
    'blur',
    (e) => {
      const tgt = e.target;
      if (!(tgt instanceof HTMLInputElement)) return;
      const redUrlIdx = tgt.getAttribute('data-red-url');
      if (redUrlIdx === null) return;
      const idx = Number(redUrlIdx);
      const item = memoria.redes[idx];
      if (!item) return;
      const clean = normalizarLinkRed(item.id, tgt.value);
      if (clean !== tgt.value) {
        tgt.value = clean;
        item.url = clean;
        setDirty(true);
      }
      renderRedes();
    },
    true
  );

  panel.addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;

    const tab = el.closest('[data-ap-tab]');
    if (tab) {
      const id = tab.getAttribute('data-ap-tab');
      panel.querySelectorAll('[data-ap-tab]').forEach((b) => {
        const on = b.getAttribute('data-ap-tab') === id;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      panel.querySelectorAll('[data-ap-pane]').forEach((p) => {
        p.classList.toggle('is-active', p.getAttribute('data-ap-pane') === id);
      });
      return;
    }

    const langBtn = el.closest('[data-ap-lang]');
    if (langBtn) {
      const next = langBtn.getAttribute('data-ap-lang');
      if (!next || next === idiomaActivo) return;
      leerIdiomaAMemoria(idiomaActivo);
      idiomaActivo = next;
      llenarIdiomaEnDOM(next);
      return;
    }

    const redBtn = el.closest('[data-red-act]');
    if (redBtn) {
      const act = redBtn.getAttribute('data-red-act');
      const idx = Number(redBtn.getAttribute('data-idx'));
      const arr = [...(memoria.redes || [])];
      if (act === 'up' && idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      else if (act === 'down' && idx < arr.length - 1) [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      else if (act === 'del') arr.splice(idx, 1);
      memoria.redes = arr;
      setDirty(true);
      renderRedes();
      return;
    }

    const addRed = el.closest('[data-add-red]');
    if (addRed) {
      const id = addRed.getAttribute('data-add-red');
      const cat = CATALOGO_REDES.find((c) => c.id === id);
      if (!cat) return;
      const arr = [...(memoria.redes || [])];
      if (arr.some((r) => r.id === id)) return;
      arr.push({ id: cat.id, nombre: cat.nombre, icono: cat.icono, url: '', visible: true });
      memoria.redes = arr;
      setDirty(true);
      renderRedes();
    }
  });

  // ── Traducción Batch Gemini IA ──
  $('btnTraducirGemini')?.addEventListener('click', async () => {
    const btn = $('btnTraducirGemini');
    leerIdiomaAMemoria(idiomaActivo);
    const origenEs = getAppLang(memoria, 'es');
    if (!origenEs?.hero?.h1Start || !origenEs?.seo?.titulo) {
      Notificacion('Completa primero el título SEO y H1 en Español (ES).', 'warning');
      return;
    }

    const ok = await wiConfirmar(
      'Se enviará tu contenido en Español (ES) a Gemini para traducir los 9 idiomas restantes en una sola petición.',
      { titulo: 'Traducir con IA', tipo: 'info', siTexto: 'Traducir ahora', noTexto: 'Cancelar' }
    );
    if (!ok) return;

    wiSpin(btn, true, 'Traduciendo...');
    try {
      const trads = await traducirPaqueteApp(origenEs);
      let count = 0;
      for (const [code, pkg] of Object.entries(trads || {})) {
        if (!pkg || code === 'es') continue;
        memoria.idiomas[code] = pkg;
        idiomasTocados.add(code);
        count++;
      }
      llenarIdiomaEnDOM(idiomaActivo);
      setDirty(true);
      Notificacion(`¡${count} idiomas traducidos! Revisa y pulsa Guardar Cambios.`, 'success');
    } catch (err) {
      console.error('[App Gemini]', err);
      Notificacion(err?.message || 'Error al traducir con Gemini. Revisa tu clave en Mi Perfil → Bóveda.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  // ── R2 Upload Condicional ──
  (async () => {
    try {
      const sec = await obtenerSecretoServicio('r2');
      if (sec) {
        const parsed = JSON.parse(sec);
        if (parsed?.accountId && parsed?.accessKeyId && parsed?.secretAccessKey && parsed?.bucket) {
          credsR2 = parsed;
        }
      }
      const { tieneR2Env } = await import('@core/servicios/r2Storage.js');
      if (!credsR2 && !tieneR2Env()) return;

      const btnR2 = $('btnSubirHeroR2');
      const fileInp = $('apFileHero');
      if (!btnR2 || !fileInp) return;
      btnR2.hidden = false;

      btnR2.addEventListener('click', () => fileInp.click());
      fileInp.addEventListener('change', async () => {
        const file = fileInp.files?.[0];
        if (!file) return;
        wiSpin(btnR2, true, 'Subiendo WebP...');
        try {
          const { subirImagenR2 } = await import('@core/servicios/r2Storage.js');
          const res = await subirImagenR2(file, 'portada', { credenciales: credsR2 });
          setVal('ap_hero_imagen', res.url);
          leerNivel1AMemoria();
          setDirty(true);
          actualizarPreviews();
          Notificacion(`Imagen WebP subida (${res.pesoKb} KB).`, 'success');
        } catch (err) {
          console.error('[R2 Hero]', err);
          Notificacion(err?.message || 'Error al subir imagen a Cloudflare R2.', 'error');
        } finally {
          fileInp.value = '';
          wiSpin(btnR2, false);
        }
      });
    } catch {}
  })();

  // ── Guardado Central (Fase 1 0ms + Firestore limpio + Smart Dock Fase 2) ──
  async function guardar() {
    const btn = $('btnGuardarApp');
    if (!btn || btn.disabled) return;

    leerNivel1AMemoria();
    if (idiomasTocados.has(idiomaActivo)) leerIdiomaAMemoria(idiomaActivo);

    wiSpin(btn, true, 'Guardando...');
    try {
      const res = await guardarAppCentral(memoria, { idiomasGuardar: Array.from(idiomasTocados) });
      if (res?.ok) {
        memoria = normalizarApp(res.datos || memoria);
        setDirty(false);
      }
    } finally {
      wiSpin(btn, false);
    }
  }

  $('btnGuardarApp')?.addEventListener('click', guardar);
  window.addEventListener(
    'wi:guardar-modulo',
    (e) => {
      if (e.detail === 'app') guardar();
    },
    { signal: ctrl.signal }
  );

  // ── Pintado Inicial & Hidratación Viva Firestore ──
  llenarNivel1();
  renderRedes();
  llenarIdiomaEnDOM('es');
  setDirty(false);

  sincronizarAppFirestore(true)
    .then((fresco) => {
      if (dirty || !fresco) return;
      memoria = fresco;
      idiomasTocados = new Set(obtenerIdiomasGuardadosLocal());
      llenarNivel1();
      renderRedes();
      llenarIdiomaEnDOM(idiomaActivo);
      setDirty(false);
    })
    .catch(() => {});
}
