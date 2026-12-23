import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PRERENDER_ROUTES } from '../src/config/seoConfig.js';
import { renderSeoHeadHtml } from '../src/utils/seoHead.js';
import { buildSitemapXml } from '../src/utils/sitemap.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = resolve(ROOT, 'dist');
const SSR_ENTRY = resolve(ROOT, 'dist-ssr', 'entry-server.js');
const HEAD_PATTERN = /(<!--seo-head-start-->)[\s\S]*?(<!--seo-head-end-->)/;
const ROOT_PATTERN = /<div id="root">\s*<\/div>/;

function withHead(template, pathname) {
  assert.match(template, HEAD_PATTERN, 'dist/index.html is missing the SEO head markers');
  return template.replace(
    HEAD_PATTERN,
    (_match, start, end) => `${start}\n${renderSeoHeadHtml(pathname)}\n    ${end}`,
  );
}

function withApp(template, markup) {
  assert.match(template, ROOT_PATTERN, 'dist/index.html is missing the empty #root container');
  return template.replace(ROOT_PATTERN, () => `<div id="root">${markup}</div>`);
}

if (!existsSync(SSR_ENTRY)) {
  console.error(`Missing SSR build at ${SSR_ENTRY}. Run "npm run build:ssr" first.`);
  process.exit(1);
}

const { render } = await import(pathToFileURL(SSR_ENTRY).href);
const template = await readFile(resolve(DIST, 'index.html'), 'utf8');
const written = [];

for (const route of PRERENDER_ROUTES) {
  const markup = await render(route);
  assert.ok(markup.length > 500, `Prerendered markup for ${route} looks empty`);
  assert.ok(markup.includes('<h1'), `Prerendered markup for ${route} is missing its H1`);

  const html = withApp(withHead(template, route), markup);
  const filename = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
  const target = resolve(DIST, filename);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html, 'utf8');
  written.push({ route, filename, bytes: Buffer.byteLength(html) });
}

// Any unknown URL is served this hard-404 page (status 404 from the host),
// with noindex metadata and no canonical URL.
const notFoundPath = '/__not-found__';
const notFoundMarkup = await render(notFoundPath);
assert.ok(notFoundMarkup.includes('Page not found'), 'Prerendered 404 markup looks empty');
await writeFile(
  resolve(DIST, '404.html'),
  withApp(withHead(template, notFoundPath), notFoundMarkup),
  'utf8',
);
written.push({ route: '(404)', filename: '404.html' });

const sitemap = buildSitemapXml();
await writeFile(resolve(DIST, 'sitemap.xml'), sitemap, 'utf8');
written.push({ route: '(sitemap)', filename: 'sitemap.xml' });

for (const { route, filename, bytes } of written) {
  console.log(`prerender: ${route.padEnd(12)} -> dist/${filename}${bytes ? ` (${bytes.toLocaleString()} B)` : ''}`);
}
