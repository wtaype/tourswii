// src/core/servicios/actualizar.js
// 🚀 Motor Local-First (0ms Fase 1) + D1 Edge API + Smart Dock Cloudflare (Fase 2 view-source)
// Firebase Auth/AppCheck Lazy · Secretos 100% en Worker (/api/gestor/redeploy)

import { getls, savels } from '@widev/storage.js';
import { Notificacion } from '@widev/mensajes.js';
import { emitirVivo } from '@widev/vivo.js';
import { loadAuth, loadDb } from '@feature/auth/firebaseLoader.js';

const RECURSOS_D1 = new Map([['app', 'app'], ['tourswii', 'app']]);

const COOLDOWN_SEG = 30;
const AUTO_DEPLOY_MS = 5 * 60 * 1000;
const COMPILAR_MS = 45 * 1000;
const DOCK_KEY = 'tw_smart_dock';

let _timer = null;
let _desplegando = false;

const getState = () => {
  try { return JSON.parse(sessionStorage.getItem(DOCK_KEY) || 'null'); } catch { return null; }
};
const setState = (s) => {
  try { sessionStorage.setItem(DOCK_KEY, JSON.stringify(s)); } catch {}
};
const clearState = () => {
  try { sessionStorage.removeItem(DOCK_KEY); } catch {}
};

const fmtMinSeg = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;
};

function limpiarFirestore(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(limpiarFirestore);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = limpiarFirestore(v);
  }
  return out;
}

function colapsarDock(dock, colapsado) {
  if (!dock) return;
  dock.classList.toggle('is-mini', Boolean(colapsado));
  const s = getState();
  if (s) setState({ ...s, colapsado: Boolean(colapsado) });
}

function asegurarDockDOM() {
  if (typeof document === 'undefined') return null;
  let dock = document.getElementById('twDeployDock');
  if (dock) return dock;

  dock = document.createElement('aside');
  dock.id = 'twDeployDock';
  dock.className = 'tw-dock';
  dock.innerHTML = `
    <button type="button" class="tw-dock-pill" id="twDockPill" title="Expandir estado de publicación">
      <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
      <span id="twDockPillLbl">SEO</span>
      <strong id="twDockPillTime">5:00</strong>
    </button>
    <div class="tw-dock-card">
      <div class="tw-dock-vivo">
        <div class="tw-dock-vivo-top">
          <span class="tw-dock-vivo-tag"><span class="tw-dock-dot" aria-hidden="true"></span><strong>ACTIVO EN VIVO (0ms)</strong></span>
          <div class="tw-dock-ctrls">
            <button type="button" id="twDockMin" aria-label="Minimizar" title="Minimizar"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
            <button type="button" id="twDockClose" aria-label="Cerrar" title="Cerrar">&times;</button>
          </div>
        </div>
        <p class="tw-dock-vivo-desc">Tus cambios ya se ven al instante en tu pantalla local.</p>
        <a href="/" target="_blank" rel="noopener noreferrer" class="tw-dock-vivo-link">
          <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
          <span>Ver Web en Vivo (0ms)</span>
        </a>
      </div>
      <div class="tw-dock-seo" id="twDockSeo"></div>
    </div>`;
  document.body.appendChild(dock);

  dock.querySelector('#twDockPill')?.addEventListener('click', () => colapsarDock(dock, false));
  dock.querySelector('#twDockMin')?.addEventListener('click', () => colapsarDock(dock, true));
  dock.querySelector('#twDockClose')?.addEventListener('click', cancelarDeploy);
  return dock;
}

function renderSeoSection(s) {
  const dock = asegurarDockDOM();
  if (!dock || !s) return;
  const sec = dock.querySelector('#twDockSeo');
  if (!sec) return;
  const now = Date.now();

  if (s.estado === 'listo') {
    sec.innerHTML = `
      <div class="tw-dock-head">
        <strong><i class="fa-solid fa-circle-check" aria-hidden="true"></i> ¡Web Publicada!</strong>
        <span class="tw-dock-pct is-ok">100%</span>
      </div>
      <p class="tw-dock-desc">Sincronizado en Cloudflare CDN y visible en view-source.</p>
      <div class="tw-dock-foot">
        <span>Publicado correctamente</span>
        <button type="button" class="tw-dock-done-btn" id="twDockCerrarListo">Cerrar</button>
      </div>`;
    sec.querySelector('#twDockCerrarListo')?.addEventListener('click', cancelarDeploy);
    return;
  }

  if (s.estado === 'publicando') {
    sec.innerHTML = `
      <div class="tw-dock-head">
        <strong><i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i> Compilando Cloudflare</strong>
        <span class="tw-dock-pct" id="twDockPct">0%</span>
      </div>
      <div class="tw-dock-track"><div class="tw-dock-fill" id="twDockFill"></div></div>
      <div class="tw-dock-foot">
        <span>Actualizando HTML estático (SEO)...</span>
        <strong id="twDockTimer">45s</strong>
      </div>`;
    return;
  }

  const cd = Math.max(0, Math.ceil((s.cooldownFin - now) / 1000));
  const rem = Math.max(0, s.autoDeployFin - now);
  const pausado = s.estado === 'pausado';

  sec.innerHTML = `
    <div class="tw-dock-head">
      <strong><i class="fa-solid fa-rocket" aria-hidden="true"></i> Publicación SEO (Cloudflare)</strong>
      <span class="tw-dock-pct">${pausado ? 'Pausado' : 'Pendiente'}</span>
    </div>
    <p class="tw-dock-desc">${
      pausado
        ? 'Sigue editando con calma. Pulsa Publicar Web cuando termines.'
        : 'Agrupa tus ediciones en 1 solo build de Cloudflare Pages (500/mes).'
    }</p>
    <div class="tw-dock-actions">
      <button type="button" class="ps-btn ps-btn-primary tw-dock-pub" id="twDockPub" ${cd > 0 ? 'disabled' : ''}>
        <i class="fa-solid fa-rocket" aria-hidden="true"></i>
        <span id="twDockPubTxt">${cd > 0 ? `Publicar Web (${cd}s)` : 'Publicar Web Ahora'}</span>
      </button>
      ${!pausado ? `<button type="button" class="ps-btn tw-dock-pause" id="twDockPause"><i class="fa-solid fa-pause" aria-hidden="true"></i><span>¡Espérame!</span></button>` : ''}
    </div>
    <div class="tw-dock-foot">
      <span>Auto-deploy en <strong id="twDockTimer">${fmtMinSeg(rem)} min</strong></span>
      <button type="button" class="tw-dock-cancel" id="twDockCancel">Cancelar</button>
    </div>`;

  sec.querySelector('#twDockPub')?.addEventListener('click', () => ejecutarDeploy('manual'));
  sec.querySelector('#twDockPause')?.addEventListener('click', pausarSmartDock);
  sec.querySelector('#twDockCancel')?.addEventListener('click', cancelarDeploy);
}

function pintarTick() {
  const s = getState();
  const dock = document.getElementById('twDeployDock') || (s ? asegurarDockDOM() : null);
  if (!s || !dock) {
    if (_timer) { clearInterval(_timer); _timer = null; }
    return;
  }

  const now = Date.now();
  const pillLbl = dock.querySelector('#twDockPillLbl');
  const pillTime = dock.querySelector('#twDockPillTime');

  if (s.estado === 'listo') {
    if (_timer) { clearInterval(_timer); _timer = null; }
    if (pillLbl) pillLbl.textContent = 'Listo';
    if (pillTime) pillTime.textContent = '100%';
    return;
  }

  if (s.estado === 'publicando') {
    const trans = now - (s.inicioCompilacion || now);
    const pct = Math.min(100, Math.floor((trans / COMPILAR_MS) * 100));
    const remS = Math.max(0, Math.ceil((COMPILAR_MS - trans) / 1000));
    if (dock.querySelector('#twDockPct')) dock.querySelector('#twDockPct').textContent = `${pct}%`;
    if (dock.querySelector('#twDockFill')) dock.querySelector('#twDockFill').style.width = `${pct}%`;
    if (dock.querySelector('#twDockTimer')) dock.querySelector('#twDockTimer').textContent = `${remS}s`;
    if (pillLbl) pillLbl.textContent = 'Build';
    if (pillTime) pillTime.textContent = `${pct}%`;

    if (pct >= 100) {
      if (_timer) { clearInterval(_timer); _timer = null; }
      const listo = { estado: 'listo', colapsado: false };
      setState(listo);
      colapsarDock(dock, false);
      renderSeoSection(listo);
      if (pillLbl) pillLbl.textContent = 'Listo';
      if (pillTime) pillTime.textContent = '100%';
      Notificacion('¡Web pública recompilada y actualizada en view-source!', 'success');
    }
    return;
  }

  const cd = Math.max(0, Math.ceil((s.cooldownFin - now) / 1000));
  const rem = Math.max(0, s.autoDeployFin - now);
  const pubBtn = dock.querySelector('#twDockPub');
  const pubTxt = dock.querySelector('#twDockPubTxt');
  const timerEl = dock.querySelector('#twDockTimer');

  if (pubBtn) pubBtn.disabled = cd > 0;
  if (pubTxt) pubTxt.textContent = cd > 0 ? `Publicar Web (${cd}s)` : 'Publicar Web Ahora';
  if (timerEl) timerEl.textContent = `${fmtMinSeg(rem)} min`;
  if (pillLbl) pillLbl.textContent = s.estado === 'pausado' ? 'Pausa' : 'SEO';
  if (pillTime) pillTime.textContent = fmtMinSeg(rem);

  if (s.estado === 'pendiente' && rem <= 0) ejecutarDeploy('auto');
}

function iniciarTicker() {
  if (_timer) clearInterval(_timer);
  const s = getState();
  const dock = asegurarDockDOM();
  if (!s || !dock) return;
  colapsarDock(dock, Boolean(s.colapsado));
  renderSeoSection(s);
  pintarTick();
  _timer = setInterval(pintarTick, 1000);
}

export function activarSmartDock({ motivo = 'app' } = {}) {
  if (typeof window === 'undefined') return;
  const prev = getState();
  if (prev?.estado === 'publicando') return;
  const now = Date.now();
  setState({
    estado: prev?.estado === 'pausado' ? 'pausado' : 'pendiente',
    motivo,
    cooldownFin: now + COOLDOWN_SEG * 1000,
    autoDeployFin: now + AUTO_DEPLOY_MS,
    colapsado: Boolean(prev?.colapsado)
  });
  iniciarTicker();
}

export function pausarSmartDock() {
  const s = getState();
  if (!s || s.estado === 'publicando') return;
  const next = { ...s, estado: 'pausado' };
  setState(next);
  renderSeoSection(next);
  pintarTick();
}

export function cancelarDeploy() {
  const eraListo = getState()?.estado === 'listo';
  if (_timer) { clearInterval(_timer); _timer = null; }
  _desplegando = false;
  clearState();
  document.getElementById('twDeployDock')?.remove();
  if (!eraListo) {
    Notificacion('Publicación cancelada. Tus cambios siguen guardados al instante.', 'info');
  }
}

export async function ejecutarDeploy(origen = 'manual') {
  if (typeof window === 'undefined' || _desplegando) return;
  _desplegando = true;
  try {
    const { obtenerHeadersGestor } = await loadAuth();
    const headers = await obtenerHeadersGestor(true);
    if (!headers) {
      if (origen === 'manual') Notificacion('Inicia sesión como gestor para publicar cambios.', 'warning');
      cancelarDeploy();
      return;
    }
    const res = await fetch('/api/gestor/redeploy', { method: 'POST', headers });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out?.ok) throw new Error(out?.error || `HTTP ${res.status}`);
    setState({ estado: 'publicando', inicioCompilacion: Date.now(), colapsado: false });
    iniciarTicker();
  } catch (err) {
    console.warn('[actualizar deploy]', err);
    if (origen === 'manual') Notificacion(err?.message || 'No se pudo contactar al webhook de Cloudflare.', 'warning');
    else cancelarDeploy();
  } finally {
    _desplegando = false;
  }
}

export function inicializarProgresoDeploy() {
  if (typeof window === 'undefined' || !getState()) return;
  iniciarTicker();
}

function emitirFase1({ storageKey, evento, paraCache, redeploy, motivo, mensajeExito }) {
  savels(storageKey, paraCache, null);
  savels(`${storageKey}_ts`, Date.now(), null);
  emitirVivo('tw_vivo', storageKey, paraCache);
  if (typeof window !== 'undefined' && evento) {
    window.dispatchEvent(new CustomEvent(evento, { detail: paraCache }));
  }
  if (mensajeExito) Notificacion(mensajeExito, 'success');
  if (redeploy) activarSmartDock({ motivo });
}

export async function actualizarCentral({
  modulo = 'app',
  coleccion = 'tourswii',
  docId = 'principal',
  storageKey = 'tw_app_cache',
  evento = 'wi:app-actualizado',
  datos = {},
  listaStorage = undefined,
  redeploy = true,
  reemplazar = false,
  mensajeExito = '¡Cambios guardados al instante!',
  forzarWrite = false
} = {}) {
  const limpios = limpiarFirestore(datos);

  // 1. Dirty Checking real (cubre objeto único y listas en array)
  if (!forzarWrite) {
    const prev = getls(storageKey);
    if (prev && Array.isArray(prev) && listaStorage !== undefined) {
      const hit = prev.find((x) => x && (x.docId === docId || x.id === docId || x.slug === docId));
      if (hit && JSON.stringify(hit) === JSON.stringify(limpios)) {
        Notificacion('No hay cambios nuevos para guardar.', 'info');
        return { ok: true, modificado: false, datos: limpios };
      }
    } else if (prev && !Array.isArray(prev) && JSON.stringify(prev) === JSON.stringify(limpios)) {
      Notificacion('No hay cambios nuevos para guardar.', 'info');
      return { ok: true, modificado: false, datos: limpios };
    }
  }

  // 2. Fase 1: Caché local 0ms + evento instantáneo en vivo
  const paraCache = listaStorage !== undefined ? listaStorage : limpios;
  emitirFase1({ storageKey, evento, paraCache, redeploy, motivo: modulo, mensajeExito });

  // 3. Escritura en D1 Edge (módulos migrados) o Firestore (pendientes Fases 2-3)
  const recursoD1 = RECURSOS_D1.get(coleccion) || RECURSOS_D1.get(modulo);
  if (recursoD1) {
    try {
      const { obtenerHeadersGestor } = await loadAuth();
      const headers = await obtenerHeadersGestor(true);
      if (!headers) throw new Error('Sesión de gestor no disponible.');
      const res = await fetch(`/api/gestor/${recursoD1}`, { method: 'POST', headers, body: JSON.stringify({ datos: limpios }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out?.ok) throw new Error(out?.error || `Error D1 (${res.status})`);
      const datoFinal = out.datos || limpios;
      if (listaStorage === undefined) emitirFase1({ storageKey, evento, paraCache: datoFinal, redeploy: false, motivo: modulo, mensajeExito: '' });
      return { ok: true, modificado: true, datos: datoFinal };
    } catch (err) {
      console.error(`[actualizarCentral D1 ${recursoD1}]`, err);
      Notificacion(`Activo local (0ms). Error al guardar en D1: ${err?.message || err}`, 'warning');
      return { ok: false, error: err };
    }
  }

  const u = getls('wismile');
  const payload = { ...limpios, userId: limpios.userId || u?.uid || '', actualizado: null };

  try {
    const { db, doc, setDoc, serverTimestamp } = await loadDb();
    payload.actualizado = serverTimestamp();
    await setDoc(doc(db, coleccion, docId), payload, reemplazar ? undefined : { merge: true });
    return { ok: true, modificado: true, datos: limpios };
  } catch (err) {
    console.error(`[actualizarCentral ${coleccion}/${docId}]`, err);
    Notificacion('Guardado local activo. Error al sincronizar Firestore.', 'warning');
    return { ok: false, error: err };
  }
}

export async function eliminarCentral({
  modulo = 'productos',
  coleccion = 'tours',
  docId = '',
  storageKey = 'tw_tours_cache',
  evento = 'wi:tours-actualizado',
  listaStorage = [],
  redeploy = true,
  mensajeExito = 'Elemento eliminado correctamente.'
} = {}) {
  if (!docId) return { ok: false, error: new Error('docId requerido para eliminar') };

  emitirFase1({ storageKey, evento, paraCache: listaStorage, redeploy, motivo: modulo, mensajeExito });

  try {
    const { db, doc, deleteDoc } = await loadDb();
    await deleteDoc(doc(db, coleccion, docId));
    return { ok: true };
  } catch (err) {
    console.error(`[eliminarCentral ${coleccion}/${docId}]`, err);
    Notificacion('Eliminado localmente. Error al borrar en Firestore.', 'warning');
    return { ok: false, error: err };
  }
}
