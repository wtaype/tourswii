// worker.js — Cloudflare Worker Edge API (D1 Reseñas) + Static Assets (./dist)
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const ROLES_VALIDOS = new Set(['personal', 'gestor', 'admin']);
const ESTADOS_REV = new Set(['pendiente', 'aprobada', 'rechazada']);
let _jwksCache = { exp: 0, keys: [] };

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });

const b64uToBytes = (str = '') => {
  const pad = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  return Uint8Array.from(atob(pad), (c) => c.charCodeAt(0));
};

async function sha256Hex(txt = '') {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

async function getGoogleJwks() {
  const now = Date.now();
  if (_jwksCache.keys.length && now < _jwksCache.exp) return _jwksCache.keys;
  const res = await fetch(JWKS_URL);
  if (!res.ok) throw new Error('No se pudo obtener JWKS de Google');
  const maxAge = Number(res.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] || 300);
  const body = await res.json();
  _jwksCache = { keys: body.keys || [], exp: now + maxAge * 1000 };
  return _jwksCache.keys;
}

async function verificarGestorFirebase(request, projectId) {
  const authHdr = request.headers.get('Authorization') || '';
  const token = authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : '';
  if (!token) return null;

  const partes = token.split('.');
  if (partes.length !== 3) return null;
  const [hB64, pB64, sB64] = partes;
  const header = JSON.parse(new TextDecoder().decode(b64uToBytes(hB64)));
  const payload = JSON.parse(new TextDecoder().decode(b64uToBytes(pB64)));
  const nowSec = Math.floor(Date.now() / 1000);

  if (
    header.alg !== 'RS256' ||
    !header.kid ||
    payload.aud !== projectId ||
    payload.iss !== `https://securetoken.google.com/${projectId}` ||
    !payload.sub ||
    Number(payload.exp || 0) <= nowSec
  ) {
    return null;
  }

  const keys = await getGoogleJwks();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) return null;

  const pubKey = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const okSig = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pubKey, b64uToBytes(sB64), new TextEncoder().encode(`${hB64}.${pB64}`));
  if (!okSig) return null;

  const fsUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/smiles/${encodeURIComponent(payload.sub)}`;
  const fsRes = await fetch(fsUrl, { headers: { Authorization: `Bearer ${token}` } });
  if (!fsRes.ok) return null;
  const doc = await fsRes.json();
  const rol = String(doc?.fields?.rol?.stringValue || '').toLowerCase();
  return ROLES_VALIDOS.has(rol) ? { uid: payload.sub, rol } : null;
}

async function handlePublicReviews(request, env, url) {
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);

  if (request.method === 'GET') {
    const slug = (url.searchParams.get('slug') || '').trim().toLowerCase();
    if (!slug) {
      const { results } = await env.DB.prepare(
        `SELECT tour_slug, COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS promedio
         FROM tour_reviews WHERE estado = 'aprobada' GROUP BY tour_slug`
      ).all();
      const resumen = {};
      (results || []).forEach((r) => {
        resumen[r.tour_slug] = { total: Number(r.total || 0), promedio: Number(r.promedio || 0) };
      });
      return json({ ok: true, resumen });
    }

    const stats = await env.DB.prepare(
      `SELECT COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS promedio
       FROM tour_reviews WHERE tour_slug = ? AND estado = 'aprobada'`
    ).bind(slug).first();

    const { results } = await env.DB.prepare(
      `SELECT id, tour_slug, autor_nombre, autor_pais, rating, comentario,
              respuesta_gestor, respondido, verificada, creado, actualizado
       FROM tour_reviews
       WHERE tour_slug = ? AND estado = 'aprobada'
       ORDER BY verificada DESC, id DESC LIMIT 50`
    ).bind(slug).all();

    return json({
      ok: true,
      total: Number(stats?.total || 0),
      promedio: Number(stats?.promedio || 0),
      reviews: results || []
    });
  }

  if (request.method === 'POST') {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return json({ ok: false, error: 'JSON inválido' }, 400);
    if (String(body.website || '').trim()) return json({ ok: true, id: 0 }, 201); // honeypot anti-bot

    const slug = String(body.slug || '').trim().toLowerCase().slice(0, 120);
    const nombre = String(body.nombre || '').trim().slice(0, 80);
    const pais = String(body.pais || '').trim().slice(0, 60);
    const email = String(body.email || '').trim().slice(0, 120);
    const rating = Math.round(Number(body.rating || 0));
    const comentario = String(body.comentario || '').trim().slice(0, 1000);

    if (!slug || nombre.length < 2 || comentario.length < 10 || rating < 1 || rating > 5) {
      return json({ ok: false, error: 'Completa nombre, calificación (1-5) y comentario de al menos 10 caracteres.' }, 400);
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    const ipHash = await sha256Hex(`${ip}:${slug}`);
    const reciente = await env.DB.prepare(
      `SELECT 1 AS hit FROM tour_reviews
       WHERE tour_slug = ? AND ip_hash = ? AND creado >= datetime('now', '-10 minutes') LIMIT 1`
    ).bind(slug, ipHash).first();
    if (reciente?.hit) {
      return json({ ok: false, error: 'Ya enviaste una reseña reciente. Espera unos minutos antes de enviar otra.' }, 429);
    }

    const res = await env.DB.prepare(
      `INSERT INTO tour_reviews (tour_slug, autor_nombre, autor_pais, autor_email, rating, comentario, estado, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, 'pendiente', ?)`
    ).bind(slug, nombre, pais, email, rating, comentario, ipHash).run();

    return json({ ok: true, id: res?.meta?.last_row_id || 0 }, 201);
  }

  return json({ ok: false, error: 'Método no permitido' }, 405);
}

async function handleGestorReviews(request, env, url) {
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);
  const projectId = env.FIREBASE_PROJECT_ID || 'tourswii';
  const gestor = await verificarGestorFirebase(request, projectId).catch(() => null);
  if (!gestor) return json({ ok: false, error: 'No autorizado' }, 401);

  if (request.method === 'GET') {
    const estado = (url.searchParams.get('estado') || 'todas').trim().toLowerCase();
    const filtroSql = ESTADOS_REV.has(estado) ? 'WHERE estado = ?' : '';
    const stmt = env.DB.prepare(
      `SELECT id, tour_slug, autor_nombre, autor_pais, autor_email, rating, comentario,
              respuesta_gestor, respondido, verificada, estado, creado, actualizado
       FROM tour_reviews ${filtroSql}
       ORDER BY CASE estado WHEN 'pendiente' THEN 0 WHEN 'aprobada' THEN 1 ELSE 2 END, id DESC LIMIT 200`
    );
    const { results } = ESTADOS_REV.has(estado) ? await stmt.bind(estado).all() : await stmt.all();

    const { results: cntRows } = await env.DB.prepare(
      `SELECT estado, COUNT(*) AS q FROM tour_reviews GROUP BY estado`
    ).all();
    const conteo = { pendiente: 0, aprobada: 0, rechazada: 0, todas: 0 };
    (cntRows || []).forEach((r) => {
      if (r.estado in conteo) conteo[r.estado] = Number(r.q || 0);
      conteo.todas += Number(r.q || 0);
    });

    return json({ ok: true, reviews: results || [], conteo });
  }

  if (request.method === 'POST') {
    const body = await request.json().catch(() => null);
    const id = Number(body?.id || 0);
    const accion = String(body?.accion || '').trim().toLowerCase();
    if (!id || !accion) return json({ ok: false, error: 'Parámetros inválidos' }, 400);

    if (accion === 'eliminar') {
      await env.DB.prepare(`DELETE FROM tour_reviews WHERE id = ?`).bind(id).run();
      return json({ ok: true });
    }
    if (accion === 'aprobar' || accion === 'declinar') {
      const next = accion === 'aprobar' ? 'aprobada' : 'rechazada';
      await env.DB.prepare(`UPDATE tour_reviews SET estado = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ?`).bind(next, id).run();
      return json({ ok: true, estado: next });
    }
    if (accion === 'verificar') {
      const val = body?.verificada ? 1 : 0;
      await env.DB.prepare(`UPDATE tour_reviews SET verificada = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ?`).bind(val, id).run();
      return json({ ok: true, verificada: val });
    }
    if (accion === 'responder') {
      const resp = String(body?.respuesta || '').trim().slice(0, 800);
      const fecha = resp ? new Date().toISOString() : '';
      await env.DB.prepare(
        `UPDATE tour_reviews SET respuesta_gestor = ?, respondido = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ?`
      ).bind(resp, fecha, id).run();
      return json({ ok: true, respuesta_gestor: resp, respondido: fecha });
    }

    return json({ ok: false, error: 'Acción no válida' }, 400);
  }

  return json({ ok: false, error: 'Método no permitido' }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/reviews') return handlePublicReviews(request, env, url);
    if (url.pathname === '/api/gestor/reviews') return handleGestorReviews(request, env, url);
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  }
};
