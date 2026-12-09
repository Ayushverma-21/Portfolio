import { useEffect, useRef, useState } from 'react';
import { createRequestTimeout } from '../apiClient.js';
import {
  checkResumeAvailability,
  RESUME_DOWNLOAD_NAME,
  RESUME_ENDPOINT,
  uploadResume,
  validateResumeFile,
} from '../resumeApi.js';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  DownloadIcon,
  FileCheckIcon,
  FileTextIcon,
  KeyIcon,
  LoaderIcon,
  UploadIcon,
} from './Icons.jsx';

export default function ResumeSection() {
  const [available, setAvailable] = useState(false);
  const [file, setFile] = useState(null);
  const [uploadKey, setUploadKey] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitState, setSubmitState] = useState('idle');
  const [downloadVersion, setDownloadVersion] = useState(0);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    checkResumeAvailability(controller.signal)
      .then((isAvailable) => {
        if (!controller.signal.aborted) setAvailable(isAvailable);
      })
      .catch(() => {
        if (!controller.signal.aborted) setAvailable(false);
      });
    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    const validationError = validateResumeFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (!uploadKey) {
      setError('Enter the résumé upload key.');
      return;
    }

    setSubmitState('submitting');
    const request = createRequestTimeout(30000);

    try {
      const result = await uploadResume(file, uploadKey, request.signal);
      setAvailable(true);
      window.dispatchEvent(new Event('resume-updated'));
      setDownloadVersion((version) => version + 1);
      setMessage(result?.message || 'Résumé uploaded. Visitors can now download it.');
      setFile(null);
      setUploadKey('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (uploadError) {
      setError(
        uploadError.name === 'AbortError'
          ? 'Upload timed out. Please try again.'
          : uploadError.message || 'Could not upload résumé. Please try again.',
      );
    } finally {
      request.clear();
      setSubmitState('idle');
    }
  }

  const downloadUrl = downloadVersion
    ? `${RESUME_ENDPOINT}?v=${downloadVersion}`
    : RESUME_ENDPOINT;

  return (
    <section
      id="resume"
      aria-labelledby="resume-title"
      className="border-t border-hairline bg-paper-alt px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center border border-hairline bg-paper text-burnt shadow-sm">
              <FileTextIcon size={20} />
            </span>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink-muted">
              Résumé
            </p>
          </div>
          <h2
            id="resume-title"
            className="mt-4 font-display text-4xl leading-[0.98] font-bold tracking-[-0.03em] sm:text-6xl"
          >
            Download my resume
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
            A closer look at my skills, education, and projects. Download the PDF when available.
          </p>

          <div className="mt-5 flex flex-wrap gap-2 text-[10px] font-semibold tracking-[0.1em] uppercase text-ink-subtle">
            <span className="inline-flex items-center gap-1.5 border border-hairline bg-paper px-2.5 py-1.5">
              <FileCheckIcon size={12} />
              PDF document
            </span>
            <span className="border border-hairline bg-paper px-2.5 py-1.5">Max 5 MB</span>
          </div>

          <div className="mt-8">
            {available ? (
              <a
                href={downloadUrl}
                download={RESUME_DOWNLOAD_NAME}
                className="group inline-flex items-center border border-ink bg-ink pl-5 text-xs font-semibold tracking-[0.14em] uppercase text-white shadow-sm transition hover:border-burnt hover:shadow-md"
              >
                <span className="pr-4">Download Resume</span>
                <span className="flex h-10 w-10 items-center justify-center bg-burnt text-white transition group-hover:bg-burnt-bright">
                  <DownloadIcon size={16} />
                </span>
              </a>
            ) : (
              <p className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted">
                <FileTextIcon size={15} />
                No résumé uploaded yet.
              </p>
            )}
          </div>
        </div>

        <details className="self-start rounded-sm border border-hairline bg-paper lg:col-span-6 lg:col-start-7">
          <summary className="cursor-pointer px-6 py-5 text-sm font-semibold">Portfolio owner: update resume</summary>
        <form
          onSubmit={handleSubmit}
          noValidate
          aria-label="Upload resume for website download"
          className="flex flex-col gap-5 rounded-sm border border-hairline bg-paper p-6 shadow-sm lg:col-span-6 lg:col-start-7 sm:p-8"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-hairline bg-paper-alt text-burnt">
              <UploadIcon size={16} />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink-muted">
                Website owner upload
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Add or replace the public PDF. PDF only, maximum 5 MB. Uploads require the server’s protected key.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="resume-file"
              className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-ink-muted"
            >
              <FileTextIcon size={13} />
              Resume PDF
            </label>
            <input
              ref={fileInputRef}
              id="resume-file"
              name="file"
              type="file"
              accept="application/pdf,.pdf"
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'resume-form-error' : undefined}
              onChange={(event) => {
                setFile(event.target.files?.[0] || null);
                setError('');
                setMessage('');
              }}
              className="mt-2 w-full cursor-pointer border border-hairline bg-transparent p-2.5 text-sm text-ink transition file:mr-4 file:cursor-pointer file:border-0 file:bg-paper-alt file:px-3 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-[0.08em] file:text-ink hover:border-ink/35"
            />
          </div>

          <div>
            <label
              htmlFor="resume-upload-key"
              className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-ink-muted"
            >
              <KeyIcon size={13} />
              Upload key
            </label>
            <input
              id="resume-upload-key"
              name="uploadKey"
              type="password"
              value={uploadKey}
              onChange={(event) => {
                setUploadKey(event.target.value);
                setError('');
                setMessage('');
              }}
              autoComplete="off"
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'resume-form-error' : undefined}
              placeholder="Owner key"
              className="mt-2 w-full border-b border-hairline bg-transparent py-2.5 text-sm text-ink transition placeholder:text-ink-subtle/70 focus:border-burnt focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitState === 'submitting'}
            aria-busy={submitState === 'submitting'}
            className="group inline-flex w-fit items-center border border-ink bg-ink pl-5 text-xs font-semibold tracking-[0.14em] uppercase text-white shadow-sm transition hover:border-burnt hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="pr-4">{submitState === 'submitting' ? 'Uploading…' : 'Upload Resume'}</span>
            <span className="flex h-10 w-10 items-center justify-center bg-burnt text-white transition group-hover:bg-burnt-bright">
              {submitState === 'submitting' ? (
                <LoaderIcon size={16} className="animate-spin" />
              ) : (
                <UploadIcon size={16} />
              )}
            </span>
          </button>

          <div role="status" aria-live="polite" className="min-h-4 text-xs">
            {message && (
              <p className="inline-flex items-start gap-2 font-medium text-ink">
                <CheckCircleIcon size={14} className="mt-px text-burnt" />
                <span>{message}</span>
              </p>
            )}
          </div>
          {error && (
            <p id="resume-form-error" role="alert" className="inline-flex items-start gap-2 text-xs font-medium text-burnt">
              <AlertCircleIcon size={14} className="mt-px" />
              <span>{error}</span>
            </p>
          )}
        </form>
        </details>
      </div>
    </section>
  );
}
