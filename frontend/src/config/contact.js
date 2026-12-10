import { profile } from '../profile.js';

/** Single source of truth for WhatsApp contact details and optional extras. */
export const contactConfig = Object.freeze({
  // Reuse the verified phone number already present in the shared profile.
  whatsappNumber: typeof profile?.phone === 'string' ? profile.phone : '',
  defaultMessage:
    'Hi Ayush! I came across your portfolio and would like to connect with you regarding a potential opportunity.',
  labels: Object.freeze({
    connectOnWhatsApp: 'Connect on WhatsApp',
  }),
  // Optional bottom-right launcher; disabled until explicitly approved.
  floatingWhatsAppEnabled: false,
});

export const WHATSAPP_LABEL = contactConfig.labels.connectOnWhatsApp;
