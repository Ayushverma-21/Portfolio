import { readJson } from './apiClient.js';

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
export const RESUME_UPLOAD_KEY_HEADER = 'X-Resume-Upload-Key';
export const RESUME_ENDPOINT = '/api/resume';
export const RESUME_URL = '/resume.pdf';
export const RESUME_DOWNLOAD_NAME = 'Ayush-Verma-Resume.pdf';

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
