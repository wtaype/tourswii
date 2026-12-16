// src/core/widev/vivo.js
// Engine declarativo universal 0ms ([data-wi*] + BroadcastChannel)
// 100% agnóstico · 0 imports externos · Reutilizable en cualquier proyecto

export function leerRuta(obj, ruta = '', alias = {}) {
  const [top, ...rest] = String(ruta || '').trim().split('.');
  if (!top) return undefined;
  let cur = Object.prototype.hasOwnProperty.call(alias, top) ? alias[top] : obj?.[top];
  for (const k of rest) cur = cur?.[k];
  return cur;
}

export function pintarVivo(datos, { scope = '', raiz = typeof document !== 'undefined' ? document : null, alias = {}, filtros = {}, onDespues } = {}) {
  if (!datos || !raiz) return;
  const host = scope ? (raiz.querySelector(`[data-wi-scope="${scope}"]`) || raiz) : raiz;

  const resolver = (expr, el) => {
    const [pathRaw = '', pipe = ''] = String(expr || '').split('|');
    const neg = pathRaw.startsWith('!');
    const path = neg ? pathRaw.slice(1) : pathRaw;
    const valRaw = leerRuta(datos, path, { ...alias, el: el?.dataset || {} });
    const val = neg ? !valRaw : valRaw;
    return pipe && typeof filtros[pipe] === 'function' ? filtros[pipe](val, datos, el) : val;
  };

  host.querySelectorAll('[data-wi], [data-wi-tpl]').forEach((el) => {
    const tpl = el.getAttribute('data-wi-tpl');
    const val = tpl
      ? tpl.replace(/\{([^}]+)\}/g, (_, k) => resolver(k, el) ?? '')
      : resolver(el.getAttribute('data-wi'), el);
    if (val !== undefined && val !== null) el.textContent = String(val);
  });

  [
    ['data-wi-src', (el, v) => { if (v) { el.src = String(v); if (el.hasAttribute('data-src')) el.dataset.src = String(v); } }],
    ['data-wi-cls', (el, v) => { if (v) el.className = String(v); }],
    ['data-wi-show', (el, v) => { const show = Boolean(v); el.hidden = !show; el.style.display = show ? '' : 'none'; }]
  ].forEach(([attr, aplicar]) => {
    host.querySelectorAll(`[${attr}]`).forEach((el) => aplicar(el, resolver(el.getAttribute(attr), el)));
  });

  host.querySelectorAll('[data-wi-attr]').forEach((el) => {
    String(el.getAttribute('data-wi-attr') || '').split(',').forEach((par) => {
      const idx = par.indexOf(':');
      if (idx <= 0) return;
      const attr = par.slice(0, idx).trim();
      const v = resolver(par.slice(idx + 1).trim(), el);
      if (attr && v !== undefined && v !== null) el.setAttribute(attr, String(v));
    });
  });

  onDespues?.(datos);
}

export function emitirVivo(canal, clave, datos) {
  if (typeof BroadcastChannel === 'undefined' || !canal) return;
  try {
    const bc = new BroadcastChannel(canal);
    bc.postMessage({ clave, datos });
    bc.close();
  } catch {}
}

export function escucharVivo(canal, handlers = {}) {
  if (typeof BroadcastChannel === 'undefined' || !canal) return () => {};
  try {
    const bc = new BroadcastChannel(canal);
    bc.onmessage = (e) => {
      const clave = e?.data?.clave;
      if (clave && typeof handlers[clave] === 'function') handlers[clave](e.data.datos);
    };
    return () => bc.close();
  } catch {
    return () => {};
  }
}

export default { leerRuta, pintarVivo, emitirVivo, escucharVivo };
