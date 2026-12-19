// @ts-check
import fs from 'node:fs';
import { defineConfig, passthroughImageService } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { linkweb } from './src/wii.js';

const LOCALES = ['es', 'en', 'pt', 'fr', 'de', 'nl', 'it', 'ja', 'zh', 'ko'];

function readLocalEnv() {
  /** @type {Record<string, string>} */
  const out = {};
  try {
    if (!fs.existsSync('.env')) return out;
    for (const line of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
      out[m[1]] = val;
    }
  } catch {}
  return out;
}

/** @returns {any} */
function wiCloudflareLocalDev() {
  /** @type {Promise<any> | null} */
  let platformPromise = null;
  const getPlatform = () => (platformPromise ??= import('wrangler')
    .then(({ getPlatformProxy }) => getPlatformProxy({ configPath: './wrangler.jsonc', persist: true }))
    .catch((/** @type {any} */ err) => (console.warn('[wiCloudflareLocalDev]', err?.message || err), null)));

  return {
    name: 'wi-cloudflare-local-dev',
    apply: 'serve',
    /** @param {any} server */
    configureServer(server) {
      server.httpServer?.once('close', () => platformPromise?.then((p) => p?.dispose?.()).catch(() => {}));
      server.middlewares.use(async (/** @type {any} */ req, /** @type {any} */ res, /** @type {any} */ next) => {
        const rawUrl = req.url || '';
        if (!rawUrl.startsWith('/api/') && rawUrl !== '/api' && !rawUrl.startsWith('/media/')) return next();
        try {
          const platform = await getPlatform();
          if (!platform?.env?.DB) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify({ ok: false, offlineLocal: true }));
          }
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(', ') : String(v));
          const method = (req.method || 'GET').toUpperCase();
          const chunks = method !== 'GET' && method !== 'HEAD' ? await (async () => { /** @type {Buffer[]} */ const a = []; for await (const c of req) a.push(c); return a; })() : [];
          const webReq = new Request(`http://${req.headers.host || 'localhost:4321'}${rawUrl}`, { method, headers, ...(chunks.length ? { body: Buffer.concat(chunks) } : {}) });
          const mod = await server.ssrLoadModule('/worker.js');
          const waitUntil = (/** @type {Promise<unknown>} */ p) => Promise.resolve(p).catch(() => {});
          /** @type {Response} */
          const webRes = await mod.default.fetch(webReq, { ...readLocalEnv(), ...platform.env }, platform.ctx || { waitUntil });
          res.statusCode = webRes.status;
          webRes.headers.forEach((v, k) => !['content-encoding', 'transfer-encoding'].includes(k.toLowerCase()) && res.setHeader(k, v));
          res.end(Buffer.from(await webRes.arrayBuffer()));
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          console.warn('[wiCloudflareLocalDev]', msg);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ ok: false, error: msg }));
          }
        }
      });
    }
  };
}

export default defineConfig({
  site: linkweb,
  base: '/',
  compressHTML: true,
  devToolbar: { enabled: false },

  i18n: {
    defaultLocale: 'es',
    locales: LOCALES,
    routing: { prefixDefaultLocale: false }
  },

  prefetch: true,
  build: { inlineStylesheets: 'always' },
  image: { service: passthroughImageService() },

  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'es',
        locales: Object.fromEntries(LOCALES.map((l) => [l, l]))
      },
      filter: (page) => !['/personal', '/cliente', '/login', '/404'].some((x) => page.includes(x))
    })
  ],

  vite: {
    plugins: [wiCloudflareLocalDev()],
    optimizeDeps: {
      include: ['firebase/app', 'firebase/auth', 'firebase/firestore/lite', 'firebase/app-check']
    },
    build: {
      target: 'esnext',
      minify: true,
      cssMinify: true,
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            const norm = id.replace(/\\/g, '/');
            if (norm.includes('firebase/firestore') || norm.includes('@firebase/firestore')) return 'vendor-firebase-db';
            if (norm.includes('node_modules/firebase') || norm.includes('node_modules/@firebase')) return 'vendor-firebase-auth';
          }
        }
      }
    }
  }
});
