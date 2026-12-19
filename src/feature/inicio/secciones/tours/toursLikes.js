// src/feature/inicio/secciones/tours/toursLikes.js
// Likes estilo TikTok en tarjetas de tours (reutiliza metricas.js + /api/metrica · 0 ms optimista)
import { leerMetricaLocal, refrescarMetrica, alternarLike } from '@core/servicios/metricas.js';

export function initToursLikes() {
  const grid = document.getElementById('twToursGrid');
  if (!grid || grid.dataset.likesReady === '1') return;
  grid.dataset.likesReady = '1';

  const pintar = (id, st) => {
    if (!st) return;
    const btn = grid.querySelector(`[data-tc-like="${id}"]`);
    const cnt = grid.querySelector(`[data-tc-likes="${id}"]`);
    if (cnt && st.likes !== null && st.likes !== undefined) cnt.textContent = String(st.likes);
    if (btn) {
      btn.classList.toggle('is-liked', Boolean(st.liked));
      btn.setAttribute('aria-pressed', String(Boolean(st.liked)));
    }
  };

  grid.querySelectorAll('[data-tc-like]').forEach((btn) => {
    const id = Math.trunc(Number(btn.getAttribute('data-tc-like') || 0));
    if (!id) return;
    pintar(id, leerMetricaLocal('tours', id));
    refrescarMetrica('tours', id, (st) => pintar(id, st));
  });

  grid.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-tc-like]') : null;
    if (!btn) return;
    const id = Math.trunc(Number(btn.getAttribute('data-tc-like') || 0));
    const base = Number(btn.getAttribute('data-base-likes') || 0);
    if (!id) return;
    btn.classList.remove('is-pop');
    void btn.offsetWidth;
    btn.classList.add('is-pop');
    alternarLike('tours', id, { likesActual: base, onUpdate: (st) => pintar(id, st) });
  });
}

export const init = initToursLikes;
export default initToursLikes;
