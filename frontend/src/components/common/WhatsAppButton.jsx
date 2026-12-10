import { useRef } from 'react';
import { useWhatsAppGsap } from '../../animations/useWhatsAppGsap.js';
import { contactConfig } from '../../config/contact.js';
import { createWhatsAppUrl } from '../../utils/whatsapp.js';
import { WhatsAppIcon } from '../Icons.jsx';

const FOCUS_CLASS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-4';

const FOOTER_CLASS = `${FOCUS_CLASS} group inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-hairline bg-paper-alt text-ink-muted transition-[color,background-color,border-color] duration-300 hover:border-ink hover:bg-ink hover:text-paper focus-visible:text-paper focus-visible:ring-offset-paper motion-reduce:transition-none`;

const CONTACT_CLASS = `${FOCUS_CLASS} group inline-flex min-h-12 w-full max-w-full cursor-pointer items-center justify-center gap-2.5 rounded-sm border border-ink bg-ink px-5 py-3 text-xs font-semibold tracking-[0.14em] text-white uppercase shadow-sm transition-[color,background-color,border-color,box-shadow] duration-300 hover:border-burnt hover:bg-burnt focus-visible:ring-offset-paper-alt sm:w-auto motion-reduce:transition-none`;

const FLOATING_CLASS = `${FOCUS_CLASS} group inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink bg-ink text-paper shadow-lg transition-[color,background-color,border-color,box-shadow] duration-300 hover:border-burnt hover:bg-burnt focus-visible:ring-offset-paper motion-reduce:transition-none`;

const VARIANT_CLASSES = {
  footer: FOOTER_CLASS,
  contact: CONTACT_CLASS,
  floating: FLOATING_CLASS,
};

/**
 * Reusable official WhatsApp Click-to-Chat link.
 * `variant` changes presentation only; destination and message stay centralized.
 */
export default function WhatsAppButton({
  variant = 'contact',
  label = contactConfig.labels.connectOnWhatsApp,
  message = contactConfig.defaultMessage,
  className = '',
  iconSize,
  ariaLabel = label,
  title = label,
}) {
  const ref = useRef(null);
  const normalizedVariant = VARIANT_CLASSES[variant] ? variant : 'contact';
  const href = createWhatsAppUrl(message);
  const showLabel = normalizedVariant === 'contact';
  const size = iconSize ?? (normalizedVariant === 'contact' ? 18 : normalizedVariant === 'floating' ? 22 : 16);

  useWhatsAppGsap(ref, normalizedVariant, normalizedVariant !== 'footer');

  if (!href) return null;

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel || label}
      // Tooltip only where the label is not already visible (footer/floating).
      title={showLabel ? undefined : title || label}
      data-whatsapp-button
      data-whatsapp-variant={normalizedVariant}
      className={`${VARIANT_CLASSES[normalizedVariant]} ${className}`.trim()}
    >
      <WhatsAppIcon size={size} />
      {showLabel && <span className="min-w-0 break-words">{label}</span>}
    </a>
  );
}
