import { MailIcon } from './Icons.jsx';
import ResponsiveImage from './ResponsiveImage.jsx';
import { CONTACT_AVATAR_SIZES } from '../utils/imageSources.js';

export default function ContactCard({
  portraitUrl,
  hasPortrait,
  name,
  className = '',
  onClick,
  href = '#contact',
}) {
  return (
    <a href={href} onClick={onClick} className={`hero-original-contact ${className}`.trim()}>
      {hasPortrait && (
        <ResponsiveImage
          src={portraitUrl}
          alt=""
          width={48}
          height={48}
          sizes={CONTACT_AVATAR_SIZES}
          loading="eager"
          decoding="async"
        />
      )}
      <span>
        <span className="hero-original-contact-label">Let’s talk</span>
        <strong>{name}</strong>
        <span>Java &amp; Full Stack</span>
      </span>
      <MailIcon size={22} />
    </a>
  );
}
