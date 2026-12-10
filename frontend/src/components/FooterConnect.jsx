import { useEffect, useRef, useState } from 'react';
import { contactLinks } from '../contact.js';
import { MailIcon } from './Icons.jsx';
import FooterSocialLinks, { isFooterEmailVisible } from './FooterSocialLinks.jsx';

const CONNECT_DESCRIPTION =
  'Feel free to connect on social media or reach out directly via email.';
const COPY_RESET_MS = 2000;

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Clipboard API can be unavailable on insecure or older browsers.
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } finally {
    textarea.remove();
  }

  if (!copied) throw new Error('Clipboard copy was not permitted.');
}

export default function FooterConnect({ profile = {} }) {
  const [copyState, setCopyState] = useState('idle'); // idle | copied | error
  const resetTimer = useRef(null);
  const { emailLinks } = contactLinks(profile);
  const email = emailLinks.find(({ address }) => isFooterEmailVisible(address))?.address || '';
  const emailHref = email ? `mailto:${email}` : '';

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  function scheduleReset() {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopyState('idle'), COPY_RESET_MS);
  }

  async function copyEmail() {
    if (!email) return;

    try {
      await copyText(email);
      setCopyState('copied');
      window.dispatchEvent(new CustomEvent('footer-email-copied'));
    } catch {
      setCopyState('error');
    }
    scheduleReset();
  }

  const copyLabel = copyState === 'copied' ? 'Copied!' : copyState === 'error' ? 'Copy failed' : 'Copy';

  return (
    <section aria-labelledby="footer-connect-title" data-footer-column className="min-w-0 md:col-span-2 lg:col-span-1">
      <div className="relative mb-3 w-fit pb-1">
        <h3
          id="footer-connect-title"
          className="text-[11px] font-semibold tracking-[0.22em] uppercase text-ink-muted"
        >
          Connect
        </h3>
        <span
          aria-hidden="true"
          data-footer-heading-underline
          className="absolute inset-x-0 -bottom-1 h-px origin-left bg-ink-muted"
        />
      </div>

      <p className="max-w-md text-sm leading-relaxed text-ink-muted">
        {CONNECT_DESCRIPTION}
      </p>

      {email && (
        <div className="mt-3 flex max-w-full flex-wrap items-center gap-2 rounded-md border border-hairline bg-paper-alt px-3 py-2">
          <span aria-hidden="true" className="inline-flex shrink-0 text-ink-muted">
            <MailIcon size={16} />
          </span>
          <a
            href={emailHref}
            className="min-w-0 max-w-full flex-1 break-all text-sm font-medium text-ink underline-offset-4 transition-colors duration-300 hover:text-burnt hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-4 focus-visible:ring-offset-paper-alt"
          >
            {email}
          </a>
          <button
            type="button"
            data-footer-copy
            onClick={copyEmail}
            aria-label="Copy email address"
            className="inline-flex min-h-9 min-w-[72px] shrink-0 cursor-pointer items-center justify-center rounded-sm border border-hairline bg-paper px-3 py-1.5 text-xs font-semibold text-ink-muted transition-[color,background-color,border-color] duration-300 hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-4 focus-visible:ring-offset-paper-alt"
          >
            {copyLabel}
          </button>
        </div>
      )}

      <div className="mt-3">
        <FooterSocialLinks profile={profile} />
      </div>

      <p className="sr-only" aria-live="polite">
        {copyState === 'copied' ? 'Email address copied.' : copyState === 'error' ? 'Unable to copy email address.' : ''}
      </p>
    </section>
  );
}
