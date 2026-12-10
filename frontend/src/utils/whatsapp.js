import { contactConfig } from '../config/contact.js';

export const WHATSAPP_CLICK_TO_CHAT_BASE_URL = 'https://wa.me/';

/** Convert a displayed international phone number to wa.me digits. */
export function normalizeWhatsAppNumber(value = '') {
  const digits = String(value ?? '').replace(/\D/g, '');
  return digits.replace(/^00/, '');
}

/**
 * Build an official WhatsApp Click-to-Chat URL.
 * The recipient can edit or send the pre-filled text after WhatsApp opens.
 */
export function createWhatsAppUrl(
  message = contactConfig.defaultMessage,
  phoneNumber = contactConfig.whatsappNumber,
) {
  const recipient = normalizeWhatsAppNumber(phoneNumber);
  if (!recipient) return '';

  const prefilledMessage = message ?? contactConfig.defaultMessage;
  return `${WHATSAPP_CLICK_TO_CHAT_BASE_URL}${recipient}?text=${encodeURIComponent(prefilledMessage)}`;
}
