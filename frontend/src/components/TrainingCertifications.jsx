import { useCallback, useRef, useState } from 'react';
import { hasCertificate } from '../certificateUtils.js';
import { CERTIFICATIONS } from '../data/certifications.js';
import { TRAINING_PROGRAMS as TRAINING } from '../data/training.js';
import { useCertificateAnimation } from '../animations/useCertificateAnimation.js';
import CertificatePreviewModal from './CertificatePreviewModal.jsx';
import CertificationCard from './CertificationCard.jsx';
import TrainingCard from './TrainingCard.jsx';

const CARD_GRID_CLASS = 'mt-5 grid auto-rows-fr grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6';

export default function TrainingCertifications() {
  const sectionRef = useRef(null);
  const [activeCertificate, setActiveCertificate] = useState(null);

  useCertificateAnimation(sectionRef, {
    dependencies: [TRAINING.length, CERTIFICATIONS.length],
  });

  const openCertificate = useCallback((certificate) => {
    if (hasCertificate(certificate)) setActiveCertificate(certificate);
  }, []);
  const closeCertificate = useCallback(() => setActiveCertificate(null), []);

  return (
    <section
      ref={sectionRef}
      id="training-certifications"
      aria-labelledby="training-certifications-title"
      tabIndex="-1"
      className="border-t border-hairline bg-paper px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="max-w-3xl">
          <p data-certificate-heading className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
            PROFESSIONAL DEVELOPMENT
          </p>
          <h2
            data-certificate-heading
            id="training-certifications-title"
            className="mt-3 break-words font-display text-4xl leading-[0.98] font-bold tracking-[-0.03em] text-ink sm:text-6xl"
          >
            Training &amp; Certifications
          </h2>
          <p data-certificate-heading className="mt-5 max-w-2xl break-words text-sm leading-relaxed text-ink-muted sm:text-base">
            Continuously expanding my technical expertise through hands-on training, professional certifications, and practical learning experiences.
          </p>
        </div>

        <div className="mt-12 min-w-0" aria-labelledby="professional-training-title">
          <h3 id="professional-training-title" className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
            Professional Training
          </h3>

          {TRAINING.length > 0 ? (
            <div className={CARD_GRID_CLASS}>
              {TRAINING.map((training) => (
                <TrainingCard
                  key={training.id}
                  training={training}
                  onViewCertificate={() => openCertificate(training)}
                />
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-sm border border-hairline bg-paper-alt p-5 text-sm text-ink-muted">
              Professional training will appear here once verified details are added.
            </p>
          )}
        </div>

        <div className="mt-14 min-w-0" aria-labelledby="certifications-title">
          <h3 id="certifications-title" className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
            Certifications
          </h3>

          {CERTIFICATIONS.length > 0 ? (
            <div className={CARD_GRID_CLASS}>
              {CERTIFICATIONS.map((certification) => (
                <CertificationCard
                  key={certification.id}
                  certification={certification}
                  onViewCertificate={() => openCertificate(certification)}
                />
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-sm border border-hairline bg-paper-alt p-5 text-sm text-ink-muted">
              Verified certifications will appear here when credential details and certificate files are provided.
            </p>
          )}
        </div>
      </div>

      <CertificatePreviewModal
        open={Boolean(activeCertificate)}
        certificate={activeCertificate}
        onClose={closeCertificate}
      />
    </section>
  );
}
