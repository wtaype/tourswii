// src/feature/inicio/inicio.js
// ⚡ Controlador diferido de Portada (cargado bajo demanda por wiSmart desde principal.js)

export function initInicio() {
  const root = document.getElementById('hero');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const navLinks = [...document.querySelectorAll('.sb-nav a[data-nav-anchor]')];
  const mobLinks = [...document.querySelectorAll('.sb-mobile-dock a[data-mob-anchor]')];
  const sections = [...document.querySelectorAll('main section[id]')];

  if (sections.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const hash = `#${en.target.id}`;
          navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.navAnchor === hash));
          mobLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.mobAnchor === hash));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    sections.forEach((s) => io.observe(s));
  }
}

initInicio();
