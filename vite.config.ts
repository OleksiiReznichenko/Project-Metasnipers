import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

// Public origin of the deployed site, used for the absolute canonical, Open
// Graph and Twitter URLs in index.html. Override it with VITE_SITE_URL (for
// example in the hosting provider's build settings); see .env.example.
const DEFAULT_SITE_URL = 'https://metasnipers.oleksiireznichenko.com'

function resolveSiteUrl(value: string | undefined): string {
  const raw = (value || DEFAULT_SITE_URL).trim()
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error(`VITE_SITE_URL must be an absolute URL, got "${raw}"`)
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash) {
    throw new Error(`VITE_SITE_URL must be a plain origin such as ${DEFAULT_SITE_URL}, got "${raw}"`)
  }
  return url.origin
}

// Replaces %SITE_URL% in index.html with the validated origin. It runs before
// Vite processes the HTML, which would otherwise try to resolve the
// placeholder in <link href> as an asset URL.
function siteUrl(origin: string): Plugin {
  return {
    name: 'metasnipers-site-url',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.split('%SITE_URL%').join(origin),
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [vue(), siteUrl(resolveSiteUrl(loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL))],
  // base: '/projects/metasnipers',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@import "@/assets/scss/mixins.scss";`,
      },
    },
  },
  server: {
    watch: {
      // Design references and backup archives live next to the sources.
      // Watching them is useless and, inside a OneDrive folder, locked files
      // (e.g. an open .rar) make chokidar crash with EBUSY.
      ignored: ['**/reference/**', '**/*.rar', '**/*.zip', '**/*.fig', '**/*.pdf'],
    },
  },
  optimizeDeps: {
    // Only crawl the real app entry for dependency pre-bundling.
    entries: ['index.html'],
  },
}))
