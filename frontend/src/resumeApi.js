import { readJson } from './apiClient.js';

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
export const RESUME_UPLOAD_KEY_HEADER = 'X-Resume-Upload-Key';
export const RESUME_ENDPOINT = '/api/resume';
export const RESUME_DOWNLOAD_NAME = 'Ayush-Verma-Resume.pdf';
// The original PDF lives outside public/ (private/resume.pdf) and is only
// served by the password-protected endpoint below — never link to it directly.
export const RESUME_DOWNLOAD_ENDPOINT = '/api/resume-download';
export const RESUME_OWNER_PASSWORD_HEADER = 'x-resume-owner-password';
// Visitors preview rendered page images instead of the PDF file itself.
// Regenerate with: python scripts/generate-resume-preview.py
export const RESUME_PREVIEW_MANIFEST_URL = '/resume-preview/manifest.json';
export const RESUME_PREVIEW_IMAGES = ['/resume-preview/page-1.jpg'];

/**
 * Download the original résumé PDF after verifying the owner password with
 * the server. Throws an Error carrying the server message on failure.
 */
export async function downloadResumeForOwner(password, signal) {
  const response = await fetch(RESUME_DOWNLOAD_ENDPOINT, {
    method: 'GET',
    signal,
    headers: { [RESUME_OWNER_PASSWORD_HEADER]: password },
    cache: 'no-store',
  });

  if (!response.ok) {
    const payload = await readJson(response);
    const serverMessage =
      (typeof payload?.detail === 'string' && payload.detail.trim()) ||
      (typeof payload?.message === 'string' && payload.message.trim());
    const error = new Error(serverMessage || 'Could not download the résumé. Please try again.');
    error.status = response.status;
    throw error;
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = RESUME_DOWNLOAD_NAME;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function validateResumeFile(file) {
  if (!file) return 'Choose a PDF résumé.';
  if (file.size === 0) return 'The selected PDF is empty.';
  if (file.size > MAX_RESUME_BYTES) return 'Résumé PDF must be 5 MB or smaller.';

  const name = typeof file.name === 'string' ? file.name : '';
  if (!name.toLowerCase().endsWith('.pdf')) return 'Résumé must be a PDF file.';

  return '';
}

export async function checkResumeAvailability(signal) {
  const response = await fetch(RESUME_ENDPOINT, {
    method: 'HEAD',
    signal,
    headers: { Accept: 'application/pdf' },
  });
  return response.ok;
}

export async function uploadResume(file, uploadKey, signal) {
  const validationError = validateResumeFile(file);
  if (validationError) throw new Error(validationError);

  const form = new FormData();
  form.append('file', file);

  const response = await fetch(RESUME_ENDPOINT, {
    method: 'POST',
    signal,
    headers: {
      Accept: 'application/json',
      [RESUME_UPLOAD_KEY_HEADER]: uploadKey,
    },
    body: form,
  });

  const payload = await readJson(response);

  if (!response.ok) {
    const serverMessage =
      (typeof payload?.detail === 'string' && payload.detail.trim()) ||
      (typeof payload?.message === 'string' && payload.message.trim());
    const status = response.status ? ` (HTTP ${response.status})` : '';
    throw new Error(serverMessage || `Could not upload résumé. Please try again.${status}`);
  }

  return payload;
}
