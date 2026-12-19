// src/feature/redes/redes.js
// Controlador /redes/ (Solo Inglés): Copy link, Tema Luz/Noche y sincronización en vivo con D1 negocio
import { alternarTema, obtenerTema, escucharTemaSistema } from '@widev/tema.js';
import { getls } from '@widev/storage.js';
import { STORAGE_KEY, EVENTO_APP_ACTUALIZADO } from '@semillas';

const $ = (id) => document.getElementById(id);
let toastTimer = null;

function toast(msg) {
  const el = $('rdToast');
  if (!el || !msg) return;
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2000);
}

function syncTemaIco() {
  const ico = $('rdThemeIco');
  const t = document.documentElement.dataset.theme || obtenerTema('luz');
  document.documentElement.classList.toggle('noche', t === 'noche');
  if (ico) ico.className = t === 'noche' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

function subDesdeUrl(id = '', raw = '', ref = 'Huacachina, Ica · Peru') {
  const u = String(raw || '').trim();
  if (id === 'whatsapp') {
    const d = u.replace(/^https?:\/\/wa\.me\//i, '').replace(/\D/g, '');
    return d ? `+${d}` : 'Direct WhatsApp chat';
  }
  if (id === 'maps') return ref;
  if (id === 'email') return u.replace(/^mailto:/i, '') || 'Send an email';
  try {
    const p = new URL(u);
    const seg = p.pathname.split('/').filter(Boolean)[0] || '';
    if (['instagram', 'tiktok', 'youtube', 'facebook'].includes(id) && seg) return seg.startsWith('@') ? seg : `@${seg}`;
    return p.hostname.replace(/^www\./, '');
  } catch {
    return 'Official link';
  }
}

function pintarVivo(data) {
  if (!data || typeof data !== 'object') return;
  const bio = data.redesBio || {};
  const card = document.querySelector('.rd-card');
  const ref = data.contacto?.referencia ? `${data.contacto.referencia} · Huacachina` : (card?.getAttribute('data-ref') || 'Huacachina, Ica · Peru');
  if ($('rdAvatar') && (bio.img || data.marca?.logo)) $('rdAvatar').setAttribute('src', bio.img || data.marca.logo);
  if ($('rdHandle') && bio.usuario) $('rdHandle').textContent = bio.usuario;
  if ($('rdBio') && bio.bio) $('rdBio').textContent = bio.bio;
  const chips = $('rdChips');
  if (chips && Array.isArray(bio.metricas) && bio.metricas.filter(Boolean).length) {
    chips.replaceChildren(...bio.metricas.filter(Boolean).map((m) => {
      const s = document.createElement('span');
      s.className = 'rd-chip';
      s.textContent = m;
      return s;
    }));
  }
  const list = $('rdList');
  const act = (Array.isArray(data.redes) ? data.redes : []).filter((r) => r?.visible !== false && r?.url && (/^https?:\/\//i.test(r.url) || /^mailto:/i.test(r.url)));
  if (!list || !act.length) return;
  list.replaceChildren(...act.map((r, idx) => {
    const a = document.createElement('a');
    a.href = r.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.dataset.red = r.id || 'web';
    a.className = `rd-item ${idx === 0 ? 'is-lead' : ''}`;
    a.style.setProperty('--i', String(idx));
    const icoW = document.createElement('span');
    icoW.className = 'rd-item-ico';
    icoW.setAttribute('aria-hidden', 'true');
    const ico = document.createElement('i');
    ico.className = r.icono || 'fa-solid fa-link';
    icoW.append(ico);
    const txt = document.createElement('span');
    txt.className = 'rd-item-txt';
    const st = document.createElement('strong');
    st.textContent = r.nombre || r.id || 'Link';
    const sm = document.createElement('small');
    sm.textContent = subDesdeUrl(r.id, r.url, ref);
    txt.append(st, sm);
    const arr = document.createElement('i');
    arr.className = 'fa-solid fa-arrow-up-right-from-square rd-item-arrow';
    arr.setAttribute('aria-hidden', 'true');
    a.append(icoW, txt, arr);
    return a;
  }));
}

function initRedes() {
  syncTemaIco();
  const copyBtn = $('rdCopyBtn');
  if (copyBtn && copyBtn.dataset.bound !== '1') {
    copyBtn.dataset.bound = '1';
    copyBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(location.href); } catch {}
      const sp = copyBtn.querySelector('span');
      const prev = sp?.textContent || 'Copy link';
      copyBtn.classList.add('is-copied');
      if (sp) sp.textContent = copyBtn.dataset.ok || 'Copied!';
      toast('Link copied to clipboard');
      setTimeout(() => { copyBtn.classList.remove('is-copied'); if (sp) sp.textContent = prev; }, 1800);
    });
  }
  const tBtn = $('rdThemeBtn');
  if (tBtn && tBtn.dataset.bound !== '1') {
    tBtn.dataset.bound = '1';
    tBtn.addEventListener('click', () => { alternarTema(); syncTemaIco(); });
  }
  const local = getls(STORAGE_KEY);
  if (local) pintarVivo(local);
}

if (!window.__twRedesReady) {
  window.__twRedesReady = true;
  escucharTemaSistema(syncTemaIco);
  window.addEventListener(EVENTO_APP_ACTUALIZADO, (e) => pintarVivo(e?.detail));
  document.addEventListener('astro:page-load', initRedes);
}
initRedes();
