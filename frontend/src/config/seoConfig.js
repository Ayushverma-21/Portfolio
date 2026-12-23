/**
 * Single source of truth for canonical site URL, per-route metadata, and
 * indexable routes. Keep this module free of browser/DOM APIs so Vite config,
 * the build-time prerender script, and the React app can all import it.
 */
export const SITE_URL = 'https://www.ayushverma.me';
export const SITE_NAME = 'Ayush Verma';
export const SITE_LOCALE = 'en_US';
export const SITE_LANGUAGE = 'en';
export const TWITTER_HANDLE = '@AyushVerma7084';

export const OG_IMAGE = Object.freeze({
  path: '/og-image.png',
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: 'Ayush Verma — Software Engineer & Java Developer',
});

export const HOME_SEO = Object.freeze({
  path: '/',
  title: 'Ayush Verma | Software Engineer & Java Developer',
  description:
    'Ayush Verma is a Software Engineer skilled in Java, Spring Boot, React, REST APIs, AWS, and DevOps. Explore projects, skills, training, and certifications.',
  robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  indexable: true,
});

export const PROJECTS_SEO = Object.freeze({
  path: '/projects',
  title: 'Software Development Projects | Ayush Verma',
  description:
    "Explore Ayush Verma's software development projects: TrackMyFin, TechMart, JournalApp, and Student API, built with Java, Spring Boot, React, and REST APIs.",
  robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  indexable: true,
});

export const NOT_FOUND_SEO = Object.freeze({
  path: null,
  title: 'Page Not Found | Ayush Verma',
  description:
    "The page you requested could not be found. Explore Ayush Verma's software engineering portfolio, projects, skills, training, and contact information.",
  robots: 'noindex, follow',
  indexable: false,
});

export const PAGE_SEO = Object.freeze({
  '/': HOME_SEO,
  '/projects': PROJECTS_SEO,
});

/** Only these public routes are canonical, indexable, and listed in sitemap.xml. */
export const INDEXABLE_ROUTES = Object.freeze(['/', '/projects']);

/** Static HTML is generated for every indexable route at production build time. */
export const PRERENDER_ROUTES = INDEXABLE_ROUTES;

/**
 * Suggested metadata for scroll-based homepage sections. These are not routes:
 * canonical URLs never include fragments and no separate pages are created.
 * Export kept for future real routes; not emitted in the sitemap.
 */
export const SECTION_TITLE_SUGGESTIONS = Object.freeze({
  about: 'About Ayush Verma | Software Engineer',
  skills: 'Technical Skills | Java, Spring Boot, React & AWS',
  projects: PROJECTS_SEO.title,
  training: 'Training & Certifications | Ayush Verma',
  contact: 'Contact Ayush Verma | Software Engineer',
});

/** Normalize a route pathname: leading slash, no query/hash, no trailing slash except root. */
export function normalizePath(pathname = '/') {
  let clean = typeof pathname === 'string' ? pathname : '/';
  clean = clean.split(/[?#]/, 1)[0].trim();
  if (!clean.startsWith('/')) clean = `/${clean}`;
  clean = clean.replace(/\/{2,}/g, '/');
  if (clean.length > 1) clean = clean.replace(/\/+$/, '');
  return clean || '/';
}

/** Absolute preferred-domain URL for an indexable route path. */
export function absoluteUrl(pathname = '/') {
  const clean = normalizePath(pathname);
  return clean === '/' ? `${SITE_URL}/` : `${SITE_URL}${clean}`;
}

/** Look up metadata for a pathname; unknown paths receive noindex 404 metadata. */
export function getSeoForPath(pathname = '/') {
  return PAGE_SEO[normalizePath(pathname)] || NOT_FOUND_SEO;
}
