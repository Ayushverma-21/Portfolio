import { safeUrl } from './profile.js';

/** Return a usable certificate URL, or an empty string. */
export function certificateUrl(value) {
  return safeUrl(value);
}

/** Certificate image shown on cards; the PDF alone uses a document placeholder. */
export function certificateThumbnail(entry = {}) {
  return certificateUrl(entry.certificateImage || entry.certificateThumbnail);
}

/** Prefer the original PDF when available, otherwise preview the original image. */
export function certificateViewSource(entry = {}) {
  return certificateUrl(entry.certificatePdf) || certificateUrl(entry.certificateImage);
}

/** Original certificate source used for downloads. */
export function certificateDownloadSource(entry = {}) {
  return certificateViewSource(entry);
}

export function hasCertificate(entry = {}) {
  return Boolean(certificateViewSource(entry));
}

export function isPdfUrl(url = '') {
  const cleanUrl = String(url).trim().split(/[?#]/, 1)[0].toLowerCase();
  return cleanUrl.endsWith('.pdf');
}

/** Verification links must be valid official web URLs and never local placeholders. */
export function validVerificationUrl(value) {
  const url = safeUrl(value);
  return /^https?:\/\//i.test(url) ? url : '';
}

export function fileNameFromUrl(url = '', fallback = 'certificate') {
  try {
    const baseUrl = typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
    const pathName = new URL(url, baseUrl).pathname;
    const fileName = decodeURIComponent(pathName.split('/').pop() || '');
    return fileName || fallback;
  } catch {
    return fallback;
  }
}
