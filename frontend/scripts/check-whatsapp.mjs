import assert from 'node:assert/strict';
import { contactConfig } from '../src/config/contact.js';
import { profile } from '../src/profile.js';
import {
  WHATSAPP_CLICK_TO_CHAT_BASE_URL,
  createWhatsAppUrl,
  normalizeWhatsAppNumber,
} from '../src/utils/whatsapp.js';

const EXPECTED_MESSAGE =
  'Hi Ayush! I came across your portfolio and would like to connect with you regarding a potential opportunity.';

// Centralized config: exact copy, number sourced from the shared profile, floating off.
assert.equal(contactConfig.defaultMessage, EXPECTED_MESSAGE);
assert.equal(contactConfig.whatsappNumber, profile.phone);
assert.equal(contactConfig.labels.connectOnWhatsApp, 'Connect on WhatsApp');
assert.equal(contactConfig.floatingWhatsAppEnabled, false);
assert.equal(WHATSAPP_CLICK_TO_CHAT_BASE_URL, 'https://wa.me/');

// Normalization: wa.me accepts digits only, international format, no '+', dashes, or leading 00.
assert.equal(normalizeWhatsAppNumber('+91-7084470460'), '917084470460');
assert.equal(normalizeWhatsAppNumber('0091 70844 70460'), '917084470460');
assert.equal(normalizeWhatsAppNumber('+1 (555) 010-2030'), '15550102030');
assert.equal(normalizeWhatsAppNumber(''), '');
assert.equal(normalizeWhatsAppNumber(undefined), '');

// Default URL: correct destination and encodeURIComponent-encoded pre-filled message.
const defaultUrl = createWhatsAppUrl();
assert.equal(
  defaultUrl,
  `https://wa.me/917084470460?text=${encodeURIComponent(EXPECTED_MESSAGE)}`,
);
assert.equal(decodeURIComponent(defaultUrl.split('?text=')[1]), EXPECTED_MESSAGE);

// Custom message/number stay overridable; special characters are encoded.
assert.equal(
  createWhatsAppUrl('Hi & bye?', '+91 70844 70460'),
  `https://wa.me/917084470460?text=${encodeURIComponent('Hi & bye?')}`,
);

// No recipient: no placeholder link is produced (button renders nothing).
assert.equal(createWhatsAppUrl(undefined, ''), '');
assert.equal(createWhatsAppUrl(EXPECTED_MESSAGE, 'not-a-number'), '');

console.log('WhatsApp checks passed: click-to-chat URL, number normalization, encoded message, centralized config.');
