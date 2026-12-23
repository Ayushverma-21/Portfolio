import { useState } from 'react';
import { safeUrl } from '../profile.js';
import CertificateThumbnail from './CertificateThumbnail.jsx';
import CredentialActions from './CredentialActions.jsx';
import { BriefcaseIcon } from './Icons.jsx';
import SkillBadge from './SkillBadge.jsx';

function OrganizationLogo({ src = '', name = '' }) {
  const logoSrc = safeUrl(src);
  const [failed, setFailed] = useState(false);

  if (!logoSrc || failed) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-hairline bg-paper-alt text-burnt-deep"
      >
        <BriefcaseIcon size={18} />
      </span>
    );
  }

  return (
    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-hairline bg-white p-1">
      <img
        src={logoSrc}
        alt=""
        width="40"
        height="40"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </span>
  );
}

export default function TrainingCard({ training, onViewCertificate }) {
  const skills = Array.isArray(training?.skills) ? training.skills.filter(Boolean) : [];
  const startDate = training?.startDate || '';
  const endDate = training?.endDate || '';
  const period = [startDate, endDate].filter(Boolean).join(' – ');
  const duration = training?.duration || period;
  const hasCertificate = Boolean(
    safeUrl(training?.certificateImage) || safeUrl(training?.certificatePdf),
  );

  return (
    <article
      data-certificate-card
      data-training-card
      className="group flex h-full min-w-0 flex-col rounded-sm border border-hairline bg-paper p-5 shadow-sm transition-colors duration-150 hover:border-ink/30 hover:shadow-md focus-within:border-ink/30 sm:p-6"
    >
      <CertificateThumbnail
        src={training?.certificateImage || ''}
        pdfSrc={training?.certificatePdf || ''}
        alt={`${training?.title || 'Training'} certificate`}
        title={training?.title || 'Training'}
      />

      <div className="mt-4 flex min-w-0 items-start gap-3">
        <OrganizationLogo src={training?.organizationLogo || ''} name={training?.organization || ''} />
        <div className="min-w-0 flex-1">
          <h4 className="break-words font-display text-xl leading-snug font-semibold tracking-[-0.02em] text-ink">
            {training?.title}
          </h4>
          {training?.organization && (
            <p className="mt-1 break-words text-sm leading-relaxed text-ink-muted">
              {training.organization}
            </p>
          )}
        </div>
      </div>

      {(training?.location || startDate || endDate || duration) && (
        <dl className="mt-4 grid min-w-0 gap-3 text-sm sm:grid-cols-2">
          {training?.location && (
            <div className="min-w-0">
              <dt className="text-xs font-semibold tracking-[0.08em] uppercase text-ink-muted">
                Location
              </dt>
              <dd className="mt-1 break-words leading-relaxed text-ink">{training.location}</dd>
            </div>
          )}
          {startDate && (
            <div className="min-w-0">
              <dt className="text-xs font-semibold tracking-[0.08em] uppercase text-ink-muted">
                Start date
              </dt>
              <dd className="mt-1 break-words leading-relaxed text-ink">{startDate}</dd>
            </div>
          )}
          {endDate && (
            <div className="min-w-0">
              <dt className="text-xs font-semibold tracking-[0.08em] uppercase text-ink-muted">
                End date
              </dt>
              <dd className="mt-1 break-words leading-relaxed text-ink">{endDate}</dd>
            </div>
          )}
          {duration && (
            <div className="min-w-0 sm:col-span-2">
              <dt className="text-xs font-semibold tracking-[0.08em] uppercase text-ink-muted">
                Training duration
              </dt>
              <dd className="mt-1 break-words leading-relaxed text-ink">{duration}</dd>
            </div>
          )}
        </dl>
      )}

      {training?.description && (
        <p className="mt-4 break-words text-sm leading-relaxed text-ink-muted">
          {training.description}
        </p>
      )}

      {skills.length > 0 && (
        <ul
          aria-label={`${training?.title || 'Training'} technologies and skills`}
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {skills.map((skill) => (
            <SkillBadge key={skill} name={skill} />
          ))}
        </ul>
      )}

      {hasCertificate && (
        <div className="sr-only">A certificate preview is available for this training program.</div>
      )}

      <div className="mt-auto">
        <CredentialActions certificate={training || {}} onViewCertificate={onViewCertificate} />
      </div>
    </article>
  );
}
