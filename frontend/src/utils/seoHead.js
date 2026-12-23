import {
  OG_IMAGE,
  SITE_LOCALE,
  SITE_NAME,
  TWITTER_HANDLE,
  absoluteUrl,
  getSeoForPath,
} from '../config/seoConfig.js';
import { buildStructuredData } from './structuredData.js';
import { getPortraitPreload } from './imageSources.js';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(value = '') {
  return escapeHtml(value).replace(/"/g, '&quot;');
}

/** Escape JSON-LD for inline script safety while keeping valid JSON. */
export function serializeStructuredData(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function metaName(name, content) {
  return {
    tag: 'meta',
    key: `meta:name:${name}`,
    attrs: { name, content },
  };
}

function metaProperty(property, content) {
  return {
    tag: 'meta',
    key: `meta:property:${property}`,
    attrs: { property, content },
  };
}

/**
 * Route metadata as serializable tag descriptors shared by:
 * - Vite dev/build head injection
 * - the production prerender script
 * - the runtime <SEO /> route head manager
 */
export function buildSeoHeadTags(pathname = '/') {
  const seo = getSeoForPath(pathname);
  const canonical = seo.indexable ? absoluteUrl(seo.path) : '';
  const tags = [];

  tags.push({ tag: 'title', key: 'title', text: seo.title });
  tags.push(metaName('description', seo.description));
  tags.push(metaName('author', SITE_NAME));
  tags.push(metaName('robots', seo.robots));
  if (canonical) {
    tags.push({
      tag: 'link',
      key: 'canonical',
      attrs: { rel: 'canonical', href: canonical },
    });
  }

  // Open Graph
  tags.push(metaProperty('og:type', 'website'));
  tags.push(metaProperty('og:site_name', SITE_NAME));
  tags.push(metaProperty('og:locale', SITE_LOCALE));
  tags.push(metaProperty('og:title', seo.title));
  tags.push(metaProperty('og:description', seo.description));
  if (canonical) tags.push(metaProperty('og:url', canonical));
  tags.push(metaProperty('og:image', OG_IMAGE.url));
  tags.push(metaProperty('og:image:secure_url', OG_IMAGE.url));
  tags.push(metaProperty('og:image:type', OG_IMAGE.type));
  tags.push(metaProperty('og:image:width', String(OG_IMAGE.width)));
  tags.push(metaProperty('og:image:height', String(OG_IMAGE.height)));
  tags.push(metaProperty('og:image:alt', OG_IMAGE.alt));

  // Twitter / X card
  tags.push(metaName('twitter:card', 'summary_large_image'));
  tags.push(metaName('twitter:title', seo.title));
  tags.push(metaName('twitter:description', seo.description));
  tags.push(metaName('twitter:image', OG_IMAGE.url));
  tags.push(metaName('twitter:image:alt', OG_IMAGE.alt));
  tags.push(metaName('twitter:creator', TWITTER_HANDLE));

  // Preload the AVIF hero portrait only on the homepage, matching Hero's <picture> sizes.
  if (seo.indexable && seo.path === '/') {
    const preload = getPortraitPreload();
    if (preload) {
      tags.push({
        tag: 'link',
        key: 'preload:portrait',
        attrs: {
          rel: 'preload',
          as: 'image',
          type: preload.type,
          href: preload.href,
          imagesrcset: preload.srcSet,
          imagesizes: preload.sizes,
          fetchpriority: 'high',
        },
      });
    }
  }

  const structuredData = buildStructuredData(seo.path || pathname);
  if (structuredData) {
    tags.push({
      tag: 'script',
      key: 'structured-data',
      attrs: { type: 'application/ld+json' },
      text: serializeStructuredData(structuredData),
    });
  }

  return tags;
}

function serializeTag(tag) {
  const keyAttr = `data-seo-key="${escapeAttr(tag.key)}"`;

  if (tag.tag === 'title') {
    return `<title ${keyAttr}>${escapeHtml(tag.text)}</title>`;
  }

  const attrs = Object.entries(tag.attrs || {})
    .map(([name, value]) => `${name}="${escapeAttr(value)}"`)
    .join(' ');

  if (tag.tag === 'meta' || tag.tag === 'link') {
    return `<${tag.tag} ${keyAttr} ${attrs} />`;
  }

  if (tag.tag === 'script') {
    return `<script ${keyAttr} ${attrs}>${tag.text}</script>`;
  }

  return '';
}

/** Render managed head tags as HTML for initial HTML / prerendered pages. */
export function renderSeoHeadHtml(pathname = '/') {
  return buildSeoHeadTags(pathname)
    .map((tag) => `    ${serializeTag(tag)}`)
    .join('\n');
}

/**
 * Reconcile document.head with the route's managed tags. Existing prerendered
 * elements are adopted by data-seo-key so SPA navigation never duplicates tags.
 */
export function applySeoHeadTags(tags, doc = document) {
  if (!doc?.head) return;
  const head = doc.head;
  const existing = new Map();
  for (const element of head.querySelectorAll('[data-seo-key]')) {
    existing.set(element.getAttribute('data-seo-key'), element);
  }

  const activeKeys = new Set();
  for (const tag of tags) {
    activeKeys.add(tag.key);
    let element = existing.get(tag.key);
    let isNew = false;
    if (element && element.tagName.toLowerCase() !== tag.tag) {
      element.remove();
      element = null;
    }
    if (!element) {
      element = doc.createElement(tag.tag);
      element.setAttribute('data-seo-key', tag.key);
      isNew = true;
    }

    const attrs = tag.attrs || {};
    for (const attribute of [...element.attributes]) {
      if (attribute.name === 'data-seo-key') continue;
      if (!Object.prototype.hasOwnProperty.call(attrs, attribute.name)) {
        element.removeAttribute(attribute.name);
      }
    }
    for (const [name, value] of Object.entries(attrs)) {
      const stringValue = String(value);
      if (element.getAttribute(name) !== stringValue) element.setAttribute(name, stringValue);
    }
    if (tag.tag === 'title' || tag.tag === 'script') {
      if (element.textContent !== tag.text) element.textContent = tag.text;
    }
    // Set every attribute before insertion so preload links never appear in
    // the document half-configured (rel without href), which browsers flag.
    if (isNew) head.appendChild(element);
  }

  for (const [key, element] of existing) {
    if (!activeKeys.has(key)) element.remove();
  }
}
