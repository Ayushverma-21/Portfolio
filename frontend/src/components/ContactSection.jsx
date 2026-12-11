import { useRef } from 'react';
import { contactLinks, githubLinks } from '../contact.js';
import { useContactForm } from '../useContactForm.js';
import { useGsapHoverLift } from '../animations/useGsapHoverLift.js';
import { useGsapScrollReveal } from '../animations/useGsapScrollReveal.js';
import OptionalLink from './OptionalLink.jsx';
import SplitActionButton from './SplitActionButton.jsx';
import WhatsAppButton from './common/WhatsAppButton.jsx';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  FileTextIcon,
  GithubIcon,
  LinkedinIcon,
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
      {error && <p id={`${id}-error`} className={FIELD_ERROR_CLASS}>{error}</p>}
    </div>
  );
}

export default function ContactSection({ profile }) {
  const sectionRef = useRef(null);
  const {
    values,
    errors,
    submitState,
    handleSubmit,
    handleChange,
    isSubmitting,
  } = useContactForm();

  useGsapScrollReveal(sectionRef, '[data-gsap-contact]');
  useGsapHoverLift(sectionRef, '[data-gsap-contact-links] a', { scale: 1.02, lift: -1 });

  const {
    emailLinks,
    phone: phoneNumber,
    phoneHref,
  } = contactLinks(profile);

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
              <div data-gsap-contact-links className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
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

              <WhatsAppButton variant="contact" className="mt-2" />
            </div>
          </div>

          <form
            noValidate
            data-gsap-contact
            onSubmit={handleSubmit}
            aria-busy={isSubmitting}
            className="flex flex-col gap-5 rounded-sm border border-hairline bg-paper-alt p-6 shadow-sm sm:p-8 lg:col-span-6 lg:col-start-7"
          >
            <div hidden aria-hidden="true">
              <label htmlFor="contact-website">Leave this field empty</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={handleChange('website')}
              />
            </div>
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
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                  maxLength={100}
                  disabled={isSubmitting}
                  required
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
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                  maxLength={160}
                  disabled={isSubmitting}
                  required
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
                aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                maxLength={160}
                disabled={isSubmitting}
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
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                maxLength={2000}
                disabled={isSubmitting}
                required
                className={`${FIELD_INPUT_CLASS} resize-y`}
                placeholder="Tell me about the role or project…"
              />
            </ContactField>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <SplitActionButton
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex items-center border border-ink bg-ink pl-5 text-xs font-semibold tracking-[0.14em] uppercase text-white transition hover:border-burnt disabled:cursor-not-allowed disabled:opacity-60"
                icon={SendIcon}
                loading={isSubmitting}
                loadingChildren="Sending…"
              >
                Send message
              </SplitActionButton>

              <div role="status" aria-live="polite" aria-atomic="true" className="text-xs">
                {isSubmitting && <span className="sr-only">Sending your message...</span>}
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
