// worker.js — Cloudflare Worker Edge API (D1 Sessions 2026 + App Check + Edge Cache ETag + R2 MEDIA + AI/Deploy Proxy)
import { leerTourswiiD1, guardarTourswiiD1, autoSembrarTourswii } from './src/semillas/tablas/tablas.js';

const AUTH_JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const APPCHECK_JWKS_URL = 'https://firebaseappcheck.googleapis.com/v1beta/jwks';
const ROLES_VALIDOS = new Set(['personal', 'gestor', 'admin']);
const ESTADOS_REV = new Set(['pendiente', 'aprobada', 'rechazada']);
const REV_CACHE_CC = 'public, max-age=300, stale-while-revalidate=600';
const PUB_CACHE_CC = 'public, max-age=0, s-maxage=300, stale-while-revalidate=600';
const MEDIA_CACHE_CC = 'public, max-age=31536000, immutable';
const MIME_MEDIA_OK = new Set(['image/webp', 'image/jpeg', 'image/png', 'image/avif', 'image/gif', 'image/svg+xml']);
const MAX_MEDIA_BYTES = 6 * 1024 * 1024;
const MODELOS_GEMINI = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-4-hydrogen', 'gemini-3-flash', 'gemini-3.5-flash-lite'];
const LOCALES_VALIDOS = ['es', 'en', 'pt', 'fr', 'de', 'nl', 'it', 'ja', 'zh', 'ko'];

const _jwksStores = new Map();
const _rolCache = new Map();

const cleanMediaKey = (raw = '') =>
  String(raw || '').replace(/^\/+/, '').replace(/\.\.+/g, '').replace(/[^a-zA-Z0-9/_.-]/g, '-').slice(0, 140);

const getEdgeCache = () => (typeof caches !== 'undefined' && caches?.default ? caches.default : null);
const getDb = (request, env) => (env.DB?.withSession ? env.DB.withSession(request.headers.get('x-d1-bookmark') || undefined) : env.DB);

const json = (data, status = 200, extraHeaders = {}, db = null) => {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders };
  const bm = db?.getBookmark?.();
  if (bm) headers['x-d1-bookmark'] = bm;
  return new Response(JSON.stringify(data), { status, headers });
};

const b64uToBytes = (str = '') => {
  const pad = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  return Uint8Array.from(atob(pad), (c) => c.charCodeAt(0));
};

async function sha256Hex(txt = '') {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

async function getJwkKey(jwksUrl, kid) {
  const now = Date.now();
  let store = _jwksStores.get(jwksUrl);
  if (!store) {
    store = { exp: 0, keys: [], crypto: new Map() };
    _jwksStores.set(jwksUrl, store);
  }
  const hit = store.crypto.get(kid);
  if (hit && now < hit.exp) return hit.key;

  if (!store.keys.length || now >= store.exp) {
    const res = await fetch(jwksUrl);
    if (!res.ok) throw new Error('No se pudo obtener JWKS');
    const maxAge = Number(res.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] || 300);
    const body = await res.json();
    store.keys = body.keys || [];
    store.exp = now + maxAge * 1000;
  }

  const jwk = store.keys.find((k) => k.kid === kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  store.crypto.set(kid, { key, exp: store.exp });
  return key;
}

async function verificarJwtRS256(token, jwksUrl, validarClaims) {
  const partes = String(token || '').split('.');
  if (partes.length !== 3) return null;
  const [hB64, pB64, sB64] = partes;
  const header = JSON.parse(new TextDecoder().decode(b64uToBytes(hB64)));
  const payload = JSON.parse(new TextDecoder().decode(b64uToBytes(pB64)));
  const nowSec = Math.floor(Date.now() / 1000);
  if (header.alg !== 'RS256' || !header.kid || Number(payload.exp || 0) <= nowSec) return null;
  if (!validarClaims(payload)) return null;

  const pubKey = await getJwkKey(jwksUrl, header.kid);
  if (!pubKey) return null;
  const okSig = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pubKey, b64uToBytes(sB64), new TextEncoder().encode(`${hB64}.${pB64}`));
  return okSig ? payload : null;
}

async function verificarGestorFirebase(request, env) {
  const projectId = env.FIREBASE_PROJECT_ID || 'tourswii';
  const projectNumber = String(env.FIREBASE_PROJECT_NUMBER || '357793021260').trim();
  const authHdr = request.headers.get('Authorization') || '';
  const token = authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : '';
  if (!token) return { error: 'No autorizado', status: 401 };

  const payload = await verificarJwtRS256(token, AUTH_JWKS_URL, (p) =>
    p.aud === projectId && p.iss === `https://securetoken.google.com/${projectId}` && Boolean(p.sub)
  ).catch(() => null);
  if (!payload) return { error: 'Token Firebase inválido o expirado', status: 401 };

  const appCheckHdr = (request.headers.get('X-Firebase-AppCheck') || '').trim();
  if (appCheckHdr) {
    const acOk = await verificarJwtRS256(appCheckHdr, APPCHECK_JWKS_URL, (p) => {
      const aud = Array.isArray(p.aud) ? p.aud : [p.aud];
      return aud.includes(`projects/${projectNumber}`) && String(p.iss || '').endsWith(`/${projectNumber}`);
    }).catch(() => null);
    if (!acOk) return { error: 'App Check inválido', status: 403 };
  } else if (String(env.APP_CHECK_ENFORCED || '') === 'true') {
    return { error: 'Falta cabecera X-Firebase-AppCheck', status: 403 };
  }

  const now = Date.now();
  const rolHit = _rolCache.get(payload.sub);
  if (rolHit && now < rolHit.exp) {
    return ROLES_VALIDOS.has(rolHit.rol) ? { uid: payload.sub, rol: rolHit.rol } : { error: 'Sin permisos de gestor', status: 403 };
  }

  const fsUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/smiles/${encodeURIComponent(payload.sub)}`;
  const fsHdrs = { Authorization: `Bearer ${token}`, ...(appCheckHdr ? { 'X-Firebase-AppCheck': appCheckHdr } : {}) };
  const fsRes = await fetch(fsUrl, { headers: fsHdrs });
  if (!fsRes.ok) return { error: 'No se pudo verificar rol en Firestore', status: 401 };
  const doc = await fsRes.json();
  const rol = String(doc?.fields?.rol?.stringValue || '').toLowerCase();
  if (_rolCache.size > 50) _rolCache.clear();
  _rolCache.set(payload.sub, { rol, exp: now + 60_000 });
  return ROLES_VALIDOS.has(rol) ? { uid: payload.sub, rol } : { error: 'Sin permisos de gestor', status: 403 };
}

const buildRevCacheReq = (origin, slug = '') =>
  new Request(slug ? `${origin}/api/reviews?slug=${encodeURIComponent(slug)}` : `${origin}/api/reviews`, { method: 'GET' });

async function purgeRevCache(origin, slug = '') {
  const cache = getEdgeCache();
  if (!cache || !origin) return;
  const tasks = [cache.delete(buildRevCacheReq(origin))];
  if (slug) tasks.push(cache.delete(buildRevCacheReq(origin, slug)));
  await Promise.allSettled(tasks);
}

async function purgeTourswiiCache(origin) {
  const cache = getEdgeCache();
  if (!cache || !origin) return;
  const reqs = [
    new Request(`${origin}/api/public/tourswii`, { method: 'GET' }),
    ...LOCALES_VALIDOS.map((l) => new Request(`${origin}/api/public/tourswii?lang=${l}`, { method: 'GET' }))
  ];
  await Promise.allSettled(reqs.map((r) => cache.delete(r)));
}

async function handlePublicTourswii(request, env, url, ctx) {
  if (request.method !== 'GET') return json({ ok: false, error: 'Método no permitido' }, 405);
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);

  const lang = (url.searchParams.get('lang') || '').trim().toLowerCase();
  const fresh = url.searchParams.get('fresh') === '1';
  const cache = getEdgeCache();
  const cacheReq = cache ? new Request(lang ? `${url.origin}/api/public/tourswii?lang=${encodeURIComponent(lang)}` : `${url.origin}/api/public/tourswii`, { method: 'GET' }) : null;

  if (cache && cacheReq && !fresh) {
    const hit = await cache.match(cacheReq);
    if (hit) {
      const etag = hit.headers.get('ETag');
      if (etag && request.headers.get('If-None-Match') === etag) {
        return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': PUB_CACHE_CC, 'X-TW-Cache': 'HIT' } });
      }
      const res = new Response(hit.body, hit);
      res.headers.set('X-TW-Cache', 'HIT');
      return res;
    }
  }

  const db = getDb(request, env);
  const [{ datos, enD1, actualizado }, revRes] = await Promise.all([
    leerTourswiiD1(db, lang),
    db.prepare(`SELECT tour_slug, COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS promedio FROM tour_reviews WHERE estado = 'aprobada' GROUP BY tour_slug`).all().catch(() => ({ results: [] }))
  ]);

  const reviewsResumen = {};
  (revRes?.results || []).forEach((r) => {
    reviewsResumen[r.tour_slug] = { total: Number(r.total || 0), promedio: Number(r.promedio || 0) };
  });

  const etag = `W/"tw-${actualizado || 'seed'}"`;
  if (!fresh && request.headers.get('If-None-Match') === etag) {
    return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': PUB_CACHE_CC, 'X-TW-Cache': 'MISS' } });
  }

  const out = json({ ok: true, tourswii: datos, enD1, reviewsResumen, actualizado }, 200, {
    'Cache-Control': fresh ? 'no-store' : PUB_CACHE_CC,
    ETag: etag,
    'X-TW-Cache': fresh ? 'BYPASS' : 'MISS'
  }, db);

  if (cache && cacheReq && !fresh) {
    const saveTask = cache.put(cacheReq, out.clone());
    if (ctx?.waitUntil) ctx.waitUntil(saveTask);
    else await saveTask;
  }
  return out;
}

async function handleGestorApp(request, env, url) {
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);
  const auth = await verificarGestorFirebase(request, env);
  if (auth?.error) return json({ ok: false, error: auth.error }, auth.status);
  const db = getDb(request, env);

  if (request.method === 'GET') {
    const res = await leerTourswiiD1(db);
    return json({ ok: true, datos: res.datos, enD1: res.enD1, actualizado: res.actualizado }, 200, {}, db);
  }

  if (request.method === 'POST') {
    const body = await request.json().catch(() => null);
    const payload = body?.datos && typeof body.datos === 'object' ? body.datos : body;
    if (!payload || typeof payload !== 'object') return json({ ok: false, error: 'JSON inválido' }, 400);

    const saved = await guardarTourswiiD1(db, payload, { userId: auth.uid });
    await purgeTourswiiCache(url.origin);
    return json({ ok: true, datos: saved.datos, actualizado: saved.actualizado, filas: saved.filas }, 200, {}, db);
  }

  return json({ ok: false, error: 'Método no permitido' }, 405);
}

async function handleGestorSembrar(request, env, url) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido' }, 405);
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);
  const auth = await verificarGestorFirebase(request, env);
  if (auth?.error) return json({ ok: false, error: auth.error }, auth.status);

  const db = getDb(request, env);
  const seeded = await autoSembrarTourswii(db, auth.uid);
  await purgeTourswiiCache(url.origin);
  return json({ ok: true, recurso: 'tourswii', filas: seeded.filas, actualizado: seeded.actualizado }, 200, {}, db);
}

async function handleAiProxy(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido' }, 405);
  const auth = await verificarGestorFirebase(request, env);
  if (auth?.error) return json({ ok: false, error: auth.error }, auth.status);

  const apiKey = String(env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return json({ ok: false, error: 'Secret GEMINI_API_KEY no configurado en Cloudflare Worker.' }, 503);

  const body = await request.json().catch(() => null);
  const prompt = String(body?.prompt || '').trim();
  if (!prompt) return json({ ok: false, error: 'El prompt enviado a Gemini no puede estar vacío.' }, 400);

  const generationConfig = {
    temperature: 0.2,
    responseMimeType: String(body?.responseMimeType || 'text/plain'),
    ...(body?.responseSchema ? { responseSchema: body.responseSchema } : {}),
    ...(body?.thinkingLevel ? { thinkingConfig: { thinkingLevel: body.thinkingLevel } } : {})
  };
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig,
    ...(String(body?.systemInstruction || '').trim() ? { systemInstruction: { parts: [{ text: String(body.systemInstruction).trim() }] } } : {})
  };

  let ultimoError = '';
  for (const modelo of MODELOS_GEMINI) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`;
    const runFetch = (p) => fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body: JSON.stringify(p) });

    let res = await runFetch(payload);
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      const msg = errJson?.error?.message || res.statusText || `HTTP ${res.status}`;
      if (res.status === 400 && payload.generationConfig.thinkingConfig && /thinking|budget|level/i.test(msg)) {
        const { thinkingConfig: _, ...genNoThink } = payload.generationConfig;
        res = await runFetch({ ...payload, generationConfig: genNoThink });
      }
      if (!res.ok) {
        if (res.status === 401 || res.status === 403 || /api_key_invalid|api key not valid/i.test(msg)) {
          return json({ ok: false, error: `GEMINI_API_KEY inválida o sin permisos (HTTP ${res.status}).` }, 401);
        }
        ultimoError = `${modelo}: ${msg}`;
        continue;
      }
    }

    const data = await res.json().catch(() => ({}));
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (text) return json({ ok: true, modelo, text });
    ultimoError = `${modelo}: sin contenido válido`;
  }

  return json({ ok: false, error: `Todos los modelos Gemini fallaron (${ultimoError || 'sin respuesta'}).` }, 502);
}

async function handleGestorRedeploy(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido' }, 405);
  const auth = await verificarGestorFirebase(request, env);
  if (auth?.error) return json({ ok: false, error: auth.error }, auth.status);

  const hook = String(env.DEPLOY_HOOK_URL || '').trim();
  if (!hook) return json({ ok: false, error: 'Secret DEPLOY_HOOK_URL no configurado en Cloudflare Worker.' }, 503);

  const res = await fetch(hook, { method: 'POST' });
  if (!res.ok) return json({ ok: false, error: `Cloudflare Build Hook respondió HTTP ${res.status}` }, 502);
  return json({ ok: true });
}

async function handlePublicReviews(request, env, url, ctx) {
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);
  const db = getDb(request, env);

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
      const { results } = await db.prepare(
        `SELECT tour_slug, COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS promedio
         FROM tour_reviews WHERE estado = 'aprobada' GROUP BY tour_slug`
      ).all();
      const resumen = {};
      (results || []).forEach((r) => {
        resumen[r.tour_slug] = { total: Number(r.total || 0), promedio: Number(r.promedio || 0) };
      });
      payloadData = { ok: true, resumen };
    } else {
      const [statsBatch, listBatch] = await db.batch([
        db.prepare(
          `SELECT COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS promedio,
                  SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) AS s5,
                  SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) AS s4,
                  SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) AS s3,
                  SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) AS s2,
                  SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) AS s1
           FROM tour_reviews WHERE tour_slug = ? AND estado = 'aprobada'`
        ).bind(slug),
        db.prepare(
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
        desglose: { 5: Number(stats.s5 || 0), 4: Number(stats.s4 || 0), 3: Number(stats.s3 || 0), 2: Number(stats.s2 || 0), 1: Number(stats.s1 || 0) },
        reviews: listBatch?.results || []
      };
    }

    const fresh = json(payloadData, 200, { 'Cache-Control': REV_CACHE_CC, 'X-Rev-Cache': 'MISS' }, db);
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
    if (String(body.website || '').trim()) return json({ ok: true, id: 0 }, 201);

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
    const res = await db.prepare(
      `INSERT INTO tour_reviews (tour_slug, autor_nombre, autor_pais, autor_email, rating, comentario, estado, ip_hash)
       SELECT ?, ?, ?, ?, ?, ?, 'pendiente', ?
       WHERE NOT EXISTS (
         SELECT 1 FROM tour_reviews WHERE tour_slug = ? AND ip_hash = ? AND creado >= datetime('now', '-10 minutes')
       )`
    ).bind(slug, nombre, pais, email, rating, comentario, ipHash, slug, ipHash).run();

    if (!res?.meta?.changes) return json({ ok: false, error: 'Ya enviaste una reseña reciente. Espera unos minutos antes de enviar otra.' }, 429);
    return json({ ok: true, id: res?.meta?.last_row_id || 0 }, 201, {}, db);
  }

  return json({ ok: false, error: 'Método no permitido' }, 405);
}

async function handleGestorReviews(request, env, url) {
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);
  const auth = await verificarGestorFirebase(request, env);
  if (auth?.error) return json({ ok: false, error: auth.error }, auth.status);
  const db = getDb(request, env);

  if (request.method === 'GET') {
    const estado = (url.searchParams.get('estado') || 'todas').trim().toLowerCase();
    const hasEstado = ESTADOS_REV.has(estado);
    const stmtList = db.prepare(
      `SELECT id, tour_slug, autor_nombre, autor_pais, autor_email, rating, comentario,
              respuesta_gestor, respondido, verificada, estado, creado, actualizado
       FROM tour_reviews ${hasEstado ? 'WHERE estado = ?' : ''}
       ORDER BY CASE estado WHEN 'pendiente' THEN 0 WHEN 'aprobada' THEN 1 ELSE 2 END, id DESC LIMIT 200`
    );
    const stmtCnt = db.prepare(`SELECT estado, COUNT(*) AS q FROM tour_reviews GROUP BY estado`);
    const [listBatch, cntBatch] = await db.batch([hasEstado ? stmtList.bind(estado) : stmtList, stmtCnt]);

    const conteo = { pendiente: 0, aprobada: 0, rechazada: 0, todas: 0 };
    (cntBatch?.results || []).forEach((r) => {
      if (r.estado in conteo) conteo[r.estado] = Number(r.q || 0);
      conteo.todas += Number(r.q || 0);
    });
    return json({ ok: true, reviews: listBatch?.results || [], conteo }, 200, {}, db);
  }

  if (request.method === 'POST') {
    const body = await request.json().catch(() => null);
    const id = Number(body?.id || 0);
    const accion = String(body?.accion || '').trim().toLowerCase();
    if (!id || !accion) return json({ ok: false, error: 'Parámetros inválidos' }, 400);

    if (accion === 'eliminar') {
      const row = await db.prepare(`DELETE FROM tour_reviews WHERE id = ? RETURNING tour_slug`).bind(id).first();
      await purgeRevCache(url.origin, row?.tour_slug || '');
      return json({ ok: true }, 200, {}, db);
    }
    if (accion === 'aprobar' || accion === 'declinar') {
      const next = accion === 'aprobar' ? 'aprobada' : 'rechazada';
      const row = await db.prepare(`UPDATE tour_reviews SET estado = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ? RETURNING tour_slug`).bind(next, id).first();
      await purgeRevCache(url.origin, row?.tour_slug || '');
      return json({ ok: true, estado: next }, 200, {}, db);
    }
    if (accion === 'verificar') {
      const val = body?.verificada ? 1 : 0;
      const row = await db.prepare(`UPDATE tour_reviews SET verificada = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ? RETURNING tour_slug`).bind(val, id).first();
      await purgeRevCache(url.origin, row?.tour_slug || '');
      return json({ ok: true, verificada: val }, 200, {}, db);
    }
    if (accion === 'responder') {
      const resp = String(body?.respuesta || '').trim().slice(0, 800);
      const fecha = resp ? new Date().toISOString() : '';
      const row = await db.prepare(`UPDATE tour_reviews SET respuesta_gestor = ?, respondido = ?, actualizado = CURRENT_TIMESTAMP WHERE id = ? RETURNING tour_slug`).bind(resp, fecha, id).first();
      await purgeRevCache(url.origin, row?.tour_slug || '');
      return json({ ok: true, respuesta_gestor: resp, respondido: fecha }, 200, {}, db);
    }
    return json({ ok: false, error: 'Acción no válida' }, 400);
  }

  return json({ ok: false, error: 'Método no permitido' }, 405);
}

async function handlePublicMedia(request, env, url, ctx) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method Not Allowed', { status: 405 });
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
  const auth = await verificarGestorFirebase(request, env);
  if (auth?.error) return json({ ok: false, error: auth.error }, auth.status);

  if (request.method === 'GET') {
    const prefix = cleanMediaKey(url.searchParams.get('prefix') || '');
    const list = await env.MEDIA.list({ prefix, limit: 200 });
    return json({ ok: true, objetos: (list.objects || []).map((o) => ({ key: o.key, url: `/media/${o.key}`, size: o.size, uploaded: o.uploaded })) });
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

    await env.MEDIA.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: mime, cacheControl: MEDIA_CACHE_CC } });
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
    if (url.pathname === '/api/public/tourswii') return handlePublicTourswii(request, env, url, ctx);
    if (url.pathname === '/api/reviews') return handlePublicReviews(request, env, url, ctx);
    if (url.pathname === '/api/ai') return handleAiProxy(request, env);
    if (url.pathname === '/api/gestor/app') return handleGestorApp(request, env, url);
    if (url.pathname === '/api/gestor/sembrar') return handleGestorSembrar(request, env, url);
    if (url.pathname === '/api/gestor/redeploy') return handleGestorRedeploy(request, env);
    if (url.pathname === '/api/gestor/reviews') return handleGestorReviews(request, env, url);
    if (url.pathname === '/api/gestor/media') return handleGestorMedia(request, env, url);
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  }
};
