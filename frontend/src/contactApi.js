import { readJson } from './apiClient.js';
import { isValidEmail } from './contact.js';

export function validateContactForm(values) {
  const errors = {};
  const name = (values.name || '').trim();
  const email = (values.email || '').trim();
  const subject = (values.subject || '').trim();
  const message = (values.message || '').trim();

  if (!name) errors.name = 'Please enter your name.';
  else if (name.length > 100) errors.name = 'Name must be at most 100 characters.';

  if (!email) errors.email = 'Please enter your email address.';
  else if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
  else if (email.length > 160) errors.email = 'Email must be at most 160 characters.';

  if (subject.length > 160) errors.subject = 'Subject must be at most 160 characters.';

  if (!message) errors.message = 'Please enter a message.';
  else if (message.length < 10 || message.length > 2000) {
    errors.message = 'Message must be between 10 and 2000 characters.';
  }

  return errors;
}

export async function submitContactMessage(values, signal) {
  const response = await fetch('/api/send-email', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      name: (values.name || '').trim(),
      email: (values.email || '').trim(),
      subject: (values.subject || '').trim(),
      message: (values.message || '').trim(),
      website: values.website || '',
    }),
  });

  const payload = await readJson(response);

  if (!response.ok) {
    const error = new Error(payload?.detail || 'Could not send message. Please try again.');
    error.fieldErrors = payload?.errors && typeof payload.errors === 'object' ? payload.errors : {};
    throw error;
  }

  return payload;
}
