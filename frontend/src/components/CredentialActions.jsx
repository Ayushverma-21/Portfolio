import { safeUrl } from '../profile.js';
import { isPdfUrl } from '../certificateUtils.js';
import { ArrowUpRightIcon, DownloadIcon } from './Icons.jsx';

const ACTION_BASE_CLASS =
  'inline-flex min-h-11 w-full min-w-0 items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-xs leading-snug font-semibold tracking-[0.12em] uppercase transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-2 focus-visible:ring-offset-paper';

const VIEW_CERTIFICATE_CLASS = `${ACTION_BASE_CLASS} border border-ink bg-ink text-white hover:border-burnt hover:bg-burnt hover:text-white`;
const SECONDARY_ACTION_CLASS = `${ACTION_BASE_CLASS} border border-hairline bg-paper-alt text-ink hover:border-ink hover:text-burnt`;

export function certificateFileUrl(certificate = {}) {
  return safeUrl(certificate.certificatePdf) || safeUrl(certificate.certificateImage);
}

export function verificationUrl(certificate = {}) {
  return safeUrl(certificate.verificationUrl);
}

export default function CredentialActions({
  certificate,
  onViewCertificate,
  showDownload = false,
  className = '',
}) {
  const hasCertificate = Boolean(
    safeUrl(certificate?.certificateImage) || safeUrl(certificate?.certificatePdf),
  );
  const certificatePdfHref = safeUrl(certificate?.certificatePdf);
  const pdfHref = certificatePdfHref && isPdfUrl(certificatePdfHref) ? certificatePdfHref : '';
  const verifyHref = verificationUrl(certificate);
  const downloadHref = showDownload ? certificateFileUrl(certificate) : '';

  return (
    <div className={`flex flex-col gap-2 pt-4 sm:flex-row ${className}`}>
      {hasCertificate && (
        pdfHref ? (
          <a
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`${VIEW_CERTIFICATE_CLASS} sm:flex-1`}
            data-certificate-action
          >
            <span className="min-w-0 break-words">View Certificate</span>
            <ArrowUpRightIcon size={14} className="shrink-0" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onViewCertificate?.(certificate)}
            className={`${VIEW_CERTIFICATE_CLASS} sm:flex-1`}
            data-certificate-action
          >
            <span className="min-w-0 break-words">View Certificate</span>
            <ArrowUpRightIcon size={14} className="shrink-0" />
          </button>
        )
      )}

      {verifyHref && (
        <a
          href={verifyHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`${SECONDARY_ACTION_CLASS} sm:flex-1`}
          data-certificate-action
        >
          <span className="min-w-0 break-words">Verify Credential</span>
          <ArrowUpRightIcon size={14} className="shrink-0" />
        </a>
      )}

      {downloadHref && (
        <a
          href={downloadHref}
          download={certificate?.title || 'certificate'}
          className={`${SECONDARY_ACTION_CLASS} sm:flex-1`}
          data-certificate-action
        >
          <DownloadIcon size={14} className="shrink-0" />
          <span className="min-w-0 break-words">Download</span>
        </a>
      )}
    </div>
  );
}
