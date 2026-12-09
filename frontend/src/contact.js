import { safeUrl } from './profile.js';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function isValidEmail(value) {
  return typeof value === 'string' && EMAIL_PATTERN.test(value.trim());
}

export function contactLinks(profile) {
  const emailInput = Array.isArray(profile?.email) ? profile.email : [profile?.email];
  const emailAddresses = emailInput
    .filter(isValidEmail)
    .map((value) => value.trim());
  const phone = typeof profile?.phone === 'string' ? profile.phone.trim() : '';
  const emailLinks = emailAddresses.map((address) => ({
    address,
    href: `mailto:${encodeURIComponent(address)}`,
  }));

  return {
    emailLinks,
    emailAddress: emailAddresses[0] ?? '',
    // Preserve the single-address shape for any callers that need one.
    email: emailAddresses[0] ?? '',
    emailHref: emailLinks[0]?.href ?? '',
    phone,
    phoneHref: phone ? `tel:${phone.replace(/[^+\d]/g, '')}` : '',
  };
}

export function githubLinks(value) {
  const input = Array.isArray(value) ? value : [value];
  const urls = [...new Set(input.map(safeUrl).filter(Boolean))];

  return urls.map((url) => {
    const match = url.match(/^https?:\/\/(?:www\.)?github\.com\/([^/?#]+)/i);
    const username = match?.[1];
    return {
      url,
      label: username ? `GitHub (${username})` : 'GitHub',
    };
  });
}
