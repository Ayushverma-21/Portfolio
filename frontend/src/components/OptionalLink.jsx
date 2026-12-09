import { safeUrl } from '../profile.js';
import { ArrowUpRightIcon } from './Icons.jsx';

export default function OptionalLink({
  href,
  children,
  className,
  icon: Icon,
  arrow = false,
  arrowClassName = '',
}) {
  const url = safeUrl(href);
  if (!url) return null;

  const isExternal = /^https?:\/\//i.test(url);

  return (
    <a
      href={url}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noreferrer noopener' : undefined}
      className={className}
    >
      {Icon && <Icon size={13} />}
      {children}
      {arrow && <ArrowUpRightIcon size={13} className={arrowClassName} />}
    </a>
  );
}
