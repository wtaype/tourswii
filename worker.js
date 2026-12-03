// worker.js — Cloudflare Worker Edge API (D1 Reseñas + Edge Cache) + Static Assets (./dist)
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const ROLES_VALIDOS = new Set(['personal', 'gestor', 'admin']);
const ESTADOS_REV = new Set(['pendiente', 'aprobada', 'rechazada']);
const REV_CACHE_CC = 'public, max-age=300, stale-while-revalidate=600';
const MEDIA_CACHE_CC = 'public, max-age=31536000, immutable';
const MIME_MEDIA_OK = new Set(['image/webp', 'image/jpeg', 'image/png', 'image/avif', 'image/gif', 'image/svg+xml']);
const MAX_MEDIA_BYTES = 6 * 1024 * 1024;
const cleanMediaKey = (raw = '') =>
  String(raw || '').replace(/^\/+/, '').replace(/\.\.+/g, '').replace(/[^a-zA-Z0-9/_.-]/g, '-').slice(0, 140);

let _jwksCache = { exp: 0, keys: [] };
const _cryptoKeyCache = new Map();
const _rolCache = new Map();

const json = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });

const getEdgeCache = () => (typeof caches !== 'undefined' && caches?.default ? caches.default : null);

const buildRevCacheReq = (origin, slug = '') =>
  new Request(slug ? `${origin}/api/reviews?slug=${encodeURIComponent(slug)}` : `${origin}/api/reviews`, { method: 'GET' });

async function purgeRevCache(origin, slug = '') {
  const cache = getEdgeCache();
  if (!cache || !origin) return;
  const tasks = [cache.delete(buildRevCacheReq(origin))];
  if (slug) tasks.push(cache.delete(buildRevCacheReq(origin, slug)));
  await Promise.allSettled(tasks);
}

const b64uToBytes = (str = '') => {
  const pad = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  return Uint8Array.from(atob(pad), (c) => c.charCodeAt(0));
};

async function sha256Hex(txt = '') {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

async function getGoogleCryptoKey(kid) {
  const now = Date.now();
  const cached = _cryptoKeyCache.get(kid);
  if (cached && now < cached.exp) return cached.key;

  if (!_jwksCache.keys.length || now >= _jwksCache.exp) {
    const res = await fetch(JWKS_URL);
    if (!res.ok) throw new Error('No se pudo obtener JWKS de Google');
    const maxAge = Number(res.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] || 300);
    const body = await res.json();
    _jwksCache = { keys: body.keys || [], exp: now + maxAge * 1000 };
  }

  const jwk = _jwksCache.keys.find((k) => k.kid === kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  _cryptoKeyCache.set(kid, { key, exp: _jwksCache.exp });
  return key;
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

  const pubKey = await getGoogleCryptoKey(header.kid);
  if (!pubKey) return null;

  const okSig = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pubKey, b64uToBytes(sB64), new TextEncoder().encode(`${hB64}.${pB64}`));
  if (!okSig) return null;

  const now = Date.now();
  const rolHit = _rolCache.get(payload.sub);
  if (rolHit && now < rolHit.exp) {
    return ROLES_VALIDOS.has(rolHit.rol) ? { uid: payload.sub, rol: rolHit.rol } : null;
  }

  const fsUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/smiles/${encodeURIComponent(payload.sub)}`;
  const fsRes = await fetch(fsUrl, { headers: { Authorization: `Bearer ${token}` } });
  if (!fsRes.ok) return null;
  const doc = await fsRes.json();
  const rol = String(doc?.fields?.rol?.stringValue || '').toLowerCase();
  if (_rolCache.size > 50) _rolCache.clear();
  _rolCache.set(payload.sub, { rol, exp: now + 60_000 });
  return ROLES_VALIDOS.has(rol) ? { uid: payload.sub, rol } : null;
}

async function handlePublicReviews(request, env, url, ctx) {
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);

  if (request.method === 'GET') {
    const slug = (url.searchParams.get('slug') || '').trim().toLowerCase();
    const cache = getEdgeCache();
    const cacheKey = cache ? buildRevCacheReq(url.origin, slug) : null;

    if (cache && cacheKey) {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const res = new Response(hit.body, hit);
        res.headers.set('X-Rev-Cache', 'HIT');
        return res;
      }
    }

    let payloadData;
    if (!slug) {
      const { results } = await env.DB.prepare(
        `SELECT tour_slug, COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS promedio
         FROM tour_reviews WHERE estado = 'aprobada' GROUP BY tour_slug`
      ).all();
      const resumen = {};
      (results || []).forEach((r) => {
        resumen[r.tour_slug] = { total: Number(r.total || 0), promedio: Number(r.promedio || 0) };
      });
      payloadData = { ok: true, resumen };
    } else {
      const [statsBatch, listBatch] = await env.DB.batch([
        env.DB.prepare(
          `SELECT COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS promedio,
                  SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) AS s5,
                  SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) AS s4,
                  SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) AS s3,
                  SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) AS s2,
                  SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) AS s1
           FROM tour_reviews WHERE tour_slug = ? AND estado = 'aprobada'`
        ).bind(slug),
        env.DB.prepare(
          `SELECT id, tour_slug, autor_nombre, autor_pais, rating, comentario,
                  respuesta_gestor, respondido, verificada, creado, actualizado,
                  ROW_NUMBER() OVER (ORDER BY id ASC) AS rev_num
           FROM tour_reviews
           WHERE tour_slug = ? AND estado = 'aprobada'
           ORDER BY verificada DESC, id DESC LIMIT 80`
        ).bind(slug)
      ]);

      const stats = statsBatch?.results?.[0] || {};
      payloadData = {
        ok: true,
        total: Number(stats.total || 0),
        promedio: Number(stats.promedio || 0),
        desglose: {
          5: Number(stats.s5 || 0),
          4: Number(stats.s4 || 0),
          3: Number(stats.s3 || 0),
          2: Number(stats.s2 || 0),
          1: Number(stats.s1 || 0)
        },
        reviews: listBatch?.results || []
      };
    }

    const fresh = json(payloadData, 200, {
      'Cache-Control': REV_CACHE_CC,
      'X-Rev-Cache': 'MISS'
    });
    if (cache && cacheKey) {
      const saveTask = cache.put(cacheKey, fresh.clone());
      if (ctx?.waitUntil) ctx.waitUntil(saveTask);
      else await saveTask;
    }
    return fresh;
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

    const res = await env.DB.prepare(
      `INSERT INTO tour_reviews (tour_slug, autor_nombre, autor_pais, autor_email, rating, comentario, estado, ip_hash)
       SELECT ?, ?, ?, ?, ?, ?, 'pendiente', ?
       WHERE NOT EXISTS (
         SELECT 1 FROM tour_reviews
         WHERE tour_slug = ? AND ip_hash = ? AND creado >= datetime('now', '-10 minutes')
       )`
    ).bind(slug, nombre, pais, email, rating, comentario, ipHash, slug, ipHash).run();

    if (!res?.meta?.changes) {
      return json({ ok: false, error: 'Ya enviaste una reseña reciente. Espera unos minutos antes de enviar otra.' }, 429);
    }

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
    const hasEstado = ESTADOS_REV.has(estado);
    const stmtList = env.DB.prepare(
      `SELECT id, tour_slug, autor_nombre, autor_pais, autor_email, rating, comentario,
              respuesta_gestor, respondido, verificada, estado, creado, actualizado
       FROM tour_reviews ${hasEstado ? 'WHERE estado = ?' : ''}
       ORDER BY CASE estado WHEN 'pendiente' THEN 0 WHEN 'aprobada' THEN 1 ELSE 2 END, id DESC LIMIT 200`
    );
    const stmtCnt = env.DB.prepare(`SELECT estado, COUNT(*) AS q FROM tour_reviews GROUP BY estado`);
    const [listBatch, cntBatch] = await env.DB.batch([
      hasEstado ? stmtList.bind(estado) : stmtList,
      stmtCnt
    ]);

    const conteo = { pendiente: 0, aprobada: 0, rechazada: 0, todas: 0 };
    (cntBatch?.results || []).forEach((r) => {
      if (r.estado in conteo) conteo[r.estado] = Number(r.q || 0);
      conteo.todas += Number(r.q || 0);
    });

    return json({ ok: true, reviews: listBatch?.results || [], conteo });
  }

  if (request.method === 'POST') {
    const body = await request.json().catch(() => null);
    const id = Number(body?.id || 0);
    const accion = String(body?.accion || '').trim().toLowerCase();
    if (!id || !accion) return json({ ok: false, error: 'Parámetros inválidos' }, 400);

    if (accion === 'eliminar') {
      const row = await env.DB.prepare(`DELETE FROM tour_reviews WHERE id = ? RETURNING tour_slug`).bind(id).first();
      await purgeRevCache(url.origin, row?.tour_slug || '');
      return json({ ok: true });
    }
    if (accion === 'aprobar' || accion === 'declinar') {
      const next = accion === 'aprobar' ? 'aprobada' : 'rechazada';
      const row = await env.DB.prepare(
        `UPDATE tour_reviews SET estado = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ? RETURNING tour_slug`
      ).bind(next, id).first();
      await purgeRevCache(url.origin, row?.tour_slug || '');
      return json({ ok: true, estado: next });
    }
    if (accion === 'verificar') {
      const val = body?.verificada ? 1 : 0;
      const row = await env.DB.prepare(
        `UPDATE tour_reviews SET verificada = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ? RETURNING tour_slug`
      ).bind(val, id).first();
      await purgeRevCache(url.origin, row?.tour_slug || '');
      return json({ ok: true, verificada: val });
    }
    if (accion === 'responder') {
      const resp = String(body?.respuesta || '').trim().slice(0, 800);
      const fecha = resp ? new Date().toISOString() : '';
      const row = await env.DB.prepare(
        `UPDATE tour_reviews SET respuesta_gestor = ?, respondido = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ? RETURNING tour_slug`
      ).bind(resp, fecha, id).first();
      await purgeRevCache(url.origin, row?.tour_slug || '');
      return json({ ok: true, respuesta_gestor: resp, respondido: fecha });
    }

    return json({ ok: false, error: 'Acción no válida' }, 400);
  }

  return json({ ok: false, error: 'Método no permitido' }, 405);
}

async function handlePublicMedia(request, env, url, ctx) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }
  const key = cleanMediaKey(url.pathname.slice('/media/'.length));
  if (!key || !env.MEDIA) return new Response('Not Found', { status: 404 });

  const cache = getEdgeCache();
  const cacheReq = new Request(`${url.origin}/media/${key}`, { method: 'GET' });
  if (cache) {
    const hit = await cache.match(cacheReq);
    if (hit) return request.method === 'HEAD' ? new Response(null, { status: hit.status, headers: hit.headers }) : hit;
  }

  const obj = await env.MEDIA.get(key);
  if (!obj) return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } });

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  if (!headers.get('content-type')) headers.set('content-type', 'image/webp');
  headers.set('etag', obj.httpEtag);
  headers.set('cache-control', MEDIA_CACHE_CC);

  const res = new Response(request.method === 'HEAD' ? null : obj.body, { status: 200, headers });
  if (cache && request.method === 'GET') ctx?.waitUntil(cache.put(cacheReq, res.clone()));
  return res;
}

async function handleGestorMedia(request, env, url) {
  if (!env.MEDIA) return json({ ok: false, error: 'Bucket R2 MEDIA no configurado' }, 500);
  const projectId = env.FIREBASE_PROJECT_ID || 'tourswii';
  const gestor = await verificarGestorFirebase(request, projectId);
  if (!gestor) return json({ ok: false, error: 'No autorizado' }, 401);

  if (request.method === 'GET') {
    const prefix = cleanMediaKey(url.searchParams.get('prefix') || '');
    const list = await env.MEDIA.list({ prefix, limit: 200 });
    return json({
      ok: true,
      objetos: (list.objects || []).map((o) => ({ key: o.key, url: `/media/${o.key}`, size: o.size, uploaded: o.uploaded }))
    });
  }

  if (request.method === 'POST') {
    const form = await request.formData().catch(() => null);
    const file = form?.get('file');
    if (!(file instanceof Blob)) return json({ ok: false, error: 'Archivo requerido (campo file)' }, 400);
    if (file.size <= 0 || file.size > MAX_MEDIA_BYTES) return json({ ok: false, error: 'Tamaño máximo permitido: 6 MB' }, 400);
    const mime = String(file.type || 'image/webp').toLowerCase();
    if (!MIME_MEDIA_OK.has(mime)) return json({ ok: false, error: 'Solo se permiten imágenes (WebP/PNG/JPG/AVIF)' }, 400);

    const ext = mime.includes('svg') ? 'svg' : mime.includes('png') ? 'png' : mime.includes('jpeg') ? 'jpg' : mime.includes('avif') ? 'avif' : 'webp';
    const rawKey = String(form?.get('key') || '').trim();
    const carpeta = cleanMediaKey(String(form?.get('carpeta') || 'general')) || 'general';
    const baseName = cleanMediaKey(String(form?.get('nombre') || '')).replace(/\//g, '-').slice(0, 48);
    const uid = `${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 6)}`;
    const key = rawKey ? cleanMediaKey(rawKey) : `${carpeta}/${baseName ? `${baseName}-` : ''}${uid}.${ext}`;

    await env.MEDIA.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: mime, cacheControl: MEDIA_CACHE_CC }
    });
    const cache = getEdgeCache();
    if (cache) await cache.delete(new Request(`${url.origin}/media/${key}`, { method: 'GET' }));
    return json({ ok: true, key, url: `/media/${key}`, size: file.size });
  }

  if (request.method === 'DELETE') {
    const key = cleanMediaKey(url.searchParams.get('key') || '');
    if (!key) return json({ ok: false, error: 'Parámetro key requerido' }, 400);
    await env.MEDIA.delete(key);
    const cache = getEdgeCache();
    if (cache) await cache.delete(new Request(`${url.origin}/media/${key}`, { method: 'GET' }));
    return json({ ok: true, key });
  }

  return json({ ok: false, error: 'Método no permitido' }, 405);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/media/')) return handlePublicMedia(request, env, url, ctx);
    if (url.pathname === '/api/reviews') return handlePublicReviews(request, env, url, ctx);
    if (url.pathname === '/api/gestor/reviews') return handleGestorReviews(request, env, url);
    if (url.pathname === '/api/gestor/media') return handleGestorMedia(request, env, url);
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  }
};
