// src/feature/acercas/acercas.js
// Orquestador compacto para Contacto, Feedback y Wizard Libro de Reclamaciones (5 pasos)
import { savels, getls } from '@widev/storage.js';
import { agregarAppCheck } from '@servicios/firebase.js';
import { app } from '@wii';

const CORREO_API = (import.meta.env.PUBLIC_CORREO_WORKER || '').trim().replace(/\/+$/, '') || '/api/correo';
const FORMS = [
  ['formContactoDirecto', 'contactoSuccessBox', 'cntBtnSubmit', 'btnNuevoContacto', 'tw_contacto_msgs', 'contacto'],
  ['formFeedback', 'feedbackSuccessBox', 'fbBtnSubmit', 'btnNuevoFeedback', 'tw_feedback_msgs', 'feedback']
];

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const guardarLs = (key, entry) => {
  const prev = getls(key);
  savels(key, [entry, ...(Array.isArray(prev) ? prev : [])].slice(0, 20));
};

async function enviarCorreoSiExiste(tipo, entry, intentos = 2) {
  const hdrs = await agregarAppCheck({ 'Content-Type': 'application/json' }).catch(() => ({ 'Content-Type': 'application/json' }));
  const body = JSON.stringify({ tipo, app, ...entry, origen: location.host });
  let lastErr = 'Error de conexión';
  for (let i = 0; i < intentos; i++) {
    try {
      const res = await fetch(CORREO_API, { method: 'POST', headers: hdrs, body });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok !== false) return { ok: true, skipped: Boolean(data?.skipped) };
      lastErr = data?.error || `HTTP ${res.status}`;
      if (res.status < 500 && res.status !== 429) return { ok: false, error: lastErr };
    } catch (err) {
      lastErr = err?.message || 'Conexión interrumpida';
    }
    if (i < intentos - 1) await new Promise((r) => setTimeout(r, 600));
  }
  return { ok: false, error: lastErr };
}

function initLibroReclamaciones() {
  const form = document.getElementById('formLibroReclamaciones');
  if (!form || form.dataset.bound === '1') return;
  form.dataset.bound = '1';

  const stepper = document.getElementById('recStepper');
  const fill = document.getElementById('recStepFill');
  const menorChk = document.getElementById('recMenor');
  const tutorWrap = document.getElementById('recTutorWrap');
  const tutorInp = document.getElementById('recTutor');
  const printSheet = document.getElementById('recPrintSheet');
  let actual = 1;
  let ultimoReclamo = null;

  const getProvInfo = () => ({
    nombre: form.dataset.marca || 'Sand Board Evolution',
    dir: form.dataset.dir || 'Hospedaje Hawka · Huacachina, Ica, Perú',
    correo: form.dataset.correo || '',
    wa: form.dataset.waNum || '',
    idioma: form.dataset.idioma || 'es'
  });

  const poblarHojaPrint = (entry, prov) => {
    if (!printSheet || !entry) return;
    const isEn = prov.idioma === 'en';
    const montoTxt = entry.monto ? `${entry.moneda || 'USD'} ${Number(entry.monto).toFixed(2)}` : (isEn ? 'Not specified' : 'No especificado');
    const fechaTxt = String(entry.fecha || '').slice(0, 10);
    const kv = (k, v) => `<tr><th>${esc(k)}</th><td>${esc(v || '—')}</td></tr>`;
    printSheet.innerHTML = `
      <div class="rps-bar"></div>
      <header class="rps-head">
        <img src="/repowii/logo_full.webp" alt="${esc(prov.nombre)}" />
        <div>
          <small>${isEn ? 'COMPLAINT SHEET' : 'HOJA DE RECLAMACIÓN'}</small>
          <strong>${esc(entry.codigo)}</strong>
          <span>${esc(fechaTxt)}</span>
        </div>
      </header>
      <div class="rps-legal">${isEn ? 'VIRTUAL COMPLAINTS BOOK · LEY N.° 29571 · D.S. N.° 011-2011-PCM · LEY N.° 31435' : 'LIBRO DE RECLAMACIONES VIRTUAL · LEY N.° 29571 · D.S. N.° 011-2011-PCM · LEY N.° 31435'}</div>
      <h3 class="rps-h">${isEn ? '1. Provider Identification' : '1. Identificación del Proveedor'}</h3>
      <table class="rps-tbl">${kv(isEn ? 'Brand' : 'Razón / Marca', prov.nombre)}${kv(isEn ? 'Address' : 'Domicilio', prov.dir)}${prov.correo ? kv(isEn ? 'Email' : 'Correo', prov.correo) : ''}${kv(isEn ? 'Support' : 'Atención', prov.wa ? `+${prov.wa}` : 'WhatsApp')}</table>
      <h3 class="rps-h">${isEn ? '2. Consumer Identification' : '2. Identificación del Consumidor'}</h3>
      <table class="rps-tbl">${kv(isEn ? 'Name' : 'Nombre', entry.nombre)}${kv(isEn ? 'Document' : 'Documento', `${entry.tipoDoc || 'DNI'} ${entry.documento || ''}`)}${kv(isEn ? 'Contact' : 'Contacto', `${entry.telefono || ''} · ${entry.correo || ''}`)}${kv(isEn ? 'Address' : 'Domicilio', entry.direccion)}${entry.esMenor && entry.tutor ? kv(isEn ? 'Guardian' : 'Padre / Tutor', entry.tutor) : ''}</table>
      <h3 class="rps-h">${isEn ? '3. Service Contracted' : '3. Bien o Servicio Contratado'}</h3>
      <table class="rps-tbl">${kv(isEn ? 'Type' : 'Tipo', entry.bienTipo)}${kv(isEn ? 'Service' : 'Tour / Servicio', entry.servicio)}${kv(isEn ? 'Amount' : 'Monto', montoTxt)}</table>
      <h3 class="rps-h">${isEn ? '4. Details' : '4. Detalle'} — ${esc(String(entry.tipoReclamo || 'Reclamo').toUpperCase())}</h3>
      <div class="rps-box"><strong>${isEn ? 'Events' : 'Detalle de los hechos'}</strong><p>${esc(entry.detalle).replace(/\n/g, '<br>')}</p></div>
      <div class="rps-box"><strong>${isEn ? 'Requested resolution' : 'Pedido concreto'}</strong><p>${esc(entry.pedido).replace(/\n/g, '<br>')}</p></div>
      <div class="rps-ok"><strong>${isEn ? 'Maximum response period: 15 business days' : 'Plazo máximo de respuesta motivada: 15 días hábiles improrrogables'}</strong></div>
    `;
    printSheet.classList.add('is-ready');
  };

  const irPaso = (n) => {
    actual = Math.max(1, Math.min(5, Number(n) || 1));
    document.querySelectorAll('[data-sp]').forEach((p) => p.classList.toggle('is-active', Number(p.dataset.sp) === actual));
    document.querySelectorAll('[data-si]').forEach((el) => {
      const k = Number(el.dataset.si);
      el.classList.toggle('is-active', k === actual);
      el.classList.toggle('is-done', k < actual);
    });
    if (stepper) stepper.dataset.stepNow = String(actual);
    if (fill) fill.style.width = `${((actual - 1) / 4) * 100}%`;
    if (actual === 4) pintarResumen();
    form.closest('.acercas-form-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const validarPaso = (paso) => {
    const panel = document.querySelector(`[data-sp="${paso}"]`);
    if (!panel) return true;
    const fields = [...panel.querySelectorAll('input, select, textarea')].filter((el) => el.required && !el.closest('.reclamos-hidden'));
    for (const el of fields) {
      if (!el.checkValidity()) { el.reportValidity(); return false; }
    }
    return true;
  };

  const pintarResumen = () => {
    const box = document.getElementById('recResumen');
    if (!box) return;
    const d = Object.fromEntries(new FormData(form).entries());
    const items = [
      [form.dataset.lblCons || 'Consumidor', `${d.nombre || ''}\n${d.tipoDoc || ''}: ${d.documento || ''}\n${d.telefono || ''}`],
      [form.dataset.lblServ || 'Servicio', `${d.bienTipo || ''}\n${d.servicio || ''}${d.monto ? `\n${d.moneda || 'USD'} ${d.monto}` : ''}`],
      [form.dataset.lblRec || 'Registro', `${d.tipoReclamo || 'Reclamo'}\n${String(d.detalle || '').slice(0, 120)}`]
    ];
    box.innerHTML = items
      .map(([k, v]) => `<div class="reclamos-resumen-box"><strong>${esc(k)}</strong><span>${esc(v).replace(/\n/g, '<br>')}</span></div>`)
      .join('');
  };

  menorChk?.addEventListener('change', () => {
    const on = Boolean(menorChk.checked);
    tutorWrap?.classList.toggle('reclamos-hidden', !on);
    if (tutorInp) tutorInp.required = on;
  });

  form.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-go]') : null;
    if (!btn) return;
    const target = Number(btn.getAttribute('data-go'));
    if (target > actual && !validarPaso(actual)) return;
    irPaso(target);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validarPaso(4)) return;
    const btn = document.getElementById('recSubmit');
    if (btn) btn.disabled = true;

    const d = Object.fromEntries(new FormData(form).entries());
    const codigo = `REC-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const entry = { codigo, ...d, fecha: new Date().toISOString() };
    ultimoReclamo = entry;
    poblarHojaPrint(entry, getProvInfo());
    guardarLs('tw_reclamos_msgs', entry);
    const mailStatusEl = document.getElementById('recMailStatus');
    const isEn = (form.dataset.idioma || 'es') === 'en';
    const pintarEstadoMail = (out) => {
      if (!mailStatusEl) return;
      mailStatusEl.hidden = false;
      if (out?.ok && !out?.skipped) {
        mailStatusEl.className = 'rec-mail-status is-ok';
        mailStatusEl.innerHTML = `<i class="fa-solid fa-circle-check" aria-hidden="true"></i> <span>${isEn ? 'Official copy sent to your email.' : 'Constancia enviada a tu correo.'}</span>`;
      } else {
        mailStatusEl.className = 'rec-mail-status is-warn';
        mailStatusEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> <span>${isEn ? 'Could not email the copy right now.' : 'No se pudo enviar la copia al correo.'}</span> <button type="button" id="recMailRetry" class="rec-mail-retry">${isEn ? 'Retry' : 'Reintentar'}</button>`;
        document.getElementById('recMailRetry')?.addEventListener('click', async (ev) => {
          const b = ev.currentTarget;
          if (b instanceof HTMLButtonElement) b.disabled = true;
          const again = await enviarCorreoSiExiste('reclamo', entry, 2);
          pintarEstadoMail(again);
        });
      }
    };
    const mailRes = await enviarCorreoSiExiste('reclamo', entry, 2);
    pintarEstadoMail(mailRes);

    const codEl = document.getElementById('recCodigo');
    if (codEl) codEl.textContent = codigo;
    const waBase = form.dataset.wa || 'https://wa.me/51985496463';
    const msg = [
      `LIBRO DE RECLAMACIONES · ${codigo}`,
      `Tipo: ${d.tipoReclamo || 'Reclamo'}`,
      `Consumidor: ${d.nombre || ''} (${d.tipoDoc || ''} ${d.documento || ''})`,
      `Contacto: ${d.telefono || ''} · ${d.correo || ''}`,
      `Servicio: ${d.bienTipo || ''} — ${d.servicio || ''}${d.monto ? ` (${d.moneda || 'USD'} ${d.monto})` : ''}`,
      `Detalle: ${d.detalle || ''}`,
      `Pedido: ${d.pedido || ''}`
    ].join('\n');
    const waBtn = document.getElementById('recWaBtn');
    if (waBtn) waBtn.setAttribute('href', `${waBase}${waBase.includes('?') ? '&' : '?'}text=${encodeURIComponent(msg)}`);
    if (btn) btn.disabled = false;
    irPaso(5);
  });

  const pdfBtn = document.getElementById('recPdfBtn');
  pdfBtn?.addEventListener('click', async () => {
    if (!ultimoReclamo) return;
    const span = pdfBtn.querySelector('span');
    const prevTxt = span?.textContent || '';
    const prov = getProvInfo();
    pdfBtn.disabled = true;
    if (span) span.textContent = prov.idioma === 'en' ? 'Generating PDF...' : 'Generando PDF...';
    try {
      const { descargarReclamoPdf } = await import('./lib/reclamoPdf.js');
      await descargarReclamoPdf(ultimoReclamo, prov);
    } catch (err) {
      console.warn('[reclamoPdf fallback print]', err?.message || err);
      window.print();
    } finally {
      pdfBtn.disabled = false;
      if (span) span.textContent = prevTxt;
    }
  });
  document.getElementById('recPrint')?.addEventListener('click', () => window.print());
  document.getElementById('recReset')?.addEventListener('click', () => {
    form.reset();
    ultimoReclamo = null;
    if (printSheet) { printSheet.innerHTML = ''; printSheet.classList.remove('is-ready'); }
    const msEl = document.getElementById('recMailStatus');
    if (msEl) { msEl.hidden = true; msEl.innerHTML = ''; }
    tutorWrap?.classList.add('reclamos-hidden');
    if (tutorInp) tutorInp.required = false;
    irPaso(1);
  });
}

export function initAcercas() {
  initLibroReclamaciones();
  for (const [fId, bId, sId, rId, lsKey, tipo] of FORMS) {
    const form = document.getElementById(fId);
    const box = document.getElementById(bId);
    const btn = document.getElementById(sId);
    if (!form || !box || form.dataset.bound === '1') continue;
    form.dataset.bound = '1';

    document.getElementById(rId)?.addEventListener('click', () => {
      form.reset();
      box.classList.remove('is-visible');
      form.style.display = 'grid';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (btn) btn.disabled = true;
      const entry = { ...Object.fromEntries(new FormData(form).entries()), fecha: new Date().toISOString() };
      guardarLs(lsKey, entry);
      await enviarCorreoSiExiste(tipo, entry);
      form.style.display = 'none';
      box.classList.add('is-visible');
      if (btn) btn.disabled = false;
    });
  }
}

export const init = initAcercas;
initAcercas();
