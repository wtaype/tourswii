// src/feature/noticias/noticias.js
// Runtime ligero /noticias: filtros 0 ms + carrusel galería lazy + metricas.js + wiGaleria
import { leerMetricaLocal, refrescarMetrica, alternarLike } from '@core/servicios/metricas.js';
import { imgwii } from '@widev/imgwii.js';

function moverSlide(car, nextIdx) {
  const slides = [...car.querySelectorAll('.ntc-slide')];
  const dots = [...car.querySelectorAll('.ntc-dot')];
  if (!slides.length) return;
  const idx = ((nextIdx % slides.length) + slides.length) % slides.length;
  car.dataset.idx = String(idx);
  slides.forEach((img, i) => {
    const on = i === idx;
    if (on && img.dataset.src) {
      img.setAttribute('src', img.dataset.src);
      delete img.dataset.src;
    }
    img.classList.toggle('is-on', on);
  });
  dots.forEach((d, i) => d.classList.toggle('is-on', i === idx));
  const cnt = car.querySelector('[data-ntc-cnt]');
  if (cnt) cnt.textContent = `${idx + 1}/${slides.length}`;
}

export function initNoticias() {
  const root = document.getElementById('ntcRoot');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  imgwii.ver(root);

  const pintar = (id, st) => {
    if (!st) return;
    const el = root.querySelector(`[data-ntc-likes="${id}"]`);
    const btn = root.querySelector(`[data-ntc-like="${id}"]`);
    if (el && st.likes !== null && st.likes !== undefined) el.textContent = String(st.likes);
    if (btn) {
      btn.classList.toggle('is-liked', Boolean(st.liked));
      btn.setAttribute('aria-pressed', String(Boolean(st.liked)));
    }
  };

  root.querySelectorAll('[data-ntc-id]').forEach((card) => {
    const id = Math.trunc(Number(card.getAttribute('data-ntc-id') || 0));
    if (!id) return;
    pintar(id, leerMetricaLocal('noticias', id));
    refrescarMetrica('noticias', id, (st) => pintar(id, st));
  });

  root.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;

    const fBtn = t.closest('[data-ntc-filter]');
    if (fBtn) {
      const f = fBtn.getAttribute('data-ntc-filter') || 'all';
      root.querySelectorAll('[data-ntc-filter]').forEach((b) => {
        const on = b === fBtn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      root.querySelectorAll('[data-ntc-estado]').forEach((c) => {
        if (c instanceof HTMLElement) c.hidden = !(f === 'all' || c.getAttribute('data-ntc-estado') === f);
      });
      return;
    }

    const dirBtn = t.closest('[data-ntc-dir]');
    if (dirBtn) {
      const car = dirBtn.closest('[data-ntc-car]');
      if (car instanceof HTMLElement) {
        moverSlide(car, Number(car.dataset.idx || 0) + Number(dirBtn.getAttribute('data-ntc-dir') || 0));
      }
      return;
    }

    const dotBtn = t.closest('[data-ntc-go]');
    if (dotBtn) {
      const car = dotBtn.closest('[data-ntc-car]');
      if (car instanceof HTMLElement) moverSlide(car, Number(dotBtn.getAttribute('data-ntc-go') || 0));
      return;
    }

    const likeBtn = t.closest('[data-ntc-like]');
    if (likeBtn) {
      const id = Math.trunc(Number(likeBtn.getAttribute('data-ntc-like') || 0));
      const base = Number(likeBtn.getAttribute('data-base-likes') || 0);
      if (id) alternarLike('noticias', id, { likesActual: base, onUpdate: (st) => pintar(id, st) });
    }
  });

  if (root.querySelector('img.wi_img_clickable')) {
    import('@widev/galeria.js')
      .then(({ wiGaleria }) => wiGaleria('#ntcRoot img.wi_img_clickable', { altFallback: 'Sand Board Evolution' }))
      .catch(() => {});
  }
}

export const init = initNoticias;
initNoticias();
