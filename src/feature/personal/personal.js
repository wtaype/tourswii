// src/feature/personal/personal.js
// 🛡️ Orquestador del Panel Privado (/personal) — Tema Unificado + Auth Guard + Lazy Submódulos
// Imports directos @widev/*.js (0 barril @widev)

import { configurar, configurarPersonal } from '@semillas';
import { getls, savels } from '@widev/storage.js';
import { obtenerTema, syncTemaDOM, alternarTema, escucharTemaSistema } from '@widev/tema.js';
import { wiConfirmar } from '@widev/confirmar.js';

const { temaDefecto } = configurar;
const { sidebarKey, rolesValidos } = configurarPersonal;
const modulosScripts = import.meta.glob('./modulos/*/*.js');

let toastTimer = null;
let authVerificado = false;

function showToast(msg) {
  const el = document.getElementById('twToast');
  if (!el || !msg) return;
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2400);
}

function syncUserBadge() {
  const u = getls('wismile');
  if (!u) return;

  const nombreCorto = u.nombre || u.usuario || 'Gestor';
  const nombreFull = [u.nombre, u.apellidos].filter(Boolean).join(' ') || nombreCorto;
  const ini = (u.iniciales || nombreCorto.slice(0, 2)).toUpperCase();
  const rolLower = (u.rol || 'cliente').toLowerCase();

  const avaEl = document.getElementById('psUserAva');
  const nameEl = document.getElementById('psUserName');
  const fullEl = document.getElementById('psUserFull');
  const rolEl = document.getElementById('psUserRol');
  const heroName = document.getElementById('dbHeroUserName');

  const avatarSrc = typeof u.avatar === 'string' ? u.avatar.trim() : '';
  if (avaEl) {
    if (avatarSrc && /^(https?:\/\/|\/(?!\/))/i.test(avatarSrc)) {
      const img = document.createElement('img');
      img.src = avatarSrc;
      img.alt = nombreCorto;
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => { avaEl.textContent = ini; };
      avaEl.replaceChildren(img);
    } else {
      avaEl.textContent = ini;
    }
  }

  if (nameEl) nameEl.textContent = nombreCorto;
  if (fullEl) fullEl.textContent = nombreFull;
  if (rolEl) rolEl.textContent = `@${u.usuario || 'gestor'} · ${rolLower}`;
  if (heroName) heroName.textContent = nombreCorto.split(' ')[0] || nombreCorto;
}

function syncSidebarCollapseUI() {
  const collapsed = document.documentElement.classList.contains('is-collapsed');
  const ico = document.getElementById('iconCollapse');
  const lbl = document.getElementById('labelCollapse');
  const btn = document.getElementById('btnCollapseSidebar');
  if (ico) ico.className = collapsed ? 'fa-solid fa-angles-right' : 'fa-solid fa-angles-left';
  if (lbl) lbl.textContent = collapsed ? 'Expandir' : 'Colapsar';
  if (btn) btn.setAttribute('data-tooltip', collapsed ? 'Expandir menú' : 'Colapsar menú');
}

function verificarGuardRuntime() {
  if (authVerificado) return;
  authVerificado = true;

  Promise.all([
    import('@feature/auth/firebaseLoader.js'),
    import('@feature/auth/sesion.js')
  ])
    .then(async ([fb, sesion]) => {
      const { auth, onAuthStateChanged } = await fb.loadAuth();
      if (!auth) return;

      onAuthStateChanged(auth, async (firebaseUser) => {
        const wismile = getls('wismile');
        if (!firebaseUser || !wismile || wismile.uid !== firebaseUser.uid || !rolesValidos.includes(wismile.rol)) {
          await sesion.salir();
          return;
        }
        try {
          const { db, doc, getDoc } = await fb.loadDb();
          const snap = await getDoc(doc(db, sesion.COLECCION_USUARIOS, firebaseUser.uid));
          const rolReal = snap.exists() ? snap.data()?.rol : null;
          if (!rolesValidos.includes(rolReal)) {
            await sesion.salir();
          }
        } catch {}
      });
    })
    .catch(() => {});
}

function despacharModuloActivo() {
  const main = document.getElementById('psMain');
  const mod = main?.dataset?.modulo;
  const ruta = mod ? `./modulos/${mod}/${mod}.js` : '';
  if (!ruta || !modulosScripts[ruta]) return;

  modulosScripts[ruta]()
    .then((m) => {
      const cap = mod.charAt(0).toUpperCase() + mod.slice(1);
      const fn = m[`inicializar${cap}`] || m.default;
      if (typeof fn === 'function') fn();
    })
    .catch((err) => console.error(`[Personal:${mod}]`, err));
}

function closeMobileDrawer() {
  document.getElementById('psSidebar')?.classList.remove('mobile-open');
  document.getElementById('psBackdrop')?.classList.remove('active');
  document.body.classList.remove('ps-locked');
  document.getElementById('psMobileToggle')?.setAttribute('aria-expanded', 'false');
}

function closeUserDropdown() {
  document.getElementById('psUserWrap')?.classList.remove('is-open');
  document.getElementById('psUserBtn')?.setAttribute('aria-expanded', 'false');
}

function initPersonalPage() {
  syncTemaDOM(obtenerTema(temaDefecto));
  syncSidebarCollapseUI();
  syncUserBadge();
  closeMobileDrawer();
  closeUserDropdown();
  despacharModuloActivo();
  verificarGuardRuntime();
  if (sessionStorage.getItem('tw_smart_dock')) {
    import('@core/servicios/actualizar.js').then((m) => m.inicializarProgresoDeploy?.()).catch(() => {});
  }
}

if (typeof window !== 'undefined' && !window.__twPersonalReady) {
  window.__twPersonalReady = true;

  escucharTemaSistema();
  window.addEventListener('wi-auth-cambio', syncUserBadge);

  document.addEventListener('click', async (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    if (target.closest('#psMobileToggle')) {
      const side = document.getElementById('psSidebar');
      const open = !side?.classList.contains('mobile-open');
      side?.classList.toggle('mobile-open', open);
      document.getElementById('psBackdrop')?.classList.toggle('active', open);
      document.body.classList.toggle('ps-locked', open);
      document.getElementById('psMobileToggle')?.setAttribute('aria-expanded', String(open));
      return;
    }

    if (target.closest('#psMobileClose') || target.id === 'psBackdrop') {
      closeMobileDrawer();
      return;
    }

    if (target.closest('#btnCollapseSidebar')) {
      const collapsed = document.documentElement.classList.toggle('is-collapsed');
      savels(sidebarKey, collapsed, null);
      syncSidebarCollapseUI();
      return;
    }

    if (target.closest('#psUserBtn')) {
      e.stopPropagation();
      const wrap = document.getElementById('psUserWrap');
      const open = wrap?.classList.toggle('is-open');
      document.getElementById('psUserBtn')?.setAttribute('aria-expanded', String(Boolean(open)));
      return;
    }

    if (!target.closest('#psUserWrap')) {
      closeUserDropdown();
    }

    if (!target.closest('#psSearchWrap')) {
      const drop = document.getElementById('psSearchDrop');
      if (drop) drop.hidden = true;
    }

    const actionEl = target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.getAttribute('data-action');
      if (action === 'toggle-tema') {
        const next = alternarTema();
        showToast(next === 'noche' ? 'Tema Noche activado' : 'Tema Luz activado');
        return;
      }
      if (action === 'logout') {
        closeUserDropdown();
        const ok = await wiConfirmar('¿Deseas cerrar tu sesión de gestión?', {
          titulo: 'Cerrar sesión',
          tipo: 'danger',
          siTexto: 'Sí, salir',
          noTexto: 'Cancelar'
        });
        if (ok) {
          const { salir } = await import('@feature/auth/sesion.js');
          await salir();
        }
      }
    }
  });

  document.addEventListener('input', (e) => {
    const inp = e.target;
    if (!(inp instanceof HTMLInputElement) || inp.id !== 'psSearchInput') return;
    const drop = document.getElementById('psSearchDrop');
    if (!drop) return;
    const q = inp.value.trim().toLowerCase();
    let visibles = 0;
    drop.querySelectorAll('.ps-search-item').forEach((item) => {
      const term = item.getAttribute('data-search-term') || '';
      const show = !q || term.includes(q);
      item.toggleAttribute('hidden', !show);
      if (show) visibles++;
    });
    drop.hidden = visibles === 0;
  });

  document.addEventListener('focusin', (e) => {
    if (e.target instanceof HTMLInputElement && e.target.id === 'psSearchInput') {
      const drop = document.getElementById('psSearchDrop');
      if (drop) drop.hidden = false;
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const inp = document.getElementById('psSearchInput');
      inp?.focus();
      const drop = document.getElementById('psSearchDrop');
      if (drop) drop.hidden = false;
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent('wi:guardar-modulo', { detail: document.getElementById('psMain')?.dataset?.modulo }));
      return;
    }
    if (e.key === 'Escape') {
      closeUserDropdown();
      closeMobileDrawer();
      const drop = document.getElementById('psSearchDrop');
      if (drop) drop.hidden = true;
    }
  });

  document.addEventListener('astro:after-swap', () => {
    syncTemaDOM(obtenerTema(temaDefecto));
    document.documentElement.classList.toggle('is-collapsed', getls(sidebarKey) === true || localStorage.getItem(sidebarKey) === 'true');
    syncSidebarCollapseUI();
  });

  document.addEventListener('astro:page-load', initPersonalPage);
}
