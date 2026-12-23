import { profile, projects, safeUrl } from '../profile.js';
import { EDUCATION } from '../education.js';
import { SITE_LANGUAGE, SITE_NAME, SITE_URL, absoluteUrl, getSeoForPath, normalizePath } from '../config/seoConfig.js';

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PROFILE_PAGE_ID = `${SITE_URL}/#profile-page`;
const WEBSITE_TITLE = `${SITE_NAME} Portfolio`;

/**
 * Verified technologies from the Skills section, education/training, and
 * project stacks in profile.js. No invented skills or metrics are added.
 */
const KNOWN_TECHNOLOGIES = Object.freeze([
  'Java',
  'Spring Framework',
  'Spring Boot',
  'Spring Security',
  'Hibernate',
  'JPA',
  'JDBC',
  'REST APIs',
  'Microservices',
  'API Development',
  'CRUD Operations',
  'JWT',
  'SQL',
  'MySQL',
  'PostgreSQL',
  'MongoDB',
  'Redis',
  'Kafka',
  'MinIO',
  'React',
  'JavaScript',
  'TypeScript',
  'Redux',
  'Tailwind CSS',
  'Bootstrap',
  'HTML',
  'CSS3',
  'Go',
  'Python',
  'C',
  'Linux',
  'Bash Scripting',
  'FastAPI',
  'Apache Tomcat',
  'Git',
  'Docker',
  'Kubernetes',
  'Maven',
  'AWS',
  'IAM',
  'EC2',
  'VPC',
  'RDS',
  'DevOps',
]);

function socialProfiles() {
  const candidates = [
    ...(Array.isArray(profile.github) ? profile.github : [profile.github]),
    profile.linkedin,
    profile.x,
    profile.facebook,
    profile.instagram,
  ];
  return [...new Set(candidates.map(safeUrl).filter((url) => /^https?:\/\//i.test(url)))];
}

function personNode() {
  const graduation = EDUCATION[0];
  const alumniOf = [];
  if (graduation?.institute) {
    alumniOf.push({
      '@type': 'CollegeOrUniversity',
      '@id': `${SITE_URL}/#axis-itm`,
      name: graduation.institute,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Kanpur',
        addressRegion: 'Uttar Pradesh',
        addressCountry: 'IN',
      },
    });
  }
  if (graduation?.university) {
    alumniOf.push({
      '@type': 'CollegeOrUniversity',
      '@id': `${SITE_URL}/#aktu`,
      name: graduation.university,
    });
  }

  const credential = graduation
    ? {
        '@type': 'EducationalOccupationalCredential',
        name: `${graduation.qualification} in ${graduation.specialization}`,
        credentialCategory: 'degree',
        educationalLevel: "Bachelor's Degree",
        description: `${graduation.institute}, Kanpur, ${graduation.duration}`,
        about: graduation.specialization,
        recognizedBy: { '@id': `${SITE_URL}/#aktu` },
      }
    : undefined;

  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: profile.name,
    url: absoluteUrl('/'),
    image: {
      '@type': 'ImageObject',
      url: absoluteUrl(profile.portrait || '/portrait.png'),
      width: 1254,
      height: 1254,
      caption: `Portrait of ${profile.name}`,
    },
    jobTitle: 'Software Engineer',
    description: profile.introduction,
    sameAs: socialProfiles(),
    alumniOf,
    ...(credential ? { hasCredential: credential } : {}),
    knowsAbout: [...KNOWN_TECHNOLOGIES],
  };
}

function websiteNode() {
  const seo = getSeoForPath('/');
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: WEBSITE_TITLE,
    alternateName: SITE_NAME,
    url: absoluteUrl('/'),
    description: seo.description,
    inLanguage: SITE_LANGUAGE,
    publisher: { '@id': PERSON_ID },
  };
}

function profilePageNode() {
  const seo = getSeoForPath('/');
  return {
    '@type': 'ProfilePage',
    '@id': PROFILE_PAGE_ID,
    name: seo.title,
    description: seo.description,
    url: absoluteUrl('/'),
    inLanguage: SITE_LANGUAGE,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
    mainEntity: { '@id': PERSON_ID },
  };
}

function breadcrumbNode(pathname) {
  const clean = normalizePath(pathname);
  const items = clean === '/'
    ? [{ name: 'Home', url: absoluteUrl('/') }]
    : [
        { name: 'Home', url: absoluteUrl('/') },
        { name: 'Projects', url: absoluteUrl('/projects') },
      ];

  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(clean)}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function projectNodes() {
  return projects.map((project) => ({
    '@type': 'CreativeWork',
    '@id': `${SITE_URL}/#project-${project.id}`,
    name: project.title,
    description: project.description,
    genre: project.category,
    keywords: project.stack.join(', '),
    inLanguage: SITE_LANGUAGE,
    creator: { '@id': PERSON_ID },
    isPartOf: { '@id': WEBSITE_ID },
  }));
}

/**
 * Build a JSON-LD graph for an indexable route. Returns null for 404/unknown
 * paths so error pages do not publish entity markup.
 */
export function buildStructuredData(pathname = '/') {
  const clean = normalizePath(pathname);
  const seo = getSeoForPath(clean);
  if (!seo.indexable) return null;

  const graph = [websiteNode(), personNode(), breadcrumbNode(clean)];
  if (clean === '/') graph.push(profilePageNode());
  graph.push(...projectNodes());

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
