import { contactLinks, githubLinks } from '../contact.js';
import { safeUrl } from '../profile.js';
import WhatsAppButton from './common/WhatsAppButton.jsx';
import { FacebookIcon, GithubIcon, InstagramIcon, LinkedinIcon, MailIcon, XIcon } from './Icons.jsx';

const FOOTER_HIDDEN_GITHUB_URLS = new Set(['https://github.com/ayushverma21-dev']);
const FOOTER_HIDDEN_EMAILS = new Set(['vermaayush6387@gmail.com']);

function normalizeGithubUrl(url) {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

export function isFooterEmailVisible(address = '') {
  return !FOOTER_HIDDEN_EMAILS.has(address.trim().toLowerCase());
}

/** Build social links only from URLs already present in the shared profile. */
export function footerSocialLinks(profile = {}) {
  const github = githubLinks(profile.github)
    .filter(({ url }) => !FOOTER_HIDDEN_GITHUB_URLS.has(normalizeGithubUrl(url)))
    .map(({ url, label }, index) => ({
      id: `github-${index}`,
      label: 'GitHub',
      ariaLabel: label,
      href: url,
      Icon: GithubIcon,
      external: true,
    }));

  const linkedinUrl = safeUrl(profile.linkedin);
  const linkedin = linkedinUrl
    ? [{
        id: 'linkedin',
        label: 'LinkedIn',
        ariaLabel: 'LinkedIn',
        href: linkedinUrl,
        Icon: LinkedinIcon,
        external: true,
      }]
    : [];

  const xUrl = safeUrl(profile.x || profile.twitter || profile.twitterUrl);
  const x = xUrl
    ? [{
        id: 'x',
        label: 'X',
        ariaLabel: 'X (Twitter)',
        href: xUrl,
        Icon: XIcon,
        external: true,
      }]
    : [];

  const facebookUrl = safeUrl(profile.facebook || profile.facebookUrl);
  const facebook = facebookUrl
    ? [{
        id: 'facebook',
        label: 'Facebook',
        ariaLabel: 'Facebook',
        href: facebookUrl,
        Icon: FacebookIcon,
        external: true,
      }]
    : [];

  const instagramUrl = safeUrl(profile.instagram || profile.instagramUrl);
  const instagram = instagramUrl
    ? [{
        id: 'instagram',
        label: 'Instagram',
        ariaLabel: 'Instagram',
        href: instagramUrl,
        Icon: InstagramIcon,
        external: true,
      }]
    : [];

  const { emailLinks } = contactLinks(profile);
  const visibleEmailLinks = emailLinks.filter(({ address }) => isFooterEmailVisible(address));
  const emails = visibleEmailLinks.map(({ address }, index) => ({
    id: `email-${index}`,
    label: 'Email',
    ariaLabel: `Email (${address})`,
    href: `mailto:${address}`,
    Icon: MailIcon,
    external: false,
  }));

  const links = [...github, ...linkedin, ...x, ...facebook, ...instagram, ...emails];
  const seenHrefs = new Set();

  // Keep every distinct destination; drop only exact duplicate URLs.
  return links.filter((link) => {
    if (!link.href || seenHrefs.has(link.href)) return false;
    seenHrefs.add(link.href);
    return true;
  });
}

export default function FooterSocialLinks({ profile = {}, showHeading = false }) {
  const links = footerSocialLinks(profile);

  return (
    <div className="w-full max-w-full min-w-0" data-footer-social>
      {showHeading && (
        <p className="mb-3 text-[11px] font-semibold tracking-[0.22em] uppercase text-ink-muted">
          Connect
        </p>
      )}
      <ul className="flex w-full max-w-full flex-row flex-wrap items-center gap-2">
        {links.map(({ id, ariaLabel, label, href, Icon, external }) => {
          const tooltip = ariaLabel || label;
          return (
            <li key={id} className="shrink-0">
              <a
                href={href}
                aria-label={tooltip}
                title={tooltip}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className="group inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-hairline bg-paper-alt text-ink-muted transition-[color,background-color,border-color] duration-300 hover:border-ink hover:bg-ink hover:text-paper focus-visible:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
              >
                <Icon size={16} />
              </a>
            </li>
          );
        })}
        <li className="shrink-0">
          <WhatsAppButton variant="footer" />
        </li>
      </ul>
    </div>
  );
}
