// src/feature/personal/modulos/app/app.js
// 🏜️ Controlador ligero inicial para /personal/app (Tabs reactivos y navegación fluida)

export function inicializarApp() {
  const panel = document.getElementById('panel-app');
  if (!panel || panel.dataset.appReady === '1') return;
  panel.dataset.appReady = '1';

  panel.addEventListener('click', (e) => {
    const tab = e.target instanceof Element ? e.target.closest('[data-ap-tab]') : null;
    if (!tab) return;
    const id = tab.getAttribute('data-ap-tab');
    panel.querySelectorAll('[data-ap-tab]').forEach((b) => {
      const on = b.getAttribute('data-ap-tab') === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    panel.querySelectorAll('[data-ap-pane]').forEach((p) => {
      p.classList.toggle('is-active', p.getAttribute('data-ap-pane') === id);
    });
  });
}
