import { profile } from './profile.js';

export const pageTitle = `${profile.name} | ${profile.title}`;
export const pageDescription = `${profile.name}, 2026 Computer Science graduate. Java, Spring Boot, REST APIs, SQL, and React. Explore TechMart, TrackMyFin, and JournalApp.`;

export function metadataTags() {
  return [
    { tag: 'meta', attrs: { name: 'description', content: pageDescription } },
    { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
    { tag: 'meta', attrs: { property: 'og:title', content: pageTitle } },
    { tag: 'meta', attrs: { property: 'og:description', content: pageDescription } },
    { tag: 'meta', attrs: { property: 'og:image', content: profile.portrait } },
    { tag: 'meta', attrs: { property: 'og:image:alt', content: `Portrait of ${profile.name}` } },
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: pageTitle } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: pageDescription } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: profile.portrait } },
  ];
}
