// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { linkweb } from './src/wii.js';

const LOCALES = ['es', 'en', 'pt', 'fr', 'de', 'nl', 'it', 'ja', 'zh', 'ko'];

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

  build: {
    inlineStylesheets: 'always'
  },

  image: {
    service: passthroughImageService()
  },

  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'es',
        locales: Object.fromEntries(LOCALES.map((l) => [l, l]))
      },
      filter: (page) => !['/personal', '/login'].some((x) => page.includes(x))
    })
  ],

  vite: {
    server: {
      proxy: {
        '/api': 'http://127.0.0.1:8787'
      }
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
            if (norm.includes('node_modules/firebase') || norm.includes('node_modules/@firebase')) {
              return 'vendor-firebase';
            }
          }
        }
      }
    }
  }
});
