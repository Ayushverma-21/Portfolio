import { createHash, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Owner-only résumé download. The PDF lives in private/resume.pdf (bundled
// into this function via the includeFiles setting in vercel.json) and is
// never served as a static public file. Access requires the server-only
// RESUME_OWNER_PASSWORD environment variable.

const MAX_FAILED_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;
const failedAttempts = new Map();

function passwordDigest(value) {
  return createHash('sha256').update(String(value)).digest();
}

function passwordMatches(supplied, expected) {
  if (typeof supplied !== 'string' || !supplied) return false;
  return timingSafeEqual(passwordDigest(supplied), passwordDigest(expected));
}

function clientKey(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  const first = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '';
  return first || req.socket?.remoteAddress || 'unknown';
}

function recentFailures(key, now) {
  const list = (failedAttempts.get(key) || []).filter((at) => now - at < ATTEMPT_WINDOW_MS);
  if (list.length) failedAttempts.set(key, list);
  else failedAttempts.delete(key);
  return list;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ detail: 'Use GET to download the résumé.' });
  }

  const expected = process.env.RESUME_OWNER_PASSWORD?.trim();
  if (!expected) {
    console.error('Resume download password is not configured (RESUME_OWNER_PASSWORD).');
    return res.status(503).json({ detail: 'Owner download is not configured yet.' });
  }

  const now = Date.now();
  const key = clientKey(req);
  if (recentFailures(key, now).length >= MAX_FAILED_ATTEMPTS) {
    return res.status(429).json({ detail: 'Too many incorrect attempts. Please try again later.' });
  }

  if (!passwordMatches(req.headers?.['x-resume-owner-password'], expected)) {
    const list = recentFailures(key, now);
    list.push(now);
    failedAttempts.set(key, list);
    return res.status(401).json({ detail: 'Incorrect owner password.' });
  }

  failedAttempts.delete(key);

  // The bundled function's working directory / file layout varies between
  // local dev and Vercel, so probe the plausible locations for the
  // includeFiles-bundled private PDF and use the first that reads.
  const candidates = [
    path.join(process.cwd(), 'private', 'resume.pdf'),
    path.join(process.cwd(), '..', 'private', 'resume.pdf'),
    '/var/task/private/resume.pdf',
    fileURLToPath(new URL('../private/resume.pdf', import.meta.url)),
    fileURLToPath(new URL('../../private/resume.pdf', import.meta.url)),
    fileURLToPath(new URL('./private/resume.pdf', import.meta.url)),
  ];

  let data = null;
  let lastError = null;
  for (const candidate of [...new Set(candidates)]) {
    try {
      data = await readFile(candidate);
      break;
    } catch (error) {
      lastError = error;
    }
  }

  if (!data) {
    console.error('Could not read the private résumé PDF.', {
      tried: [...new Set(candidates)],
      code: lastError?.code,
    });
    return res.status(500).json({ detail: 'Could not prepare the résumé download.' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="Ayush-Verma-Resume.pdf"');
  res.setHeader('Content-Length', String(data.length));
  return res.status(200).send(data);
}
