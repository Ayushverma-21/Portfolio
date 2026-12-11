import { Resend } from 'resend';

const LIMITS = { name: 100, email: 160, subject: 160, message: 2000 };
const EMAIL = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ detail: 'Use POST to send a message.' });
  }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
    return res.status(415).json({ detail: 'Send an application/json request.' });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ detail: 'Invalid JSON.' });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ detail: 'Invalid request body.' });
  }
  if (body.website !== undefined && (typeof body.website !== 'string' || body.website !== '')) {
    return res.status(400).json({ detail: 'Submission rejected.' });
  }

  const fields = {};
  const errors = {};
  for (const [field, limit] of Object.entries(LIMITS)) {
    const value = body[field] ?? (field === 'subject' ? '' : undefined);
    if (typeof value !== 'string') {
      errors[field] = `Please enter a valid ${field}.`;
      continue;
    }
    fields[field] = value.trim();
    if (fields[field].length > limit) errors[field] = `Must be at most ${limit} characters.`;
    else if (field !== 'subject' && !fields[field]) errors[field] = `Please enter your ${field}.`;
    else if (field !== 'message' && /[\r\n\x00]/.test(fields[field])) errors[field] = 'Use a single line of text.';
  }
  if (fields.email && (!EMAIL.test(fields.email) || fields.email.split('@')[0].length > 64 || fields.email.startsWith('.') || fields.email.includes('.@') || fields.email.includes('..'))) {
    errors.email = 'Please enter a valid email address.';
  }
  if (fields.message && fields.message.length < 10) errors.message = 'Message must be between 10 and 2000 characters.';
  if (Object.keys(errors).length) {
    return res.status(400).json({ detail: 'Please fix the highlighted fields.', errors });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  if (!apiKey || !from || !to) {
    console.error('Contact email configuration missing:', [
      !apiKey && 'RESEND_API_KEY',
      !from && 'RESEND_FROM_EMAIL',
      !to && 'CONTACT_TO_EMAIL',
    ].filter(Boolean).join(', '));
    return res.status(503).json({ detail: 'Email is not configured yet. Please use the contact details alongside this form.' });
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to: [to],
      replyTo: fields.email,
      subject: fields.subject || 'New portfolio contact message',
      text: `Name: ${fields.name}\nEmail: ${fields.email}\nSubject: ${fields.subject || '(not provided)'}\n\n${fields.message}`,
    });
    if (error || !data?.id) {
      console.error('Resend rejected contact email:', {
        name: error?.name,
        statusCode: error?.statusCode,
      });
      return res.status(502).json({ detail: 'Could not send your message. Please try again later.' });
    }
    return res.status(200).json({ message: 'Thanks for reaching out. Your message has been sent.' });
  } catch {
    return res.status(502).json({ detail: 'Could not send your message. Please try again later.' });
  }
}
