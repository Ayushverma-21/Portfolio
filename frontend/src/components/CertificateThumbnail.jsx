import { useState } from 'react';
import { safeUrl } from '../profile.js';
import { CERTIFICATE_THUMB_SIZES } from '../utils/imageSources.js';
import { FileTextIcon, GraduationCapIcon } from './Icons.jsx';
import ResponsiveImage from './ResponsiveImage.jsx';

export default function CertificateThumbnail({ src = '', pdfSrc = '', alt = '', title = 'Certificate' }) {
  const imageSrc = safeUrl(src);
  const pdfUrl = safeUrl(pdfSrc);
  const [imageFailed, setImageFailed] = useState(false);

  // Keep `imageFailed` local per thumbnail; callers can remount by key when
  // replacing a certificate at runtime.
  const hasImage = Boolean(imageSrc && !imageFailed);
  const hasPdf = Boolean(pdfUrl);
  const fallbackLabel = hasPdf ? 'PDF certificate' : 'Certificate preview unavailable';

  return (
    <div
      data-certificate-thumbnail
      className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-sm border border-hairline bg-paper-alt"
    >
      {hasImage ? (
        <ResponsiveImage
          src={imageSrc}
          alt={alt || `${title} certificate preview`}
          sizes={CERTIFICATE_THUMB_SIZES}
          loading="lazy"
          decoding="async"
          draggable="false"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-contain p-2"
        />
      ) : (
        <div
          data-certificate-thumbnail-fallback
          className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-xs leading-snug font-semibold tracking-[0.08em] uppercase text-ink-subtle"
        >
          {hasPdf ? (
            <FileTextIcon size={24} className="text-burnt" />
          ) : (
            <GraduationCapIcon size={24} className="text-burnt" />
          )}
          <span className="max-w-full break-words">{fallbackLabel}</span>
        </div>
      )}
    </div>
  );
}
