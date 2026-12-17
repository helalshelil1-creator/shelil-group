import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'

/**
 * Single source of truth for the public site address.
 * Change it for a new host/domain at build time:  SITE_ORIGIN=https://example.com npm run build
 * It feeds index.html (canonical, hreflang, Open Graph, JSON-LD), sitemap.xml,
 * robots.txt and the in-app links, so they always change together.
 */
const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://shelil-group.vercel.app').replace(/\/+$/, '')

/** EDITION=personal builds a personal/demo copy: forms take no real requests and no WhatsApp contact is shown. Default: commercial (the live site); EDITION=personal builds the demo copy. */
const EDITION = process.env.EDITION === 'personal' ? 'personal' : 'commercial'

function siteOrigin(): Plugin {
  let outDir = 'dist'
  return {
    name: 'site-origin',
    configResolved(c) { outDir = c.build.outDir },
    transformIndexHtml: (html) => html.replace(/__SITE_ORIGIN__/g, SITE_ORIGIN),
    closeBundle() {
      // robots.txt from its template
      if (existsSync('seo/robots.txt.tmpl')) writeFileSync(`${outDir}/robots.txt`, readFileSync('seo/robots.txt.tmpl', 'utf8').replace(/__SITE_ORIGIN__/g, SITE_ORIGIN))
      // Routes: static pages + every service and project slug read from the data files
      const slugs = (f: string) => Array.from(readFileSync(f, 'utf8').matchAll(/^\s{4}slug: '([a-z0-9-]+)'/gm)).map((m) => m[1])
      const staticRoutes = ['about', 'services', 'projects', 'industries', 'mmt', 'technical-office', 'quality', 'careers', 'contact', 'quote', 'planner']
      const routes = ['', ...staticRoutes, ...slugs('src/data/services.ts').map((s) => `services/${s}`), ...slugs('src/data/projects.ts').map((s) => `projects/${s}`)]
      const today = new Date().toISOString().slice(0, 10)
      const pr = (r: string) => (r === '' ? 1.0 : r.includes('/') ? 0.6 : 0.8)
      const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
        ...routes.map((r) => { const u = `${SITE_ORIGIN}/${r}`; return `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r === '' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${pr(r).toFixed(1)}</priority>\n    <xhtml:link rel="alternate" hreflang="en" href="${u}"/>\n    <xhtml:link rel="alternate" hreflang="ar" href="${u}?lng=ar"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${u}"/>\n  </url>` }),
        '</urlset>'].join('\n')
      writeFileSync(`${outDir}/sitemap.xml`, xml)
      // Per-route static HTML so crawlers see the right canonical/title before JS runs (Vercel serves real files before the SPA rewrite)
      const base = readFileSync(`${outDir}/index.html`, 'utf8')
      const LABELS: Record<string, string> = { mmt: 'MMT', quote: 'Request a Quote', 'technical-office': 'Technical Office', 'smart-planner': 'Smart Planner' }
      const human = (s: string) => {
        const slug = s.split('/').pop()!
        if (LABELS[slug]) return LABELS[slug]
        return slug.split('-').map((w) => (w === 'mmt' || w === 'hvac' || w === 'elv' ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ')
      }
      for (const r of routes.filter(Boolean)) {
        const u = `${SITE_ORIGIN}/${r}`
        const title = `${human(r)} | SHLIL GROUP | شليل جروب`
        let h = base
          .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
          .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${u}$2`)
          .replace(/(<link rel="alternate" hreflang="(?:en|x-default)" href=")[^"]*(")/g, `$1${u}$2`)
          .replace(/(<link rel="alternate" hreflang="ar(?:-eg)?" href=")[^"]*(")/g, `$1${u}?lng=ar$2`)
          .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${u}$2`)
          .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
        mkdirSync(`${outDir}/${r}`, { recursive: true })
        writeFileSync(`${outDir}/${r}/index.html`, h)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), siteOrigin()],
  define: { __SITE_ORIGIN__: JSON.stringify(SITE_ORIGIN), __EDITION__: JSON.stringify(EDITION) },
  build: {
    modulePreload: false,
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
})
