import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { renderSeoHeadHtml } from './src/utils/seoHead.js';
import { contactDevPlugin } from './scripts/contact-dev-plugin.js';

const DIST_DIR = fileURLToPath(new URL('./dist/', import.meta.url));
const FONTS_CSS_PATH = fileURLToPath(new URL('./public/fonts/fonts.css', import.meta.url));

function inlineFontStyles() {
  return {
    name: 'portfolio-inline-font-styles',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const marker = '<link rel="stylesheet" href="/fonts/fonts.css" />';
        if (!html.includes(marker) || !existsSync(FONTS_CSS_PATH)) return html;
        const css = readFileSync(FONTS_CSS_PATH, 'utf8').trim();
        return html.replace(marker, `<style data-font-faces>\n${css}\n    </style>`);
      },
    },
  };
}

function injectSeoHead(html, pathname = '/') {
  const pattern = /(<!--seo-head-start-->)[\s\S]*?(<!--seo-head-end-->)/;
  if (!pattern.test(html)) return html;
  return html.replace(pattern, `$1\n${renderSeoHeadHtml(pathname)}\n    $2`);
}

function anchorRedirect(location, statusCode = 308) {
  return {
    statusCode,
    headers: { Location: location },
  };
}

/**
 * Local production preview that mirrors Vercel's clean URLs and hard 404:
 * - `/projects` serves the prerendered `projects.html`
 * - `/projects/` and `/projects.html` redirect (308) to `/projects`
 * - unknown paths serve `404.html` with an actual 404 status
 */
function previewRoutingPlugin() {
  return {
    name: 'portfolio-preview-routing',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) return next();
        if (req.url === '/api' || req.url.startsWith('/api/')) return next();

        let parsed;
        try {
          parsed = new URL(req.url, 'http://preview.local');
        } catch {
          return next();
        }

        let pathname;
        try {
          pathname = decodeURIComponent(parsed.pathname);
        } catch {
          return next();
        }
        const query = parsed.search;
        const sendHeadOnly = req.method === 'HEAD';

        if (pathname === '/' || pathname === '/index.html') {
          if (pathname === '/index.html') {
            res.writeHead(308, { Location: `/${query}` });
            return res.end();
          }
          return next();
        }

        if (pathname === '/projects.html') {
          res.writeHead(308, { Location: `/projects${query}` });
          return res.end();
        }

        if (pathname.length > 1 && pathname.endsWith('/')) {
          const clean = pathname.replace(/\/+$/, '');
          res.writeHead(308, { Location: `${clean}${query}` });
          return res.end();
        }

        if (pathname === '/projects') {
          req.url = `/projects.html${query}`;
          return next();
        }

        const distRoot = resolve(DIST_DIR);
        const candidate = resolve(distRoot, `.${pathname}`);
        const insideDist = candidate.startsWith(`${distRoot}${sep}`);
        if (insideDist && existsSync(candidate) && statSync(candidate).isFile()) {
          return next();
        }

        const extension = extname(pathname).toLowerCase();
        if (extension && extension !== '.html') {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(sendHeadOnly ? undefined : 'Not found');
          return;
        }

        const notFoundPath = resolve(DIST_DIR, '404.html');
        if (!existsSync(notFoundPath)) return next();
        const body = readFileSync(notFoundPath);
        res.writeHead(404, {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Length': body.length,
          'Cache-Control': 'no-cache',
        });
        res.end(sendHeadOnly ? undefined : body);
      });
    },
  };
}

function vendorChunkName(id) {
  const normalized = id.replace(/\\/g, '/');
  if (!normalized.includes('/node_modules/')) return undefined;
  if (normalized.includes('/node_modules/gsap/') || normalized.includes('/node_modules/@gsap/')) {
    return 'motion-vendor';
  }
  if (
    /\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler|cookie|set-cookie-parser)\//.test(
      normalized,
    )
  ) {
    return 'react-vendor';
  }
  return undefined;
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    contactDevPlugin(),
    inlineFontStyles(),
    react(),
    tailwindcss(),
    {
      name: 'portfolio-seo-head',
      transformIndexHtml: {
        order: 'pre',
        handler(html, context) {
          let pathname = '/';
          if (context.server && context.originalUrl) {
            try {
              pathname = new URL(context.originalUrl, 'http://localhost').pathname;
            } catch {
              pathname = '/';
            }
          }
          return injectSeoHead(html, pathname);
        },
      },
    },
    previewRoutingPlugin(),
  ],
  build: isSsrBuild
    ? {
        copyPublicDir: false,
      }
    : {
        rollupOptions: {
          output: {
            manualChunks: vendorChunkName,
          },
        },
      },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
}));
