/** Single source of truth shared by the main navbar, menu overlay, and footer. */
export const SITE_NAV_ITEMS = [
  { label: 'Home', href: '#home', sectionId: 'home', icon: 'home' },
  { label: 'About', href: '#about', sectionId: 'about', icon: 'person' },
  { label: 'Skills', href: '#skills', sectionId: 'skills', icon: 'layers' },
  { label: 'Projects', href: '/projects', sectionId: 'work', icon: 'work' },
  { label: 'Training & Certifications', href: '#training-certifications', sectionId: 'training-certifications', icon: 'school' },
  { label: 'Contact', href: '#contact', sectionId: 'contact', icon: 'mail' },
];

/**
 * Homepage section ids in navbar order. Scroll-spy derives from this list so
 * reordering SITE_NAV_ITEMS reorders highlighting to match automatically.
 * (Projects keeps its `/projects` route; `work` is its homepage section id.)
 */
export const HOME_SECTION_IDS = SITE_NAV_ITEMS.map((item) => item.sectionId);
