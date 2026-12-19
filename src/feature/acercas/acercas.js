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

async function enviarCorreoSiExiste(tipo, entry) {
  if (!import.meta.env.PUBLIC_CORREO_WORKER) return;
  const hdrs = await agregarAppCheck({ 'Content-Type': 'application/json' }).catch(() => ({ 'Content-Type': 'application/json' }));
  await fetch(CORREO_API, {
    method: 'POST',
    headers: hdrs,
    body: JSON.stringify({ tipo, app, ...entry, origen: location.host })
  }).catch(() => {});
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
  let actual = 1;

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
    guardarLs('tw_reclamos_msgs', entry);
    await enviarCorreoSiExiste('reclamo', entry);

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

  document.getElementById('recPrint')?.addEventListener('click', () => window.print());
  document.getElementById('recReset')?.addEventListener('click', () => {
    form.reset();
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
