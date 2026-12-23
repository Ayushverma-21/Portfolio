import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  HOME_SEO,
  INDEXABLE_ROUTES,
  NOT_FOUND_SEO,
  OG_IMAGE,
  PAGE_SEO,
  PRERENDER_ROUTES,
  PROJECTS_SEO,
  SECTION_TITLE_SUGGESTIONS,
  SITE_URL,
  absoluteUrl,
  getSeoForPath,
  normalizePath,
} from '../src/config/seoConfig.js';
import {
  buildSeoHeadTags,
  renderSeoHeadHtml,
  serializeStructuredData,
} from '../src/utils/seoHead.js';
import { getPortraitPreload, getResponsiveImage } from '../src/utils/imageSources.js';
import { buildSitemapXml } from '../src/utils/sitemap.js';
import { profile } from '../src/profile.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PUBLIC = resolve(ROOT, 'public');
const read = (path) => readFileSync(resolve(ROOT, path), 'utf8');
const tagsFor = (pathname) => buildSeoHeadTags(pathname);
const byKey = (tags) => new Map(tags.map((tag) => [tag.key, tag]));
const tagText = (tags, key) => tags.find((tag) => tag.key === key)?.text ?? '';
const attr = (tag, name) => tag?.attrs?.[name];

function pngDimensions(buffer) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.ok(buffer.subarray(0, 8).equals(signature), 'File is not a PNG');
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

// --- Canonical domain, route list, and path normalization -------------------
assert.equal(SITE_URL, 'https://www.ayushverma.me');
assert.deepEqual(INDEXABLE_ROUTES, ['/', '/projects']);
assert.deepEqual(PRERENDER_ROUTES, INDEXABLE_ROUTES);
assert.equal(absoluteUrl('/'), 'https://www.ayushverma.me/');
assert.equal(absoluteUrl('/projects'), 'https://www.ayushverma.me/projects');
assert.equal(normalizePath('/#about'), '/');
assert.equal(normalizePath('/projects?x=1#work'), '/projects');
assert.equal(getSeoForPath('/#about'), HOME_SEO);
assert.equal(getSeoForPath('/projects#trackmyfin'), PROJECTS_SEO);
assert.equal(getSeoForPath('/missing-page'), NOT_FOUND_SEO);

// --- Required page titles and descriptions ---------------------------------
assert.equal(HOME_SEO.title, 'Ayush Verma | Software Engineer & Java Developer');
assert.equal(PROJECTS_SEO.title, 'Software Development Projects | Ayush Verma');
const homeDescription = HOME_SEO.description.toLowerCase();
for (const keyword of [
  'java',
  'spring boot',
  'react',
  'rest apis',
  'aws',
  'devops',
  'projects',
  'skills',
  'training',
  'certifications',
]) {
  assert.ok(homeDescription.includes(keyword), `Home description is missing "${keyword}"`);
}
for (const name of ['TrackMyFin', 'TechMart', 'JournalApp', 'Student API']) {
  assert.ok(PROJECTS_SEO.description.includes(name), `Projects description is missing ${name}`);
}
for (const keyword of ['java', 'spring boot', 'react', 'rest apis']) {
  assert.ok(PROJECTS_SEO.description.toLowerCase().includes(keyword));
}
assert.equal(
  SECTION_TITLE_SUGGESTIONS.about,
  'About Ayush Verma | Software Engineer',
);
assert.equal(
  SECTION_TITLE_SUGGESTIONS.skills,
  'Technical Skills | Java, Spring Boot, React & AWS',
);
assert.equal(
  SECTION_TITLE_SUGGESTIONS.training,
  'Training & Certifications | Ayush Verma',
);
assert.equal(
  SECTION_TITLE_SUGGESTIONS.contact,
  'Contact Ayush Verma | Software Engineer',
);
assert.ok(Object.keys(PAGE_SEO).length === 2, 'Only / and /projects should have route metadata');

// --- Managed head tags: uniqueness, canonical, social, preload -------------
const sharedSocialUrls = new Set();
for (const pathname of INDEXABLE_ROUTES) {
  const seo = getSeoForPath(pathname);
  const canonical = absoluteUrl(pathname);
  const tags = tagsFor(pathname);
  const keys = tags.map((tag) => tag.key);
  assert.equal(new Set(keys).size, keys.length, `Duplicate managed head keys on ${pathname}`);

  const map = byKey(tags);
  assert.equal(tagText(tags, 'title'), seo.title);
  assert.equal(attr(map.get('meta:name:description'), 'content'), seo.description);
  assert.equal(attr(map.get('meta:name:robots'), 'content'), seo.robots);
  assert.equal(attr(map.get('meta:name:author'), 'content'), 'Ayush Verma');
  assert.equal(attr(map.get('canonical'), 'href'), canonical);
  assert.equal(attr(map.get('canonical'), 'rel'), 'canonical');
  assert.equal(attr(map.get('meta:property:og:title'), 'content'), seo.title);
  assert.equal(attr(map.get('meta:property:og:description'), 'content'), seo.description);
  assert.equal(attr(map.get('meta:property:og:url'), 'content'), canonical);
  assert.equal(attr(map.get('meta:property:og:type'), 'content'), 'website');
  assert.equal(attr(map.get('meta:name:twitter:card'), 'content'), 'summary_large_image');
  assert.equal(attr(map.get('meta:name:twitter:title'), 'content'), seo.title);
  assert.equal(attr(map.get('meta:name:twitter:description'), 'content'), seo.description);
  assert.equal(attr(map.get('meta:name:twitter:creator'), 'content'), '@AyushVerma7084');

  assert.equal(OG_IMAGE.width, 1200);
  assert.equal(OG_IMAGE.height, 630);
  assert.equal(OG_IMAGE.url, 'https://www.ayushverma.me/og-image.png');
  assert.equal(attr(map.get('meta:property:og:image'), 'content'), OG_IMAGE.url);
  assert.equal(attr(map.get('meta:property:og:image:secure_url'), 'content'), OG_IMAGE.url);
  assert.equal(attr(map.get('meta:property:og:image:width'), 'content'), '1200');
  assert.equal(attr(map.get('meta:property:og:image:height'), 'content'), '630');
  assert.equal(attr(map.get('meta:name:twitter:image'), 'content'), OG_IMAGE.url);
  assert.ok(attr(map.get('meta:property:og:image:alt'), 'content'));
  sharedSocialUrls.add(OG_IMAGE.url);

  // Portrait preload only on the homepage and matching the hero <picture>.
  const preload = map.get('preload:portrait');
  const expectedPreload = getPortraitPreload();
  if (pathname === '/') {
    assert.ok(preload, 'Homepage should preload the portrait');
    assert.equal(attr(preload, 'rel'), 'preload');
    assert.equal(attr(preload, 'as'), 'image');
    assert.equal(attr(preload, 'type'), expectedPreload.type);
    assert.equal(attr(preload, 'href'), expectedPreload.href);
    assert.equal(attr(preload, 'imagesrcset'), expectedPreload.srcSet);
    assert.equal(attr(preload, 'imagesizes'), expectedPreload.sizes);
    assert.equal(attr(preload, 'fetchpriority'), 'high');
    assert.ok('imagesrcset' in preload.attrs, 'Preload attr must use lowercase imagesrcset');
    assert.ok(!('imageSrcSet' in preload.attrs), 'Preload attrs must not use camelCase imageSrcSet');
    assert.ok(existsSync(resolve(PUBLIC, expectedPreload.href.replace(/^\//, ''))));
  } else {
    assert.equal(preload, undefined, `${pathname} should not preload the hero portrait`);
  }
}

// --- Structured data comes from verified content only ----------------------
const EXPECTED_SOCIAL = [
  'https://github.com/Ayushverma-21',
  'https://github.com/ayushverma21-dev',
  'https://www.linkedin.com/in/ayush-verma-850919257/',
  'https://x.com/AyushVerma7084',
  'https://www.facebook.com/profile.php?id=100079740956836',
  'https://www.instagram.com/ayush__2104/',
];
const ALLOWED_URL_PREFIXES = [
  'https://www.ayushverma.me',
  'https://schema.org',
  ...EXPECTED_SOCIAL,
];

function collectUrls(value, output = []) {
  if (typeof value === 'string') {
    if (/^https?:\/\//i.test(value)) output.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectUrls(item, output));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => collectUrls(item, output));
  }
  return output;
}

for (const pathname of INDEXABLE_ROUTES) {
  const map = byKey(tagsFor(pathname));
  const script = map.get('structured-data');
  assert.ok(script, `Missing JSON-LD on ${pathname}`);
  assert.equal(script.attrs.type, 'application/ld+json');
  assert.ok(!script.text.includes('<'), 'JSON-LD must not contain raw "<"');
  assert.ok(!/<\/script/i.test(script.text), 'JSON-LD must not break out of the script tag');

  const data = JSON.parse(script.text);
  assert.equal(data['@context'], 'https://schema.org');
  assert.ok(Array.isArray(data['@graph']));
  const types = data['@graph'].map((node) => node['@type']);
  for (const expected of ['WebSite', 'Person', 'BreadcrumbList', 'CreativeWork']) {
    assert.ok(types.includes(expected), `${pathname} JSON-LD is missing ${expected}`);
  }
  assert.equal(types.includes('ProfilePage'), pathname === '/');
  assert.ok(!types.includes('SoftwareSourceCode'));
  assert.equal(types.filter((type) => type === 'Person').length, 1);
  assert.equal(types.filter((type) => type === 'WebSite').length, 1);
  assert.equal(types.filter((type) => type === 'BreadcrumbList').length, 1);

  const person = data['@graph'].find((node) => node['@type'] === 'Person');
  assert.equal(person['@id'], 'https://www.ayushverma.me/#person');
  assert.equal(person.name, 'Ayush Verma');
  assert.equal(person.jobTitle, 'Software Engineer');
  assert.equal(person.url, 'https://www.ayushverma.me/');
  assert.equal(person.image.url, 'https://www.ayushverma.me/portrait.png');
  assert.equal(person.image.width, 1254);
  assert.equal(person.image.height, 1254);
  assert.deepEqual(person.sameAs, EXPECTED_SOCIAL);
  for (const skill of ['Java', 'Spring Boot', 'React', 'REST APIs', 'AWS', 'DevOps']) {
    assert.ok(person.knowsAbout.includes(skill), `Person.knowsAbout missing ${skill}`);
  }
  assert.ok(
    person.alumniOf.some((school) =>
      school.name === 'Axis Institute of Technology and Management' &&
      school.address?.addressLocality === 'Kanpur',
    ),
  );
  assert.ok(person.alumniOf.some((school) => /AKTU/.test(school.name)));
  assert.equal(
    person.hasCredential.name,
    'Bachelor of Technology (B.Tech) in Computer Science and Engineering',
  );
  assert.equal(person.hasCredential.recognizedBy['@id'], 'https://www.ayushverma.me/#aktu');
  assert.match(person.hasCredential.description, /Axis Institute of Technology and Management/);
  assert.match(person.hasCredential.description, /2022–2026/);

  const breadcrumb = data['@graph'].find((node) => node['@type'] === 'BreadcrumbList');
  const expectedItems = pathname === '/'
    ? [['Home', 'https://www.ayushverma.me/']]
    : [['Home', 'https://www.ayushverma.me/'], ['Projects', 'https://www.ayushverma.me/projects']];
  assert.deepEqual(
    breadcrumb.itemListElement.map((item) => [item.name, item.item, item.position]),
    expectedItems.map(([name, url], index) => [name, url, index + 1]),
  );

  const works = data['@graph'].filter((node) => node['@type'] === 'CreativeWork');
  assert.equal(works.length, profile.projects?.length ?? 4);
  assert.deepEqual(
    works.map((work) => work.name),
    ['TrackMyFin', 'JournalApp', 'Student API', 'TechMart'],
  );
  assert.ok(works.every((work) => work.creator['@id'] === 'https://www.ayushverma.me/#person'));

  const urls = collectUrls(data);
  assert.ok(urls.length > 0);
  for (const url of urls) {
    assert.ok(
      ALLOWED_URL_PREFIXES.some((prefix) => url === prefix || url.startsWith(`${prefix}/`) || url.startsWith(`${prefix}#`) || url.startsWith(`${prefix}?`)),
      `Unexpected/fabricated URL in JSON-LD on ${pathname}: ${url}`,
    );
  }
}

// Serialization must be XSS-safe while remaining valid JSON.
const escaped = serializeStructuredData({ value: '</script><script>alert(1)</script>' });
assert.ok(!escaped.includes('<'));
assert.deepEqual(JSON.parse(escaped), { value: '</script><script>alert(1)</script>' });

// --- 404 / unknown URL metadata --------------------------------------------
const unknownPaths = ['/does-not-exist', '/projects/extra', '/projects/'];
for (const unknown of unknownPaths) {
  const seo = getSeoForPath(unknown);
  if (unknown === '/projects/') {
    assert.equal(seo, PROJECTS_SEO, 'Trailing slash should normalize to /projects metadata');
    continue;
  }
  assert.equal(seo, NOT_FOUND_SEO);
  const tags = tagsFor(unknown);
  const map = byKey(tags);
  assert.equal(tagText(tags, 'title'), NOT_FOUND_SEO.title);
  assert.equal(attr(map.get('meta:name:robots'), 'content'), 'noindex, follow');
  assert.equal(map.get('canonical'), undefined, '404 must not set canonical');
  assert.equal(map.get('meta:property:og:url'), undefined, '404 must not set og:url');
  assert.equal(map.get('structured-data'), undefined, '404 must not emit JSON-LD');
  assert.equal(attr(map.get('meta:name:description'), 'content'), NOT_FOUND_SEO.description);
  const keys = tags.map((tag) => tag.key);
  assert.equal(new Set(keys).size, keys.length, 'Duplicate keys in 404 head');
}

// --- Rendered HTML strings --------------------------------------------------
const homeHtml = renderSeoHeadHtml('/');
assert.ok(!homeHtml.includes('undefined'));
assert.ok(homeHtml.includes('<title data-seo-key="title">Ayush Verma | Software Engineer &amp; Java Developer</title>'));
assert.ok(homeHtml.includes('rel="canonical" href="https://www.ayushverma.me/"'));
assert.ok(homeHtml.includes('data-seo-key="preload:portrait"'));
assert.ok(homeHtml.includes('type="application/ld+json"'));
const notFoundHtml = renderSeoHeadHtml('/missing');
assert.ok(!notFoundHtml.includes('rel="canonical"'));
assert.ok(!notFoundHtml.includes('application/ld+json'));
assert.ok(notFoundHtml.includes('content="noindex, follow"'));

// --- Public files: robots.txt, sitemap.xml, OG image, icons ----------------
const robots = read('public/robots.txt').replace(/\r\n/g, '\n');
assert.ok(robots.includes('User-agent: *'));
assert.ok(robots.includes('Allow: /'));
assert.ok(robots.includes('Sitemap: https://www.ayushverma.me/sitemap.xml'));
assert.ok(!/localhost|vercel\.app/i.test(robots));

const sitemap = read('public/sitemap.xml').replace(/\r\n/g, '\n');
assert.equal(sitemap, buildSitemapXml());
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
assert.deepEqual(locations, ['https://www.ayushverma.me/', 'https://www.ayushverma.me/projects']);
assert.equal(new Set(locations).size, locations.length, 'Sitemap contains duplicate URLs');
assert.ok(!sitemap.includes('#'));
assert.ok(!/localhost|vercel\.app/i.test(sitemap));
assert.ok(!sitemap.includes('<lastmod>'), 'No unverified lastmod values');

const ogBuffer = readFileSync(resolve(PUBLIC, 'og-image.png'));
const ogDimensions = pngDimensions(ogBuffer);
assert.equal(ogDimensions.width, 1200);
assert.equal(ogDimensions.height, 630);
assert.ok(ogBuffer.length > 10_000, 'OG image looks empty');

const appleIcon = readFileSync(resolve(PUBLIC, 'apple-touch-icon.png'));
assert.deepEqual(pngDimensions(appleIcon), { width: 180, height: 180 });
assert.ok(existsSync(resolve(PUBLIC, 'favicon.png')));

// --- Responsive image variants referenced by the manifest exist ------------
for (const source of [
  '/portrait.png',
  '/trackmyfin.png',
  '/techmart.png',
  '/certificates/certifications/eduskills-google-ai-ml.png',
  '/certificates/certifications/infosys-foundation-finishing-school-ai-certificate.png',
  '/certificates/certifications/java-full-stack-virtual-internship.png',
  '/resume-preview/page-1.jpg',
]) {
  const image = getResponsiveImage(source);
  assert.ok(image, `Missing manifest entry for ${source}`);
  assert.ok(existsSync(resolve(PUBLIC, source.slice(1))), `Missing original fallback ${source}`);
  for (const width of image.widths) {
    for (const format of ['avif', 'webp']) {
      const file = resolve(PUBLIC, `${image.base.slice(1)}-${width}.${format}`);
      assert.ok(existsSync(file), `Missing generated image variant: ${file}`);
    }
  }
}

// --- Build, template, and hosting configuration ----------------------------
const indexHtml = read('index.html');
assert.ok(indexHtml.includes('<!--seo-head-start-->'));
assert.ok(indexHtml.includes('<!--seo-head-end-->'));
assert.ok(indexHtml.includes('<div id="root"></div>'));
assert.ok(!/vercel\.app|localhost/i.test(indexHtml));
assert.ok(!/<title/i.test(indexHtml), 'index.html should not hardcode a title; SEO head is injected');
assert.ok(!indexHtml.includes('fonts.googleapis.com') && !indexHtml.includes('fonts.gstatic.com'));
assert.ok(indexHtml.includes('/fonts/fonts.css'));
for (const fontFile of [
  'public/fonts/fonts.css',
  'public/fonts/charis-sil-latin-400-normal.woff2',
  'public/fonts/charis-sil-latin-700-normal.woff2',
  'public/fonts/charis-sil-latin-400-italic.woff2',
  'public/fonts/charis-sil-latin-700-italic.woff2',
  'public/fonts/material-symbols-outlined.woff2',
]) {
  assert.ok(existsSync(resolve(ROOT, fontFile)), `Missing self-hosted font asset: ${fontFile}`);
}
assert.ok(!read('src/styles.css').includes('fonts.googleapis.com'), 'styles.css should not import Google Fonts');
for (const file of ['dist/index.html', 'dist/projects.html']) {
  const built = resolve(ROOT, file);
  if (!existsSync(built)) continue;
  const html = readFileSync(built, 'utf8');
  assert.ok(html.includes('<style data-font-faces>'), `${file} should inline @font-face rules`);
  assert.ok(!html.includes('href="/fonts/fonts.css"'), `${file} should not block on external font CSS`);
}

const pkg = JSON.parse(read('package.json'));
assert.ok(pkg.scripts.build.includes('prerender'));
assert.ok(pkg.scripts.test.includes('check-seo'));
assert.ok(existsSync(resolve(ROOT, 'scripts/prerender.mjs')));

const vercel = JSON.parse(read('vercel.json'));
assert.equal(vercel.cleanUrls, true);
assert.equal(vercel.trailingSlash, false);
assert.ok(vercel.functions?.['api/resume-download.js']?.includeFiles === 'private/**');
assert.ok(!vercel.rewrites, 'No SPA catch-all rewrite: unknown URLs must hard-404');
const headerFor = (source) => vercel.headers?.find((entry) => entry.source === source);
assert.match(
  headerFor('/assets/(.*)')?.headers?.find((header) => header.key === 'Cache-Control')?.value ?? '',
  /immutable/,
);
assert.match(
  headerFor('/sitemap.xml')?.headers?.find((header) => header.key === 'Content-Type')?.value ?? '',
  /application\/xml/,
);
assert.match(
  headerFor('/robots.txt')?.headers?.find((header) => header.key === 'Content-Type')?.value ?? '',
  /text\/plain/,
);

for (const ignoreFile of ['.gitignore', '.vercelignore']) {
  assert.ok(read(ignoreFile).includes('dist-ssr'), `${ignoreFile} should ignore dist-ssr`);
}
assert.ok(existsSync(resolve(ROOT, 'scripts/prerender.mjs')));

console.log('SEO checks passed: metadata, JSON-LD, robots, sitemap, images, 404 rules, and deployment config.');
