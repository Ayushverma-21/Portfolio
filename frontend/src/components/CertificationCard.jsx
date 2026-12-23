import { useEffect, useState } from 'react';
import { safeUrl } from '../profile.js';
import { certificateThumbnail, certificateUrl } from '../certificateUtils.js';
import CertificateThumbnail from './CertificateThumbnail.jsx';
import CredentialActions from './CredentialActions.jsx';
import { FileCheckIcon, TrophyIcon } from './Icons.jsx';
import SkillBadge from './SkillBadge.jsx';

function CertificationMeta({ label, value }) {
  if (!value) return null;

  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">{label}</dt>
      <dd className="mt-1 break-words leading-relaxed text-ink">{value}</dd>
    </div>
  );
}

export default function CertificationCard({ certification = {}, onViewCertificate }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const organizationLogo = safeUrl(certification.organizationLogo);
  const hasLogo = Boolean(organizationLogo && !logoFailed);
  const organization = certification.organization || certification.issuingOrganization || '';
  const supportingOrganization = certification.supportingOrganization || '';
  const credentialType = certification.credentialType || '';
  const certificateNumber = certification.certificateNumber || '';
  const credentialId = certification.credentialId || '';
  const programDates =
    certification.dateRange ||
    [certification.startDate, certification.endDate].filter(Boolean).join(' – ') ||
    certification.issueDate ||
    '';
  const datesLabel =
    certification.dateRange || certification.startDate || certification.endDate ? 'Dates' : 'Issue date';
  const identifierLabel = certificateNumber ? 'Certificate number' : 'Credential ID';
  const identifierValue = certificateNumber || credentialId;
  const titleId = `certification-${certification.id || 'credential'}-title`;

  useEffect(() => {
    setLogoFailed(false);
  }, [organizationLogo]);

  return (
    <article
      data-certificate-card
      data-certification-card
      aria-labelledby={titleId}
      className="flex h-full min-w-0 flex-col rounded-sm border border-hairline bg-paper p-5 shadow-sm transition-[border-color,box-shadow] duration-150 hover:border-burnt/40 hover:shadow-md sm:p-6"
    >
      <CertificateThumbnail
        src={certificateThumbnail(certification)}
        pdfSrc={certificateUrl(certification.certificatePdf)}
        title={certification.title || 'Certification'}
      />

      <div className="mt-4 flex min-w-0 items-start gap-3">
        {hasLogo ? (
          <img
            src={organizationLogo}
            alt={`${organization || 'Issuing organization'} logo`}
            width="48"
            height="48"
            loading="lazy"
            decoding="async"
            onError={() => setLogoFailed(true)}
            className="h-12 w-12 shrink-0 rounded-sm border border-hairline bg-paper-alt object-contain p-1"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-hairline bg-paper-alt text-burnt-deep"
          >
            <TrophyIcon size={20} />
          </span>
        )}

        <div className="min-w-0">
          <h4 id={titleId} className="break-words font-display text-xl leading-snug font-semibold tracking-[-0.02em] text-ink">
            {certification.title}
          </h4>
          {organization && <p className="mt-1 break-words text-sm leading-relaxed font-medium text-ink">{organization}</p>}
          {supportingOrganization && (
            <p className="mt-1 break-words text-xs leading-relaxed text-ink-muted">{supportingOrganization}</p>
          )}
          {credentialType && (
            <p className="mt-3">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-sm border border-hairline bg-paper-alt px-3 py-1.5">
                <FileCheckIcon size={14} className="shrink-0 text-burnt-deep" />
                <span className="min-w-0 break-words text-xs leading-snug font-semibold text-ink-muted">
                  {credentialType}
                </span>
              </span>
            </p>
          )}
        </div>
      </div>

      {(programDates || identifierValue) && (
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <CertificationMeta label={datesLabel} value={programDates} />
          <CertificationMeta label={identifierLabel} value={identifierValue} />
        </dl>
      )}

      {certification.description && (
        <p className="mt-4 break-words text-sm leading-relaxed text-ink-muted">{certification.description}</p>
      )}

      {certification.skills?.length > 0 && (
        <ul aria-label={`Relevant technical skills: ${certification.title || 'certification'}`} className="mt-4 flex flex-wrap gap-1.5">
          {certification.skills.map((skill) => <SkillBadge key={skill} name={skill} />)}
        </ul>
      )}

      <CredentialActions certificate={certification} onViewCertificate={onViewCertificate} />
    </article>
  );
}
