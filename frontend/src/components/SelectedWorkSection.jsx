import { useRef, useState } from 'react';
import { safeUrl } from '../profile.js';
import { useGsapCardReveal } from '../animations/useGsapCardReveal.js';
import { useGsapImageHover } from '../animations/useGsapImageHover.js';
import { PROJECT_IMAGE_SIZES } from '../utils/imageSources.js';
import OptionalLink from './OptionalLink.jsx';
import ResponsiveImage from './ResponsiveImage.jsx';
import { Reveal } from './Reveal.jsx';
import {
  AlertCircleIcon,
  LoaderIcon,
} from './Icons.jsx';

const PROJECT_LINK_CLASS = 'group/link inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] uppercase text-ink underline-offset-4 transition hover:text-burnt hover:underline';
const PROJECT_LINK_ARROW_CLASS = 'transition-transform duration-150 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5';

const GALLERY_LAYOUT = [
  'md:col-span-7',
  'md:col-span-5 md:mt-24',
  'md:col-span-5 md:mt-6',
  'md:col-span-6 md:col-start-7 md:-mt-10',
];

const ASPECT_CLASSES = [
  'aspect-[16/10]',
  'aspect-[4/3]',
  'aspect-[4/3]',
  'aspect-[16/10]',
];

export function ProjectCard({
  project,
  index,
  layoutClass,
  reveal = true,
  headingLevel = 3,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const cardRef = useRef(null);
  const screenshot = safeUrl(project.screenshot);
  const resolvedLayoutClass = layoutClass ?? (GALLERY_LAYOUT[index] || 'md:col-span-6');
  const aspectClass = ASPECT_CLASSES[index] || 'aspect-[16/10]';
  const isFeatured = index === 0;
  const hasScreenshot = Boolean(screenshot && !imgFailed);
  const HeadingTag = `h${Math.min(Math.max(headingLevel, 2), 5)}`;
  const ContributionHeadingTag = `h${Math.min(Math.max(headingLevel + 1, 3), 6)}`;

  useGsapCardReveal(cardRef, { enabled: reveal });
  useGsapImageHover(cardRef, 'img');

  const card = (
    <article ref={cardRef} id={`project-${project.id}`} data-gsap-project-card className="group flex flex-col">
      <div
        className={`relative overflow-hidden border border-hairline ${aspectClass} ${
          hasScreenshot
            ? 'bg-white'
            : isFeatured
              ? 'bg-burnt text-white'
              : 'bg-paper-alt text-ink'
        }`}
      >
        {hasScreenshot ? (
          <ResponsiveImage
            src={screenshot}
            alt={`${project.title} — ${project.category} project screenshot`}
            sizes={PROJECT_IMAGE_SIZES}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-6 sm:p-8">
            <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.16em] uppercase opacity-75">
              <span>{String(index + 1).padStart(2, '0')}</span>
              <span>{project.category}</span>
            </div>
            <div>
              <p className="font-display text-2xl font-bold tracking-[-0.03em] sm:text-3xl lg:text-4xl">
                {project.title}
              </p>
              <p className="mt-2 text-xs tracking-[0.08em] uppercase opacity-75">
                {project.stack.slice(0, 3).join(' · ')}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
        <HeadingTag className="font-display text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
          {project.title}
        </HeadingTag>
        <span className="shrink-0 text-xs font-medium tracking-[0.1em] uppercase text-ink-subtle">
          {project.category}
        </span>
      </div>

      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
        {project.description}
      </p>
      {project.contributions?.length > 0 && (
        <div className="mt-5">
          <ContributionHeadingTag className="text-sm font-semibold text-ink">My contributions</ContributionHeadingTag>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-muted">
            {project.contributions.map(item => <li key={item} className="flex gap-2"><span aria-hidden="true">•</span><span>{item}</span></li>)}
          </ul>
        </div>
      )}

      <ul
        aria-label={`${project.title} technologies`}
        className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold tracking-[0.06em] uppercase text-ink-subtle"
      >
        {project.stack.map((tech) => (
          <li
            key={tech}
            className="border border-hairline bg-paper-alt/60 px-2 py-1 transition-colors group-hover:border-hairline/80"
          >
            {tech}
          </li>
        ))}
      </ul>

      {(safeUrl(project.liveUrl) || safeUrl(project.sourceUrl)) && (
        <div className="mt-4 flex flex-wrap gap-5">
          <OptionalLink
            href={project.liveUrl}
            className={PROJECT_LINK_CLASS}
            arrow
            arrowClassName={PROJECT_LINK_ARROW_CLASS}
          >
            Live demo
          </OptionalLink>
          <OptionalLink
            href={project.sourceUrl}
            className={PROJECT_LINK_CLASS}
            arrow
            arrowClassName={PROJECT_LINK_ARROW_CLASS}
          >
            Repository
          </OptionalLink>
        </div>
      )}
    </article>
  );

  const wrapperClass = `scroll-mt-10 ${resolvedLayoutClass}`;

  return reveal ? (
    <Reveal delay={Math.min(index * 20, 100)} className={wrapperClass}>{card}</Reveal>
  ) : (
    <div className={wrapperClass}>{card}</div>
  );
}

export default function SelectedWorkSection({ projects, status, retry }) {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      tabIndex="-1"
      className="bg-paper px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col justify-between gap-4 border-t border-hairline pt-8 md:flex-row md:items-end">
          <div>
            <h2
              id="work-title"
              className="mt-3 font-display text-3xl leading-[1.02] font-semibold tracking-[-0.03em] text-ink sm:text-5xl"
            >
              Built to be useful.
            </h2>
          </div>
          <p className="max-w-xs text-sm text-ink-muted">
            Backend services and full-stack applications across e-commerce, finance, journaling,
            and REST APIs.
          </p>
        </div>

        <div className="mt-6 text-sm text-ink-muted" role="status" aria-live="polite">
          {status === 'loading' && (
            <p className="inline-flex items-center gap-2">
              <LoaderIcon size={14} className="animate-spin" />
              Loading projects…
            </p>
          )}
          {status === 'error' && (
            <div className="flex flex-wrap items-center gap-4">
              <p className="inline-flex items-center gap-2">
                <AlertCircleIcon size={15} className="text-burnt" />
                Projects couldn’t be loaded. Please try again.
              </p>
              <button
                type="button"
                onClick={retry}
                className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold tracking-[0.1em] uppercase text-white shadow-sm transition hover:bg-burnt hover:shadow-md"
              >
                Try again
              </button>
            </div>
          )}
          {status === 'success' && projects.length === 0 && (
            <p>Projects will be added soon.</p>
          )}
          {status === 'success' && projects.length > 0 && (
            <span className="sr-only">Projects loaded.</span>
          )}
        </div>

        {/* Staggered two-column gallery on desktop, reading order stack on mobile */}
        <div
          aria-busy={status === 'loading'}
          className="mt-10 grid grid-cols-1 gap-y-14 md:grid-cols-12 md:gap-x-10 md:gap-y-20 lg:gap-x-14"
        >
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
