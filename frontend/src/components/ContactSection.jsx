import { useRef, useState } from 'react';
import { createRequestTimeout } from '../apiClient.js';
import { contactLinks, githubLinks } from '../contact.js';
import { useGsapScrollReveal } from '../animations/useGsapScrollReveal.js';
import { submitContactMessage, validateContactForm } from '../contactApi.js';
import OptionalLink from './OptionalLink.jsx';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  FileTextIcon,
  GithubIcon,
  LinkedinIcon,
  LoaderIcon,
  MailIcon,
  MessageSquareIcon,
  PhoneIcon,
  SendIcon,
  TagIcon,
  UserIcon,
} from './Icons.jsx';

const CONTACT_LINK_CLASS = 'inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] uppercase text-ink underline-offset-4 transition hover:text-burnt hover:underline';
const FIELD_LABEL_CLASS = 'flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-ink-muted';
const FIELD_INPUT_CLASS = 'mt-2 w-full border-b border-hairline bg-transparent py-2.5 text-sm text-ink transition focus:border-ink focus:outline-none';
const FIELD_ERROR_CLASS = 'mt-1.5 text-xs text-burnt';

function ContactField({ id, label, icon: Icon, error, optional = false, children }) {
  return (
    <div>
      <label htmlFor={id} className={FIELD_LABEL_CLASS}>
        <Icon size={13} />
        {label}
        {optional && <span className="font-normal text-ink-subtle">(optional)</span>}
      </label>
      {children}
      {error && <p className={FIELD_ERROR_CLASS}>{error}</p>}
    </div>
  );
}

export default function ContactSection({ profile }) {
  const sectionRef = useRef(null);
  const [values, setValues] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState({ status: 'idle', message: '' });

  useGsapScrollReveal(sectionRef, '[data-gsap-contact]', { y: 20, duration: 0.55, stagger: 0.08 });

  const {
    emailLinks,
    phone: phoneNumber,
    phoneHref,
  } = contactLinks(profile);

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateContactForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitState({ status: 'error', message: 'Please fix the highlighted fields.' });
      return;
    }

    setErrors({});
    setSubmitState({ status: 'submitting', message: 'Sending your message…' });

    const request = createRequestTimeout(10000);

    try {
      const result = await submitContactMessage(values, request.signal);
      setValues({ name: '', email: '', subject: '', message: '' });
      setSubmitState({
        status: 'success',
        message: result?.message || 'Thanks for reaching out. Your message has been saved.',
      });
    } catch (error) {
      setErrors(error.fieldErrors || {});
      setSubmitState({
        status: 'error',
        message:
          error.name === 'AbortError'
            ? 'Request timed out. Please try again.'
            : error.message || 'Could not send message. Please try again.',
      });
    } finally {
      request.clear();
    }
  }

  function handleChange(field) {
    return (event) => {
      const nextValue = event.target.value;
      setValues((prev) => ({ ...prev, [field]: nextValue }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };
  }

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-title"
      tabIndex="-1"
      className="bg-paper px-5 pt-20 pb-12 text-ink sm:px-8 lg:px-12 lg:pt-28 lg:pb-16"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          <div data-gsap-contact className="rounded-sm border border-hairline bg-paper-alt p-6 shadow-sm sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center border border-hairline bg-white/60 text-burnt shadow-sm">
                <MessageSquareIcon size={20} />
              </span>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink-muted">
                Contact
              </p>
            </div>
            <h2
              id="contact-title"
              className="mt-4 font-display text-4xl leading-[0.98] font-bold tracking-[-0.03em] text-ink sm:text-6xl"
            >
              Let’s connect
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
              Open to Java backend and full-stack software engineering roles,
              collaborations, and technical conversations.
            </p>

            <div className="mt-8 flex flex-col gap-3">
              {phoneHref && (
                <a
                  href={phoneHref}
                  className="inline-flex w-fit items-center gap-2 text-sm font-semibold tracking-[0.04em] text-ink underline-offset-4 transition hover:text-burnt hover:underline"
                >
                  <PhoneIcon size={15} />
                  {phoneNumber}
                </a>
              )}
              {emailLinks.map(({ address, href }) => (
                <a
                  key={href}
                  href={href}
                  className="inline-flex w-fit items-center gap-2 text-sm font-semibold tracking-[0.04em] text-burnt underline-offset-4 transition hover:text-burnt-deep hover:underline"
                >
                  <MailIcon size={15} />
                  {address}
                </a>
              ))}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
                {githubLinks(profile.github).map(({ url, label }) => (
                  <OptionalLink
                    key={url}
                    href={url}
                    icon={GithubIcon}
                    className={CONTACT_LINK_CLASS}
                  >
                    {label}
                  </OptionalLink>
                ))}
                <OptionalLink
                  href={profile.linkedin}
                  icon={LinkedinIcon}
                  className={CONTACT_LINK_CLASS}
                >
                  LinkedIn
                </OptionalLink>
                <a href="#resume" className={CONTACT_LINK_CLASS}>
                  <FileTextIcon size={13} />
                  Résumé
                </a>
              </div>
            </div>
          </div>

          <form
            noValidate
            data-gsap-contact
            onSubmit={handleSubmit}
            className="flex flex-col gap-5 rounded-sm border border-hairline bg-paper-alt p-6 shadow-sm sm:p-8 lg:col-span-6 lg:col-start-7"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <ContactField
                id="contact-name"
                label="Name"
                icon={UserIcon}
                error={errors.name}
              >
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={values.name}
                  onChange={handleChange('name')}
                  aria-invalid={Boolean(errors.name)}
                  className={FIELD_INPUT_CLASS}
                  placeholder="Your name"
                />
              </ContactField>

              <ContactField
                id="contact-email"
                label="Email"
                icon={MailIcon}
                error={errors.email}
              >
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={handleChange('email')}
                  aria-invalid={Boolean(errors.email)}
                  className={FIELD_INPUT_CLASS}
                  placeholder="you@example.com"
                />
              </ContactField>
            </div>

            <ContactField
              id="contact-subject"
              label="Subject"
              icon={TagIcon}
              error={errors.subject}
              optional
            >
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={values.subject}
                onChange={handleChange('subject')}
                aria-invalid={Boolean(errors.subject)}
                className={FIELD_INPUT_CLASS}
                placeholder="Role or project inquiry"
              />
            </ContactField>

            <ContactField
              id="contact-message"
              label="Message"
              icon={MessageSquareIcon}
              error={errors.message}
            >
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={values.message}
                onChange={handleChange('message')}
                aria-invalid={Boolean(errors.message)}
                className={`${FIELD_INPUT_CLASS} resize-y`}
                placeholder="Tell me about the role or project…"
              />
            </ContactField>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                disabled={submitState.status === 'submitting'}
                className="group inline-flex items-center border border-ink bg-ink pl-5 text-xs font-semibold tracking-[0.14em] uppercase text-white transition hover:border-burnt disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="pr-4">
                  {submitState.status === 'submitting' ? 'Sending…' : 'Send message'}
                </span>
                <span className="flex h-10 w-10 items-center justify-center bg-burnt text-white transition group-hover:bg-burnt-bright">
                  {submitState.status === 'submitting' ? (
                    <LoaderIcon size={16} className="animate-spin" />
                  ) : (
                    <SendIcon size={16} />
                  )}
                </span>
              </button>

              <div role="status" aria-live="polite" className="text-xs">
                {submitState.status === 'success' && (
                  <p className="inline-flex items-start gap-2 font-medium text-ink">
                    <CheckCircleIcon size={14} className="mt-px text-burnt" />
                    <span>{submitState.message}</span>
                  </p>
                )}
                {submitState.status === 'error' && (
                  <p className="inline-flex items-start gap-2 font-medium text-burnt">
                    <AlertCircleIcon size={14} className="mt-px" />
                    <span>{submitState.message}</span>
                  </p>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
