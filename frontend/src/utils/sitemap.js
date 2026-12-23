import { PRERENDER_ROUTES, absoluteUrl } from '../config/seoConfig.js';

/** Build the sitemap from the single route list. No fragments, redirects or lastmod guesses. */
export function buildSitemapXml(routes = PRERENDER_ROUTES) {
  const entries = routes
    .map((route) => `  <url>\n    <loc>${absoluteUrl(route)}</loc>\n  </url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}
