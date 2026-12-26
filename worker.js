// worker.js — Cloudflare Worker Edge API (Auto-Esquema D1 + D1 Sessions 2026 + App Check + Edge Cache ETag + R2 MEDIA + AI/Deploy Proxy)
import {
  prepararBaseD1,
  negocioStmtsRead,
  armarNegocioDesdeFilas,
  leerNegocioD1,
  guardarNegocioD1,
  toursStmtsRead,
  armarToursDesdeFilas,
  leerToursD1,
  guardarTourD1,
  eliminarTourD1,
  guardarAjustesToursD1,
  stmtResumenReviewsD1,
  mapearResumenReviews,
  leerResumenReviewsD1,
  stmtTopReviewsPublicasD1,
  agruparReviewsPublicas,
  leerReviewsTourD1,
  validarLimiteReviewD1,
  clasificarReviewSmart,
  crearReviewD1,
  listarReviewsGestorD1,
  gestionarReviewD1,
  MAX_FOTOS_REVIEW,
  leerBlogsD1,
  stmtBlogsPublicosD1,
  mapearBlogsPublicos,
  leerBlogsPublicosCompletosD1,
  guardarBlogsLoteD1,
  eliminarBlogD1,
  guardarAjustesBlogD1,
  leerGaleriaD1,
  guardarGaleriaLoteD1,
  eliminarImagenD1,
  leerNoticiasD1,
  stmtNoticiasPublicasD1,
  mapearNoticiasPublicas,
  guardarNoticiaD1,
  eliminarNoticiaD1,
  leerMetricaD1,
  actualizarMetricaD1
} from './src/semillas/tablas/tablas.js';

const AUTH_JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const APPCHECK_JWKS_URL = 'https://firebaseappcheck.googleapis.com/v1beta/jwks';
const ROLES_VALIDOS = new Set(['personal', 'gestor', 'admin']);
const REV_CACHE_CC = 'public, max-age=300, stale-while-revalidate=600';
const PUB_CACHE_CC = 'public, max-age=0, s-maxage=300, stale-while-revalidate=600';
const MEDIA_CACHE_CC = 'public, max-age=31536000, immutable';
const MIME_MEDIA_OK = new Set(['image/webp', 'image/jpeg', 'image/png', 'image/avif', 'image/gif', 'image/svg+xml']);
const MIME_REV_IMG = new Set(['image/webp', 'image/jpeg', 'image/png', 'image/avif']);
const MAX_MEDIA_BYTES = 6 * 1024 * 1024;
const MAX_REV_BYTES = 1.5 * 1024 * 1024;
const MODELOS_GEMINI = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-4-hydrogen', 'gemini-3-flash', 'gemini-3.5-flash-lite'];
const LOCALES_VALIDOS = ['es', 'en', 'pt', 'fr', 'de', 'nl', 'it', 'ja', 'zh', 'ko'];

const _jwksStores = new Map();
const _rolCache = new Map();

const cleanMediaKey = (raw = '') =>
  String(raw || '').replace(/^\/+/, '').replace(/\.\.+/g, '').replace(/[^a-zA-Z0-9/_.-]/g, '-').slice(0, 140);

const getEdgeCache = () => (typeof caches !== 'undefined' && caches?.default ? caches.default : null);
const getDb = (request, env) => (env.DB?.withSession ? env.DB.withSession(request.headers.get('x-d1-bookmark') || undefined) : env.DB);

async function getDbLista(request, env, soloTablas = null) {
  await prepararBaseD1(env.DB, soloTablas);
  return getDb(request, env);
}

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

async function validarAppCheckOpcional(request, env) {
  const projectNumber = String(env.FIREBASE_PROJECT_NUMBER || '357793021260').trim();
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
  return { ok: true, appCheckHdr };
}

async function verificarGestorFirebase(request, env) {
  const projectId = env.FIREBASE_PROJECT_ID || 'tourswii';
  const authHdr = request.headers.get('Authorization') || '';
  const token = authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : '';
  if (!token) return { error: 'No autorizado', status: 401 };

  const payload = await verificarJwtRS256(token, AUTH_JWKS_URL, (p) =>
    p.aud === projectId && p.iss === `https://securetoken.google.com/${projectId}` && Boolean(p.sub)
  ).catch(() => null);
  if (!payload) return { error: 'Token Firebase inválido o expirado', status: 401 };

  const ac = await validarAppCheckOpcional(request, env);
  if (ac.error) return ac;
  const appCheckHdr = ac.appCheckHdr;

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

async function conGestor(request, env, handler, { reqDb = false, reqMedia = false, tablas = null } = {}) {
  if (reqDb && !env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);
  if (reqMedia && !env.MEDIA) return json({ ok: false, error: 'Bucket R2 MEDIA no configurado' }, 500);
  const auth = await verificarGestorFirebase(request, env);
  if (auth?.error) return json({ ok: false, error: auth.error }, auth.status);
  return handler({ auth, db: reqDb ? await getDbLista(request, env, tablas) : null });
}

const extDesdeMime = (mime) =>
  mime.includes('svg') ? 'svg' : mime.includes('png') ? 'png' : mime.includes('jpeg') ? 'jpg' : mime.includes('avif') ? 'avif' : 'webp';

function validarArchivoImagen(file, { mimeSet = MIME_MEDIA_OK, maxBytes = MAX_MEDIA_BYTES } = {}) {
  if (!(file instanceof Blob)) return { error: 'Archivo requerido', status: 400 };
  if (file.size <= 0 || file.size > maxBytes) {
    return { error: `Tamaño máximo permitido: ${Math.round((maxBytes / (1024 * 1024)) * 10) / 10} MB`, status: 400 };
  }
  const mime = String(file.type || 'image/webp').toLowerCase();
  if (!mimeSet.has(mime)) return { error: 'Formato de imagen no permitido', status: 400 };
  return { mime, ext: extDesdeMime(mime) };
}

async function purgeEdgePaths(origin, paths = []) {
  const cache = getEdgeCache();
  if (!cache || !origin || !paths.length) return;
  await Promise.allSettled(paths.map((p) => cache.delete(new Request(`${origin}${p}`, { method: 'GET' }))));
}

async function subirMediaR2(env, origin, file, key, opts = {}) {
  const check = validarArchivoImagen(file, opts);
  if (check.error) return check;
  const finalKey = cleanMediaKey(key);
  if (!finalKey) return { error: 'Nombre de archivo inválido', status: 400 };
  await env.MEDIA.put(finalKey, await file.arrayBuffer(), {
    httpMetadata: { contentType: check.mime, cacheControl: MEDIA_CACHE_CC }
  });
  await purgeEdgePaths(origin, [`/media/${finalKey}`]);
  return { ok: true, key: finalKey, url: `/media/${finalKey}`, size: file.size };
}

async function borrarMediaR2(env, origin, pathsOrKeys = []) {
  if (!env.MEDIA || !Array.isArray(pathsOrKeys) || !pathsOrKeys.length) return;
  const keys = pathsOrKeys.map((p) => cleanMediaKey(String(p || '').replace(/^\/media\//, ''))).filter(Boolean);
  if (!keys.length) return;
  await Promise.allSettled(keys.map((k) => env.MEDIA.delete(k)));
  await purgeEdgePaths(origin, keys.map((k) => `/media/${k}`));
}

const buildRevCacheReq = (origin, slug = '') =>
  new Request(slug ? `${origin}/api/reviews?slug=${encodeURIComponent(slug)}` : `${origin}/api/reviews`, { method: 'GET' });

const purgeRevCache = (origin, slug = '') =>
  purgeEdgePaths(origin, ['/api/reviews', ...(slug ? [`/api/reviews?slug=${encodeURIComponent(slug)}`] : [])]);

const purgeTourswiiCache = (origin) =>
  purgeEdgePaths(origin, ['/api/public/tourswii', '/api/public/blog?all=1', ...LOCALES_VALIDOS.map((l) => `/api/public/tourswii?lang=${l}`)]);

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

  const db = await getDbLista(request, env);
  const batchRes = await db.batch([
    ...negocioStmtsRead(db, lang),
    ...toursStmtsRead(db, lang),
    stmtResumenReviewsD1(db),
    stmtTopReviewsPublicasD1(db, 3),
    stmtBlogsPublicosD1(db, lang),
    stmtNoticiasPublicasD1(db, lang)
  ]);

  const appRes = armarNegocioDesdeFilas(batchRes[0]?.results?.[0], batchRes[1]?.results || []);
  const toursRes = armarToursDesdeFilas(batchRes[2]?.results || [], batchRes[3]?.results || []);
  const reviewsResumen = mapearResumenReviews(batchRes[4]?.results || []);
  const reviewsPublicas = agruparReviewsPublicas(batchRes[5]?.results || []);
  const blogsPublicos = mapearBlogsPublicos(batchRes[6]?.results || []);
  const noticiasPublicas = mapearNoticiasPublicas(batchRes[7]?.results || []);
  const revTotal = Object.values(reviewsResumen).reduce((s, r) => s + Number(r?.total || 0), 0);
  const blogsTs = blogsPublicos.reduce((mx, b) => (b.actualizado && b.actualizado > mx ? b.actualizado : mx), '');
  const noticiasTs = noticiasPublicas.reduce((mx, n) => (n.actualizado && n.actualizado > mx ? n.actualizado : mx), '');
  const actualizado = [appRes.actualizado, toursRes.actualizado, blogsTs, noticiasTs].filter(Boolean).sort().pop() || '';

  const etag = `W/"tw-${actualizado || 'seed'}-${revTotal}-${blogsPublicos.length}-${noticiasPublicas.length}"`;
  if (!fresh && request.headers.get('If-None-Match') === etag) {
    return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': PUB_CACHE_CC, 'X-TW-Cache': 'MISS' } });
  }

  const out = json({
    ok: true,
    tourswii: appRes.datos,
    ajustesTours: appRes.ajustesTours,
    enD1: appRes.enD1,
    enD1Ajustes: appRes.enD1Ajustes,
    tours: toursRes.tours,
    enD1Tours: toursRes.enD1,
    reviewsResumen,
    reviewsPublicas,
    blogs: blogsPublicos,
    noticias: noticiasPublicas,
    actualizado
  }, 200, {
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

async function leerJsonReq(request, unwrap = true) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return null;
  return unwrap && body.datos && typeof body.datos === 'object' ? body.datos : body;
}

let _ultimoRedeployTs = 0;

const GESTOR_RUTAS = {
  app: {
    reqDb: true,
    tablas: ['negocio', 'negocioIdiomas'],
    purge: true,
    GET: async ({ db }) => {
      const r = await leerNegocioD1(db);
      return json({ ok: true, datos: r.datos, enD1: r.enD1, actualizado: r.actualizado }, 200, {}, db);
    },
    POST: async ({ request, auth, db }) => {
      const payload = await leerJsonReq(request);
      if (!payload) return json({ ok: false, error: 'JSON inválido' }, 400);
      const saved = await guardarNegocioD1(db, payload, { userId: auth.uid });
      return json({ ok: true, datos: saved.datos, actualizado: saved.actualizado, filas: saved.filas }, 200, {}, db);
    }
  },
  tours: {
    reqDb: true,
    tablas: ['tours', 'toursIdiomas', 'negocio', 'negocioIdiomas'],
    purge: true,
    GET: async ({ db }) => {
      const [toursRes, appRes] = await Promise.all([leerToursD1(db), leerNegocioD1(db)]);
      return json({ ok: true, tours: toursRes.tours, enD1: toursRes.enD1, ajustesTours: appRes.ajustesTours, enD1Ajustes: appRes.enD1Ajustes, actualizado: toursRes.actualizado }, 200, {}, db);
    },
    POST: async ({ request, auth, db }) => {
      const payload = await leerJsonReq(request);
      if (!payload) return json({ ok: false, error: 'JSON inválido' }, 400);
      const saved = await guardarTourD1(db, payload, { userId: auth.uid });
      return saved.ok
        ? json({ ok: true, tour: saved.tour, docId: saved.tour.id, actualizado: saved.actualizado, filas: saved.filas }, 200, {}, db)
        : json({ ok: false, error: saved.error }, saved.status || 400, {}, db);
    },
    DELETE: async ({ request, env, url, db }) => {
      const body = await leerJsonReq(request, false);
      const id = String(url.searchParams.get('id') || body?.id || body?.docId || '').trim();
      const del = await eliminarTourD1(db, id);
      if (!del.ok) return json({ ok: false, error: del.error }, del.status || 400, {}, db);
      if (del.fotosR2?.length) await borrarMediaR2(env, url.origin, del.fotosR2);
      return json({ ok: true, id: del.id }, 200, {}, db);
    }
  },
  'ajustes-tours': {
    reqDb: true,
    tablas: ['negocio', 'negocioIdiomas'],
    purge: true,
    GET: async ({ db }) => {
      const r = await leerNegocioD1(db);
      return json({ ok: true, datos: r.ajustesTours, enD1: r.enD1Ajustes, actualizado: r.actualizado }, 200, {}, db);
    },
    POST: async ({ request, auth, db }) => {
      const payload = await leerJsonReq(request);
      if (!payload) return json({ ok: false, error: 'JSON inválido' }, 400);
      const saved = await guardarAjustesToursD1(db, payload, { userId: auth.uid });
      return saved.ok
        ? json({ ok: true, datos: saved.ajustesTours, actualizado: saved.actualizado, filas: saved.filas }, 200, {}, db)
        : json({ ok: false, error: saved.error }, saved.status || 400, {}, db);
    }
  },
  blogs: {
    reqDb: true,
    tablas: ['blogs', 'blogsAjustes'],
    GET: async ({ url, db }) => json({ ok: true, ...(await leerBlogsD1(db, (url.searchParams.get('lang') || '').trim().toLowerCase())) }, 200, {}, db),
    POST: async ({ request, auth, db }) => {
      const body = await leerJsonReq(request, false);
      const lista = Array.isArray(body?.lote) ? body.lote : (body?.datos ? [body.datos] : [body]);
      const saved = await guardarBlogsLoteD1(db, lista, { userId: auth.uid });
      return json(saved.ok ? saved : { ok: false, error: saved.error }, saved.ok ? 200 : (saved.status || 400), {}, db);
    },
    DELETE: async ({ request, url, db }) => {
      const body = await leerJsonReq(request, false);
      const del = await eliminarBlogD1(db, url.searchParams.get('id') || body?.id);
      return json(del.ok ? del : { ok: false, error: del.error }, del.ok ? 200 : (del.status || 400), {}, db);
    }
  },
  'blogs-ajustes': {
    reqDb: true,
    tablas: ['blogs', 'blogsAjustes'],
    GET: async ({ db }) => { const r = await leerBlogsD1(db); return json({ ok: true, datos: r.ajustes, enD1: r.enD1Ajustes, actualizado: r.actualizado }, 200, {}, db); },
    POST: async ({ request, db }) => {
      const payload = await leerJsonReq(request);
      if (!payload) return json({ ok: false, error: 'JSON inválido' }, 400);
      return json(await guardarAjustesBlogD1(db, payload), 200, {}, db);
    }
  },
  galeria: {
    reqDb: true,
    tablas: ['galeria'],
    GET: async ({ db }) => json({ ok: true, ...(await leerGaleriaD1(db)) }, 200, {}, db),
    POST: async ({ request, auth, db }) => {
      const body = await leerJsonReq(request, false);
      const lista = Array.isArray(body?.lote) ? body.lote : (body?.datos ? [body.datos] : [body]);
      const saved = await guardarGaleriaLoteD1(db, lista, { userId: auth.uid });
      return json(saved.ok ? saved : { ok: false, error: saved.error }, saved.ok ? 200 : (saved.status || 400), {}, db);
    },
    DELETE: async ({ request, env, url, db }) => {
      const body = await leerJsonReq(request, false);
      const del = await eliminarImagenD1(db, url.searchParams.get('id') || body?.id);
      if (!del.ok) return json({ ok: false, error: del.error }, del.status || 400, {}, db);
      if (del.origen === 'r2' && del.key) await borrarMediaR2(env, url.origin, [del.key]);
      return json({ ok: true, id: del.id }, 200, {}, db);
    }
  },
  noticias: {
    reqDb: true,
    tablas: ['noticias'],
    GET: async ({ url, db }) => json({ ok: true, ...(await leerNoticiasD1(db, { lang: (url.searchParams.get('lang') || '').trim().toLowerCase() })) }, 200, {}, db),
    POST: async ({ request, auth, db, url }) => {
      const payload = await leerJsonReq(request);
      if (!payload) return json({ ok: false, error: 'JSON inválido' }, 400);
      const saved = await guardarNoticiaD1(db, payload, { userId: auth.uid });
      if (saved.ok) purgeTourswiiCache(url.origin);
      return json(saved.ok ? saved : { ok: false, error: saved.error }, saved.ok ? 200 : (saved.status || 400), {}, db);
    },
    DELETE: async ({ request, url, db }) => {
      const body = await leerJsonReq(request, false);
      const del = await eliminarNoticiaD1(db, url.searchParams.get('id') || body?.id);
      if (del.ok) purgeTourswiiCache(url.origin);
      return json(del.ok ? del : { ok: false, error: del.error }, del.ok ? 200 : (del.status || 400), {}, db);
    }
  },
  ai: { POST: async ({ request, env }) => runAiProxy(request, env) },
  redeploy: {
    POST: async ({ env }) => {
      const hook = String(env.DEPLOY_HOOK_URL || '').trim();
      if (!hook) return json({ ok: false, error: 'Secret DEPLOY_HOOK_URL no configurado en Cloudflare Worker.' }, 503);
      const now = Date.now();
      if (now - _ultimoRedeployTs < 60_000) {
        return json({ ok: true, throttled: true, retryAfter: Math.ceil((60_000 - (now - _ultimoRedeployTs)) / 1000) });
      }
      _ultimoRedeployTs = now;
      const res = await fetch(hook, { method: 'POST' });
      return res.ok ? json({ ok: true }) : json({ ok: false, error: `Cloudflare Build Hook respondió HTTP ${res.status}` }, 502);
    }
  },
  reviews: {
    reqDb: true,
    tablas: ['reviews'],
    GET: async ({ url, db }) => {
      const estado = (url.searchParams.get('estado') || 'todas').trim().toLowerCase();
      return json({ ok: true, ...(await listarReviewsGestorD1(db, estado)) }, 200, {}, db);
    },
    POST: async ({ request, env, url, db }) => {
      const body = await leerJsonReq(request, false);
      const id = Number(body?.id || 0);
      const accion = String(body?.accion || '').trim().toLowerCase();
      if (!id || !accion) return json({ ok: false, error: 'Parámetros inválidos' }, 400);
      const res = await gestionarReviewD1(db, { id, accion, respuesta: body?.respuesta, verificada: Boolean(body?.verificada) });
      if (!res.ok) return json({ ok: false, error: res.error || 'Acción no válida' }, res.status || 400);
      if (res.fotosEliminadas?.length) await borrarMediaR2(env, url.origin, res.fotosEliminadas);
      await purgeRevCache(url.origin, res.tourSlug || '');
      if (['aprobar', 'declinar', 'eliminar'].includes(accion)) await purgeTourswiiCache(url.origin);
      return json({ ok: true, ...res.body }, 200, {}, db);
    }
  },
  media: {
    reqMedia: true,
    GET: async ({ env, url }) => {
      const prefix = cleanMediaKey(url.searchParams.get('prefix') || '');
      const list = await env.MEDIA.list({ prefix, limit: 200 });
      return json({ ok: true, objetos: (list.objects || []).map((o) => ({ key: o.key, url: `/media/${o.key}`, size: o.size, uploaded: o.uploaded })) });
    },
    POST: async ({ request, env, url }) => {
      const form = await request.formData().catch(() => null);
      const file = form?.get('file');
      const check = validarArchivoImagen(file);
      if (check.error) return json({ ok: false, error: check.error }, check.status);
      const rawKey = String(form?.get('key') || '').trim();
      const carpeta = cleanMediaKey(String(form?.get('carpeta') || 'general')) || 'general';
      const baseName = cleanMediaKey(String(form?.get('nombre') || '')).replace(/\//g, '-').slice(0, 48);
      const uid = `${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 6)}`;
      const up = await subirMediaR2(env, url.origin, file, rawKey || `${carpeta}/${baseName ? `${baseName}-` : ''}${uid}.${check.ext}`);
      return json(up, up.error ? up.status : 200);
    },
    DELETE: async ({ env, url }) => {
      const key = cleanMediaKey(url.searchParams.get('key') || '');
      if (!key) return json({ ok: false, error: 'Parámetro key requerido' }, 400);
      await borrarMediaR2(env, url.origin, [key]);
      return json({ ok: true, key });
    }
  }
};

function handleGestorRuta(rutaKey, request, env, url) {
  const cfg = GESTOR_RUTAS[rutaKey];
  if (!cfg) return json({ ok: false, error: 'Not found' }, 404);
  const fn = cfg[request.method];
  if (!fn) return json({ ok: false, error: 'Método no permitido' }, 405);
  return conGestor(request, env, async ({ auth, db }) => {
    const res = await fn({ request, env, url, auth, db });
    if (cfg.purge && request.method !== 'GET' && res.ok) await purgeTourswiiCache(url.origin);
    return res;
  }, { reqDb: Boolean(cfg.reqDb), reqMedia: Boolean(cfg.reqMedia), tablas: cfg.tablas || null });
}

async function runAiProxy(request, env) {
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

async function parseReviewPost(request) {
  const ct = String(request.headers.get('Content-Type') || '').toLowerCase();
  if (ct.includes('multipart/form-data')) {
    const form = await request.formData().catch(() => null);
    if (!form) return { error: 'Formulario inválido', status: 400 };
    const rawPayload = form.get('payload');
    let body = {};
    if (typeof rawPayload === 'string' && rawPayload.trim()) {
      try { body = JSON.parse(rawPayload); } catch { return { error: 'JSON inválido en payload', status: 400 }; }
    } else {
      body = Object.fromEntries(['slug', 'tourSlug', 'website', 'nombre', 'autorNombre', 'pais', 'autorPais', 'email', 'autorEmail', 'rating', 'comentario'].map((k) => [k, form.get(k) || '']));
    }
    const files = form.getAll('fotos').filter((f) => f instanceof Blob && f.size > 0);
    return { body, files };
  }
  const body = await request.json().catch(() => null);
  return body && typeof body === 'object' ? { body, files: [] } : { error: 'JSON inválido', status: 400 };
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

    const db = await getDbLista(request, env, ['reviews']);
    const payloadData = slug
      ? { ok: true, ...(await leerReviewsTourD1(db, slug)) }
      : { ok: true, resumen: await leerResumenReviewsD1(db) };

    const fresh = json(payloadData, 200, { 'Cache-Control': REV_CACHE_CC, 'X-Rev-Cache': 'MISS' }, db);
    if (cache && cacheKey) {
      const saveTask = cache.put(cacheKey, fresh.clone());
      if (ctx?.waitUntil) ctx.waitUntil(saveTask);
      else await saveTask;
    }
    return fresh;
  }

  if (request.method === 'POST') {
    const parsed = await parseReviewPost(request);
    if (parsed.error) return json({ ok: false, error: parsed.error }, parsed.status || 400);
    const { body, files } = parsed;

    if (String(body.website || '').trim()) return json({ ok: true, id: 0, fotos: [] }, 201);

    const tourSlug = String(body.tourSlug || body.slug || '').trim().toLowerCase().slice(0, 120);
    const autorNombre = String(body.autorNombre || body.nombre || '').trim().slice(0, 80);
    const autorPais = String(body.autorPais || body.pais || '').trim().slice(0, 60);
    const autorEmail = String(body.autorEmail || body.email || '').trim().slice(0, 120);
    const rating = Math.round(Number(body.rating || 0));
    const comentario = String(body.comentario || '').trim().slice(0, 1000);

    if (!tourSlug || autorNombre.length < 2 || comentario.length < 10 || rating < 1 || rating > 5) {
      return json({ ok: false, error: 'Completa nombre, calificación (1-5) y comentario de al menos 10 caracteres.' }, 400);
    }
    if (files.length > MAX_FOTOS_REVIEW) {
      return json({ ok: false, error: `Máximo ${MAX_FOTOS_REVIEW} fotos por reseña.` }, 400);
    }
    if (files.length && !env.MEDIA) {
      return json({ ok: false, error: 'Bucket R2 MEDIA no configurado.' }, 503);
    }
    for (const f of files) {
      const check = validarArchivoImagen(f, { mimeSet: MIME_REV_IMG, maxBytes: MAX_REV_BYTES });
      if (check.error) return json({ ok: false, error: check.error }, check.status || 400);
    }

    const db = await getDbLista(request, env, ['reviews']);
    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    const ipHash = await sha256Hex(`${ip}:${tourSlug}`);
    const permitido = await validarLimiteReviewD1(db, tourSlug, ipHash);
    if (!permitido) {
      return json({ ok: false, error: 'Ya enviaste una reseña reciente. Espera unos minutos antes de enviar otra.' }, 429);
    }

    const fotos = [];
    try {
      for (const f of files) {
        const uid = `${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 6)}`;
        const ext = extDesdeMime(String(f.type || 'image/webp').toLowerCase());
        const key = `reviews/${cleanMediaKey(tourSlug) || 'tour'}/${uid}.${ext}`;
        const up = await subirMediaR2(env, url.origin, f, key, { mimeSet: MIME_REV_IMG, maxBytes: MAX_REV_BYTES });
        if (up.error) throw new Error(up.error);
        fotos.push(up.url);
      }
      const estado = clasificarReviewSmart(comentario);
      const res = await crearReviewD1(db, { tourSlug, autorNombre, autorPais, autorEmail, rating, comentario, fotos, ipHash, estado });
      if (!res.ok) {
        await borrarMediaR2(env, url.origin, fotos);
        return json({ ok: false, error: 'Ya enviaste una reseña reciente. Espera unos minutos antes de enviar otra.' }, 429);
      }
      let stats = null;
      if (estado === 'aprobada') {
        await purgeRevCache(url.origin, tourSlug);
        await purgeTourswiiCache(url.origin);
        stats = await leerReviewsTourD1(db, tourSlug).catch(() => null);
      }
      if (env.CORREO?.fetch) {
        const hdrs = { 'Content-Type': 'application/json', ...(env.INTERNAL_KEY ? { 'X-Internal-Key': env.INTERNAL_KEY } : {}) };
        const t = env.CORREO.fetch(new Request('https://correo-tourswii/', {
          method: 'POST', headers: hdrs,
          body: JSON.stringify({ tipo: 'resena', tourSlug, autorNombre, autorPais, autorEmail, rating, comentario, fotosCount: fotos.length, estado })
        })).catch(() => {});
        if (ctx?.waitUntil) ctx.waitUntil(t);
      }
      return json({
        ok: true,
        id: res.id,
        estado,
        fotos,
        review: {
          id: res.id,
          tourSlug,
          autorNombre,
          autorPais,
          rating,
          comentario,
          fotos,
          respuestaGestor: '',
          respondido: '',
          verificada: 0,
          estado,
          creado: new Date().toISOString()
        },
        ...(stats ? { total: stats.total, promedio: stats.promedio, desglose: stats.desglose } : {})
      }, 201, {}, db);
    } catch (err) {
      await borrarMediaR2(env, url.origin, fotos);
      throw err;
    }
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

async function handlePublicMetrica(request, env, url) {
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);
  const esTablaMetrica = (t) => t === 'blogs' || t === 'noticias' || t === 'tours';
  if (request.method === 'GET') {
    const tabla = (url.searchParams.get('tabla') || '').trim();
    const db = await getDbLista(request, env, esTablaMetrica(tabla) ? [tabla] : null);
    const out = await leerMetricaD1(db, tabla, url.searchParams.get('id'));
    return json(out.ok ? out : { ok: false, error: out.error }, out.ok ? 200 : (out.status || 400), { 'Cache-Control': 'no-store' }, db);
  }
  if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido' }, 405);
  const origin = request.headers.get('Origin') || '';
  if (origin && origin !== url.origin && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return json({ ok: false, error: 'Origen no permitido' }, 403);
  }
  const body = await request.json().catch(() => null);
  const tabla = String(body?.tabla || '').trim();
  const db = await getDbLista(request, env, esTablaMetrica(tabla) ? [tabla] : null);
  const out = await actualizarMetricaD1(db, { tabla, id: body?.id, tipo: body?.tipo === 'like' ? 'like' : 'vista', delta: body?.delta });
  return json(out.ok ? out : { ok: false, error: out.error }, out.ok ? 200 : (out.status || 400), {}, db);
}

async function handleCorreoProxy(request, env, url) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido' }, 405);
  const esStaff = url.pathname === '/api/correo/enviar' || Boolean(request.headers.get('Authorization'));
  if (esStaff) {
    const auth = await verificarGestorFirebase(request, env);
    if (auth?.error) return json({ ok: false, error: auth.error }, auth.status);
  } else {
    const ac = await validarAppCheckOpcional(request, env);
    if (ac?.error) return json({ ok: false, error: ac.error }, ac.status);
  }

  const subPath = esStaff ? '/enviar' : '/';
  const rawBody = await request.text();
  if (!rawBody || rawBody.length > 65536) return json({ ok: false, error: 'Payload de correo inválido' }, 400);

  const fwdHeaders = new Headers({ 'Content-Type': 'application/json' });
  const authHdr = request.headers.get('Authorization');
  const acHdr = request.headers.get('X-Firebase-AppCheck');
  if (authHdr) fwdHeaders.set('Authorization', authHdr);
  if (acHdr) fwdHeaders.set('X-Firebase-AppCheck', acHdr);
  if (env.INTERNAL_KEY) fwdHeaders.set('X-Internal-Key', env.INTERNAL_KEY);

  const workerUrl = String(env.CORREO_WORKER_URL || '').trim().replace(/\/+$/, '');
  let res;
  if (env.CORREO?.fetch) {
    res = await env.CORREO.fetch(new Request(`https://correo-tourswii${subPath}`, { method: 'POST', headers: fwdHeaders, body: rawBody }));
  } else if (workerUrl) {
    res = await fetch(`${workerUrl}${subPath}`, { method: 'POST', headers: fwdHeaders, body: rawBody });
  } else {
    return json({ ok: true, skipped: true, reason: 'Service Binding CORREO no enlazado aún en Cloudflare' }, 200);
  }

  const payload = await res.json().catch(() => ({ ok: res.ok }));
  return json(payload, res.status);
}

async function handlePublicBlog(request, env, url, ctx) {
  if (request.method !== 'GET') return json({ ok: false, error: 'Método no permitido' }, 405);
  if (!env.DB) return json({ ok: false, error: 'D1 binding DB no configurado' }, 503);
  const all = url.searchParams.get('all') === '1';
  const lang = (url.searchParams.get('lang') || 'es').trim().toLowerCase();
  const slug = (url.searchParams.get('slug') || '').trim().toLowerCase();
  const cache = getEdgeCache();
  const cacheKey = all ? `${url.origin}/api/public/blog?all=1` : `${url.origin}/api/public/blog?lang=${encodeURIComponent(lang)}${slug ? `&slug=${encodeURIComponent(slug)}` : ''}`;
  const cacheReq = cache ? new Request(cacheKey, { method: 'GET' }) : null;
  if (cache && cacheReq) {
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
  const db = await getDbLista(request, env, ['blogs', 'blogsAjustes']);
  const { blogs, ajustes, actualizado } = await leerBlogsPublicosCompletosD1(db, { lang, slug, all });
  const etag = `W/"bl-${actualizado || 'empty'}-${blogs.length}"`;
  const out = json({ ok: true, blogs, blog: blogs[0] || null, ajustes, actualizado }, 200, {
    'Cache-Control': PUB_CACHE_CC,
    ETag: etag,
    'X-TW-Cache': 'MISS'
  }, db);
  if (cache && cacheReq) {
    const t = cache.put(cacheReq, out.clone());
    if (ctx?.waitUntil) ctx.waitUntil(t);
    else await t;
  }
  return out;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/sitemap.xml') return Response.redirect(`${url.origin}/sitemap-index.xml`, 301);
      if (url.pathname.startsWith('/media/')) return await handlePublicMedia(request, env, url, ctx);
      if (url.pathname === '/api/public/tourswii') return await handlePublicTourswii(request, env, url, ctx);
      if (url.pathname === '/api/public/blog') return await handlePublicBlog(request, env, url, ctx);
      if (url.pathname === '/api/reviews') return await handlePublicReviews(request, env, url, ctx);
      if (url.pathname === '/api/metrica') return await handlePublicMetrica(request, env, url);
      if (url.pathname === '/api/correo' || url.pathname === '/api/correo/enviar') return await handleCorreoProxy(request, env, url);
      if (url.pathname === '/api/ai') return handleGestorRuta('ai', request, env, url);
      if (url.pathname.startsWith('/api/gestor/')) return await handleGestorRuta(url.pathname.slice('/api/gestor/'.length), request, env, url);
      if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'Not found' }, 404);
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error(`[worker ${url.pathname}]`, err);
      if (url.pathname.startsWith('/api/')) {
        return json({ ok: false, error: err?.message || 'Error interno del servidor' }, 500);
      }
      return new Response('Internal Server Error', { status: 500 });
    }
  }
};
