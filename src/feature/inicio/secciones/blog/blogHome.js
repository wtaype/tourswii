// src/feature/inicio/secciones/blog/blogHome.js
// Hidratación diferida de #blog: filtros 0 ms + caché localStorage + sync inteligente + likes (+1/-1)
import { leerMetricaLocal, refrescarMetrica, alternarLike } from '@core/servicios/metricas.js';
import { imgwii } from '@widev/imgwii.js';

const esc = (s = '') => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmtFecha = (iso = '', lang = 'es') => {
  const m = String(iso || '').replace(/\//g, '-').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso || '');
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
    .toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

function renderCardHtml(b, { lang, prefix, readTxt, minTxt }) {
  const slug = String(b.slug || '').replace(/^\/|\/$/g, '');
  const href = `${prefix}/${slug}/`;
  const fechaIso = String(b.fecha || '').replace(/\//g, '-');
  const blob = `${b.titulo || ''} ${b.descripcion || ''} ${b.categoria || ''}`.toLowerCase();
  return `<article class="sb-bh-card" data-bh-card-cat="${esc(b.categoria || '')}" data-bh-search-blob="${esc(blob)}" data-bh-id="${Number(b.id)}" data-bh-date="${esc(fechaIso)}">
    <a href="${esc(href)}" class="sb-bh-img">
      <img src="/img.svg" data-src="${esc(b.imagen || '/repowii/02_sandboard_en_accion.webp')}" alt="${esc(b.imagenAlt || b.titulo)}" width="420" height="260" loading="lazy" decoding="async" />
      ${b.categoria ? `<span class="sb-bh-tag">${esc(b.categoria)}</span>` : ''}
    </a>
    <div class="sb-bh-body">
      <div class="sb-bh-meta">
        <time datetime="${esc(fechaIso)}"><i class="fa-regular fa-calendar" aria-hidden="true"></i> ${esc(fmtFecha(fechaIso, lang))}</time>
        <span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${Number(b.lecturaMin || 1)} ${esc(minTxt)}</span>
      </div>
      <h3><a href="${esc(href)}">${esc(b.titulo)}</a></h3>
      ${b.descripcion ? `<p>${esc(b.descripcion)}</p>` : ''}
      <footer class="sb-bh-foot">
        <div class="sb-bh-stats">
          <span class="sb-bh-stat" aria-label="Views"><i class="fa-solid fa-eye" aria-hidden="true"></i><b data-bh-views="${Number(b.id)}">${Number(b.vistas || 0)}</b></span>
          <button type="button" class="sb-bh-like" data-bh-like="${Number(b.id)}" data-base-likes="${Number(b.likes || 0)}" aria-label="Like" aria-pressed="false"><i class="fa-solid fa-heart" aria-hidden="true"></i><b data-bh-likes="${Number(b.id)}">${Number(b.likes || 0)}</b></button>
        </div>
        <a href="${esc(href)}" class="sb-bh-read"><span>${esc(readTxt)}</span><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
      </footer>
    </div>
  </article>`;
}

export function initBlogHome() {
  const root = document.getElementById('blog');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const pintarCard = (id, st) => {
    if (!st) return;
    const v = root.querySelector(`[data-bh-views="${id}"]`);
    const l = root.querySelector(`[data-bh-likes="${id}"]`);
    const btn = root.querySelector(`[data-bh-like="${id}"]`);
    if (v && st.vistas !== null && st.vistas !== undefined) v.textContent = String(st.vistas);
    if (l && st.likes !== null && st.likes !== undefined) l.textContent = String(st.likes);
    if (btn) {
      btn.classList.toggle('is-liked', Boolean(st.liked));
      btn.setAttribute('aria-pressed', String(Boolean(st.liked)));
    }
  };

  const hidratarMetricas = () => {
    root.querySelectorAll('[data-bh-id]').forEach((card) => {
      const id = Math.trunc(Number(card.getAttribute('data-bh-id') || 0));
      if (!id) return;
      pintarCard(id, leerMetricaLocal('blogs', id));
      refrescarMetrica('blogs', id, (st) => pintarCard(id, st));
    });
  };
  hidratarMetricas();

  // Si en SSG aún no existía traducción (ej. DEV o blog traducido recién publicado en D1), sincroniza sin columna md
  const bhLang = root.dataset.bhLang || 'es';
  if (root.dataset.bhFallback === '1' && bhLang !== 'es') {
    fetch(`/api/public/tourswii?lang=${encodeURIComponent(bhLang)}`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const list = Array.isArray(j?.blogs) ? j.blogs.filter((b) => b?.lang === bhLang && b?.slug) : [];
        if (!list.length) return;
        const limit = Number(root.dataset.bhLimit || 0);
        const vis = limit > 0 ? list.slice(0, limit) : list;
        const grid = root.querySelector('#bhGrid');
        if (!grid) return;
        grid.classList.toggle('is-compact', vis.length < 4);
        grid.innerHTML = vis.map((b) => renderCardHtml(b, {
          lang: bhLang,
          prefix: root.dataset.bhPrefix || `/${bhLang}`,
          readTxt: root.dataset.bhRead || 'Read',
          minTxt: root.dataset.bhMin || 'min'
        })).join('');
        const cntEl = root.querySelector('[data-bh-count]');
        if (cntEl) cntEl.textContent = `${vis.length} ${vis.length === 1 ? (root.dataset.bhOne || 'guide') : (root.dataset.bhMany || 'guides')}`;
        root.dataset.bhFallback = '0';
        imgwii?.ver(grid);
        hidratarMetricas();
      })
      .catch(() => {});
  }

  let activeCat = 'all';
  const searchInp = root.querySelector('[data-bh-search]');
  const filtrar = () => {
    const q = searchInp instanceof HTMLInputElement ? searchInp.value.trim().toLowerCase() : '';
    root.querySelectorAll('[data-bh-card-cat]').forEach((c) => {
      const catOk = activeCat === 'all' || c.getAttribute('data-bh-card-cat') === activeCat;
      const qOk = !q || (c.getAttribute('data-bh-search-blob') || '').includes(q);
      if (c instanceof HTMLElement) c.hidden = !(catOk && qOk);
    });
  };
  if (searchInp) searchInp.addEventListener('input', filtrar);

  root.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const sortBtn = target.closest('[data-bh-sort]');
    if (sortBtn) {
      const order = sortBtn.getAttribute('data-bh-sort') === 'old' ? 'old' : 'new';
      root.querySelectorAll('[data-bh-sort]').forEach((b) => {
        const on = b === sortBtn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const grid = root.querySelector('#bhGrid');
      if (grid) {
        const cards = [...grid.querySelectorAll('[data-bh-id]')];
        cards.sort((a, b) => {
          const da = a.getAttribute('data-bh-date') || '';
          const db = b.getAttribute('data-bh-date') || '';
          const diff = da.localeCompare(db);
          if (diff !== 0) return order === 'old' ? diff : -diff;
          const ia = Number(a.getAttribute('data-bh-id') || 0);
          const ib = Number(b.getAttribute('data-bh-id') || 0);
          return order === 'old' ? ia - ib : ib - ia;
        });
        cards.forEach((c) => grid.appendChild(c));
      }
      return;
    }

    const filterBtn = target.closest('[data-bh-cat]');
    if (filterBtn) {
      activeCat = filterBtn.getAttribute('data-bh-cat') || 'all';
      root.querySelectorAll('[data-bh-cat]').forEach((b) => {
        const on = b === filterBtn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      filtrar();
      return;
    }

    const likeBtn = target.closest('[data-bh-like]');
    if (likeBtn) {
      const id = Math.trunc(Number(likeBtn.getAttribute('data-bh-like') || 0));
      const base = Number(likeBtn.getAttribute('data-base-likes') || 0);
      if (id) alternarLike('blogs', id, { likesActual: base, onUpdate: (st) => pintarCard(id, st) });
    }
  });
}

export const init = initBlogHome;
export default initBlogHome;
