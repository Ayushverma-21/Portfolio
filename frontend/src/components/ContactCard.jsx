import { MailIcon } from './Icons.jsx';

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
      {hasPortrait && <img src={portraitUrl} alt="" width="48" height="48" />}
      <span>
        <span className="hero-original-contact-label">Let’s talk</span>
        <strong>{name}</strong>
        <span>Java &amp; Full Stack</span>
      </span>
      <MailIcon size={22} />
    </a>
  );
}
