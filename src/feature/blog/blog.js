// src/feature/blog/blog.js
// Runtime ligero del artículo v2: progreso lectura + imgwii() + metricas.js + likes + wicopy + TOC spy + Disqus vía wiSmart + wiGaleria
import { leerMetricaLocal, registrarVista, alternarLike } from '@core/servicios/metricas.js';
import { imgwii } from '@widev/imgwii.js';
import { wicopy } from '@widev/copy.js';
import { wiSmart } from '@widev/wismart.js';

function initDisqusSmart() {
  const box = document.getElementById('blpComments');
  if (!box || box.dataset.ready === '1') return;
  box.dataset.ready = '1';

  const shortname = box.dataset.disqusShort || '';
  const slug = box.dataset.disqusSlug || '';
  const title = box.dataset.disqusTitle || document.title;
  if (!shortname || !slug) return;

  let loaded = false;
  let io = null;

  const load = () => {
    if (loaded) return;
    loaded = true;
    io?.disconnect();
    io = null;

    const dCfg = function () {
      this.page.url = location.href.split('#')[0].split('?')[0];
      this.page.identifier = `tourswii_${slug}`;
      this.page.title = title;
    };

    if (window.DISQUS) {
      window.DISQUS.reset({ reload: true, config: dCfg });
    } else {
      window.disqus_config = dCfg;
      if (!document.querySelector('script[src*="disqus.com/embed.js"]')) {
        const s = document.createElement('script');
        s.src = `https://${shortname}.disqus.com/embed.js`;
        s.setAttribute('data-timestamp', String(Date.now()));
        s.async = true;
        document.head.appendChild(s);
      }
    }
  };

  wiSmart({
    js: [() => new Promise((resolve) => {
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver((es) => {
          if (es.some((e) => e.isIntersecting)) load();
        }, { rootMargin: '300px' });
        io.observe(box);
      } else {
        load();
      }
      box.addEventListener('mouseenter', load, { once: true });
      box.addEventListener('touchstart', load, { once: true, passive: true });
      resolve();
    })]
  });
}

export function initBlog() {
  const root = document.getElementById('blpRoot');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const blogId = Math.trunc(Number(root.dataset.blogId || 0));
  const copiedMsg = root.dataset.copiedMsg || '¡Enlace copiado!';

  // 1. Lazy loading de imágenes de contenido, sidebar y tours vía imgwii()
  imgwii.ver(root);

  // 2. Barra superior de progreso de lectura
  const prog = document.getElementById('blpProgress');
  if (prog) {
    let ticking = false;
    const paint = () => {
      ticking = false;
      const max = Math.max(1, root.offsetHeight - window.innerHeight + 180);
      const pct = Math.min(1, Math.max(0, (window.scrollY - root.offsetTop) / max));
      prog.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(paint); }
    }, { passive: true });
    paint();
  }

  // 3. Métricas reales (0 ms localStorage + D1 sync + likes +1/-1)
  const pintar = (state) => {
    if (!state) return;
    if (state.vistas !== null && state.vistas !== undefined) {
      root.querySelectorAll('[data-blp-views]').forEach((el) => { el.textContent = String(state.vistas); });
    }
    if (state.likes !== null && state.likes !== undefined) {
      root.querySelectorAll('[data-blp-likes]').forEach((el) => { el.textContent = String(state.likes); });
    }
    root.querySelectorAll('[data-blp-like]').forEach((btn) => {
      btn.classList.toggle('is-liked', Boolean(state.liked));
      btn.setAttribute('aria-pressed', String(Boolean(state.liked)));
    });
  };

  if (blogId > 0) {
    pintar(leerMetricaLocal('blogs', blogId));
    registrarVista('blogs', blogId, pintar);
    root.querySelectorAll('[data-blp-like]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const base = Number(btn.getAttribute('data-base-likes') || 0);
        alternarLike('blogs', blogId, { likesActual: base, onUpdate: pintar });
      });
    });
  }

  // Sincronización 0 ms en miniaturas del sidebar
  root.querySelectorAll('[data-blp-lat-id]').forEach((el) => {
    const id = Math.trunc(Number(el.getAttribute('data-blp-lat-id') || 0));
    const st = id ? leerMetricaLocal('blogs', id) : null;
    if (!st) return;
    const v = el.querySelector(`[data-lat-views="${id}"]`);
    const l = el.querySelector(`[data-lat-likes="${id}"]`);
    if (v && st.vistas !== null && st.vistas !== undefined) v.textContent = String(st.vistas);
    if (l && st.likes !== null && st.likes !== undefined) l.textContent = String(st.likes);
  });

  // 4. Copiar enlace usando @widev/copy.js
  root.querySelectorAll('[data-blp-share]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const raw = btn.getAttribute('data-url') || '';
      const fullUrl = /^https?:\/\//.test(raw) ? raw : location.href;
      wicopy(fullUrl, btn instanceof HTMLElement ? btn : null, copiedMsg);
    });
  });

  // 5. Scroll-spy del TOC interno
  const tocLinks = [...root.querySelectorAll('[data-toc-link]')];
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(tocLinks.map((a) => [a.getAttribute('data-toc-link'), a]));
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        tocLinks.forEach((a) => a.classList.remove('is-active'));
        map.get(en.target.id)?.classList.add('is-active');
      }
    }, { rootMargin: '-18% 0px -68% 0px' });
    map.forEach((_, id) => {
      const h = document.getElementById(id || '');
      if (h) io.observe(h);
    });
  }

  // 6. Comentarios Disqus diferidos vía wiSmart() + viewport
  initDisqusSmart();

  // 7. Galería HD solo si existen imágenes clicables
  if (root.querySelector('img.wi_img_clickable')) {
    import('@widev/galeria.js')
      .then(({ wiGaleria }) => wiGaleria('#blpRoot img.wi_img_clickable', { altFallback: 'Sand Board Evolution' }))
      .catch(() => {});
  }
}

export const init = initBlog;
initBlog();
