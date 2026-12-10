import { GraduationCapIcon } from './Icons.jsx';

export default function EducationCard({ education }) {
  const score = `${education.scoreLabel ? `${education.scoreLabel} ` : ''}${education.score}`;

  return (
    <article
      data-education-card
      className="flex h-full min-w-0 flex-col rounded-sm border border-hairline bg-paper p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <span
          aria-hidden="true"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-hairline bg-paper-alt text-burnt-deep"
        >
          <GraduationCapIcon size={20} />
        </span>
        <span className="inline-flex shrink-0 items-center rounded-full border border-hairline bg-paper-alt px-3 py-1.5 text-xs font-semibold tracking-[0.04em] text-burnt-deep">
          {score}
        </span>
      </div>

      <div className="mt-4 min-w-0">
        <h3 className="break-words font-display text-xl leading-snug font-semibold tracking-[-0.02em] text-ink">
          {education.qualification}
        </h3>
        {education.specialization && (
          <p className="mt-2 break-words text-sm leading-relaxed text-ink-muted">
            {education.specialization}
          </p>
        )}
      </div>

      <div className="mt-4 min-w-0 border-t border-hairline pt-4">
        <p className="break-words text-sm leading-relaxed font-medium text-ink">
          {education.institute}
        </p>
        {education.university && (
          <p className="mt-2 break-words text-sm leading-relaxed text-ink-muted">
            <span className="font-semibold text-ink">Affiliated University: </span>
            {education.university}
          </p>
        )}
      </div>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-xs font-semibold tracking-[0.08em] uppercase text-ink-muted">
            Location
          </dt>
          <dd className="mt-1 break-words leading-relaxed text-ink">
            {education.location}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs font-semibold tracking-[0.08em] uppercase text-ink-muted">
            {education.durationLabel}
          </dt>
          <dd className="mt-1 break-words leading-relaxed text-ink">
            {education.duration}
          </dd>
        </div>
      </dl>
    </article>
  );
}
