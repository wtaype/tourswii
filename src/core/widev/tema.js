// src/core/widev/tema.js
// 🎨 Gestor Unificado de Tema (Luz / Noche) — Clave única 'witema'
// Sincroniza: data-theme, clase .noche, meta theme-color, íconos [data-tema-ico], textos [data-tema-txt] y pestañas

export const CLAVE_TEMA = 'witema';
export const TEMA_DEFECTO = 'luz';
const THEME_COLORS = { luz: '#fbf2d5', noche: '#071220' };

export const temaSistema = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'noche'
    : 'luz';

export function obtenerTema(defecto = TEMA_DEFECTO) {
  if (typeof localStorage === 'undefined') return defecto;
  return localStorage.getItem(CLAVE_TEMA) || temaSistema() || defecto;
}

export function syncTemaDOM(tema = obtenerTema()) {
  if (typeof document === 'undefined') return;
  const t = tema === 'noche' ? 'noche' : 'luz';
  const esNoche = t === 'noche';
  const root = document.documentElement;

  root.setAttribute('data-theme', t);
  root.dataset.theme = t;
  root.classList.toggle('noche', esNoche);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[t]);

  document.querySelectorAll('[data-tema-ico]').forEach((ico) => {
    ico.className = esNoche ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  });
  document.querySelectorAll('[data-tema-txt]').forEach((el) => {
    el.textContent = esNoche ? (el.dataset.luz || 'Luz') : (el.dataset.noche || 'Noche');
  });
}

export function aplicarTema(tema, guardar = true) {
  const t = tema === 'noche' ? 'noche' : 'luz';
  syncTemaDOM(t);

  if (guardar) {
    try { localStorage.setItem(CLAVE_TEMA, t); } catch {}
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('witema-changed', { detail: t }));
  }
  return t;
}

export function alternarTema() {
  const actual = document.documentElement?.dataset?.theme || obtenerTema();
  return aplicarTema(actual === 'noche' ? 'luz' : 'noche', true);
}

let listenersActivos = false;

export function escucharTemaSistema(cb) {
  if (typeof window === 'undefined' || listenersActivos) return;
  listenersActivos = true;

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', () => {
      if (!localStorage.getItem(CLAVE_TEMA)) {
        const t = aplicarTema(temaSistema(), false);
        cb?.(t);
      }
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === CLAVE_TEMA && (e.newValue === 'luz' || e.newValue === 'noche')) {
      syncTemaDOM(e.newValue);
      window.dispatchEvent(new CustomEvent('witema-changed', { detail: e.newValue }));
      cb?.(e.newValue);
    }
  });
}

export const witema = {
  get: obtenerTema,
  set: aplicarTema,
  toggle: alternarTema,
  sync: syncTemaDOM
};
export default witema;
