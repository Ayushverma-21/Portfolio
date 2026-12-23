import assert from 'node:assert/strict';
import { fetchProjects, parseProjects } from '../src/projectApi.js';
import { submitContactMessage, validateContactForm } from '../src/contactApi.js';
import {
  checkResumeAvailability,
  MAX_RESUME_BYTES,
  RESUME_UPLOAD_KEY_HEADER,
  uploadResume,
  validateResumeFile,
} from '../src/resumeApi.js';
import { projects, safeUrl } from '../src/profile.js';

const valid = projects.map(({ id, title, category, description, stack, features }) => ({
  id,
  title,
  category,
  description,
  stack,
  features,
}));

assert.equal(parseProjects(valid)[0].title, 'TrackMyFin');
assert.equal(parseProjects(valid)[0].screenshot, '/trackmyfin.png');
assert.deepEqual(parseProjects([]), []);

for (const bad of [
  null,
  {},
  [null],
  [{ ...valid[0], stack: null }],
  [{ ...valid[0], features: [42] }],
  [valid[0], valid[0]],
  [{ ...valid[0], id: 'INVALID!' }],
]) {
  assert.throws(() => parseProjects(bad), /Invalid project response/);
}

const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async (url, options) => {
    assert.equal(url, '/api/projects');
    assert.equal(options.headers.Accept, 'application/json');
    return new Response(JSON.stringify(valid));
  };
  assert.equal((await fetchProjects(new AbortController().signal)).length, 4);

  globalThis.fetch = async () => new Response('failure', { status: 503 });
  await assert.rejects(fetchProjects(), /Project request failed/);

  globalThis.fetch = async () => new Response('<html>wrong upstream</html>');
  await assert.rejects(fetchProjects());

  globalThis.fetch = async () => {
    throw new TypeError('Network unavailable');
  };
  await assert.rejects(fetchProjects(), /Network unavailable/);

  globalThis.fetch = async (_url, { signal }) => {
    signal.throwIfAborted();
  };
  await assert.rejects(fetchProjects(AbortSignal.abort()), { name: 'AbortError' });

  // Contact form validation & API tests
  const invalidErrors = validateContactForm({ name: '', email: 'bad', message: 'short' });
  assert.ok(invalidErrors.name);
  assert.ok(invalidErrors.email);
  assert.ok(invalidErrors.message);
  assert.deepEqual(
    validateContactForm({
      name: 'Ayush',
      email: 'ayush@example.com',
      subject: 'Hello',
      message: 'This is a valid contact message.',
    }),
    {},
  );

  globalThis.fetch = async (url, options) => {
    assert.equal(url, '/api/send-email');
    assert.equal(options.method, 'POST');
    return new Response(
      JSON.stringify({ message: 'Thanks for reaching out. Your message has been sent.' }),
      { status: 200 },
    );
  };
  const sent = await submitContactMessage({
    name: 'Recruiter',
    email: 'recruiter@example.com',
    subject: 'Role',
    message: 'Interested in discussing a backend role.',
  });
  assert.equal(sent.message, 'Thanks for reaching out. Your message has been sent.');

  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        detail: 'Please check the highlighted fields.',
        errors: { email: 'Please enter a valid email address.' },
      }),
      { status: 400 },
    );
  await assert.rejects(
    submitContactMessage({
      name: 'Recruiter',
      email: 'bad',
      message: 'Hello there, checking validation.',
    }),
    (err) => err.fieldErrors?.email === 'Please enter a valid email address.',
  );

  // Protected resume upload & public availability checks
  assert.ok(validateResumeFile(null));
  assert.ok(validateResumeFile(new File(['text'], 'resume.txt', { type: 'text/plain' })));
  const emptyPdf = new File([], 'resume.pdf', { type: 'application/pdf' });
  assert.equal(validateResumeFile(emptyPdf), 'The selected PDF is empty.');
  const invalidExtension = new File(['%PDF-'], 'resume.txt', { type: 'application/pdf' });
  assert.equal(validateResumeFile(invalidExtension), 'Resume must be a PDF file.');
  const oversizedPdf = new File([new Uint8Array(MAX_RESUME_BYTES + 1)], 'resume.pdf', {
    type: 'application/pdf',
  });
  assert.equal(validateResumeFile(oversizedPdf), 'Resume PDF must be 5 MB or smaller.');
  const pdf = new File(['%PDF-1.4\n%%EOF'], 'resume.pdf', { type: 'application/pdf' });
  assert.equal(validateResumeFile(pdf), '');

  globalThis.fetch = async (url, options) => {
    assert.equal(url, '/api/resume');
    assert.equal(options.method, 'HEAD');
    return new Response(null, { status: 200 });
  };
  assert.equal(await checkResumeAvailability(), true);

  globalThis.fetch = async () => new Response('<html>Too large</html>', { status: 413 });
  await assert.rejects(uploadResume(pdf, 'owner-secret'), /HTTP 413/);

  globalThis.fetch = async (url, options) => {
    assert.equal(url, '/api/resume');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Accept, 'application/json');
    assert.equal(options.headers[RESUME_UPLOAD_KEY_HEADER], 'owner-secret');
    assert.equal(options.headers['Content-Type'], undefined);
    assert.ok(options.body instanceof FormData);
    assert.equal(options.body.get('file').name, 'resume.pdf');
    return new Response(JSON.stringify({ status: 'received', message: 'Saved.' }), { status: 200 });
  };
  const uploadedResume = await uploadResume(pdf, 'owner-secret');
  assert.equal(uploadedResume.status, 'received');
} finally {
  globalThis.fetch = originalFetch;
}

for (const url of ['', 'javascript:alert(1)', '//example.com', '/\\example.com']) {
  assert.equal(safeUrl(url), '');
}
assert.equal(safeUrl('/resume.pdf'), '/resume.pdf');
console.log(
  'API checks passed: projects, contact, protected resume upload validation/submission, and download availability.',
);
