export function MaterialIcon({ name, className = '', size = 16, fill = false, weight = 400 }) {
  return (
    <span
      aria-hidden="true"
      translate="no"
      className={`material-symbols-outlined shrink-0 leading-none ${className}`}
      style={{
        fontSize: `${size}px`,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' ${size}`,
      }}
    >
      {name}
    </span>
  );
}

function BrandIcon({ children, className = '', size = 16 }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}

function createMaterialIcon(name, defaultSize = 16) {
  function Icon({ className = '', size = defaultSize }) {
    return <MaterialIcon name={name} className={className} size={size} />;
  }

  Icon.displayName = `MaterialIcon(${name})`;
  return Icon;
}

export const ArrowUpRightIcon = createMaterialIcon('north_east');
export const ArrowDownIcon = createMaterialIcon('arrow_downward');
export const ArrowUpIcon = createMaterialIcon('arrow_upward');
export const DownloadIcon = createMaterialIcon('download');
export const UploadIcon = createMaterialIcon('upload');
export const FileTextIcon = createMaterialIcon('description');
export const FileCheckIcon = createMaterialIcon('task_alt');
export const KeyIcon = createMaterialIcon('key');
export const MenuIcon = createMaterialIcon('menu', 20);
export const CloseIcon = createMaterialIcon('close', 18);
export const PhoneIcon = createMaterialIcon('phone');
export const MailIcon = createMaterialIcon('mail');
export const SendIcon = createMaterialIcon('send');
export const CheckCircleIcon = createMaterialIcon('check_circle');
export const AlertCircleIcon = createMaterialIcon('error');
export const LoaderIcon = createMaterialIcon('progress_activity');
export const TrophyIcon = createMaterialIcon('emoji_events', 18);
export const CodeIcon = createMaterialIcon('code', 18);
export const GraduationCapIcon = createMaterialIcon('school', 18);
export const ServerIcon = createMaterialIcon('dns', 18);
export const LayersIcon = createMaterialIcon('layers', 18);
export const ContainerIcon = createMaterialIcon('deployed_code', 18);
export const BriefcaseIcon = createMaterialIcon('work');
export const UserIcon = createMaterialIcon('person');
export const AtSignIcon = createMaterialIcon('alternate_email');
export const MessageSquareIcon = createMaterialIcon('chat_bubble', 18);
export const TagIcon = createMaterialIcon('sell');
export const HomeIcon = createMaterialIcon('home');
export const PlusIcon = createMaterialIcon('add', 14);

export function GithubIcon({ className = '', size = 16 }) {
  return (
    <BrandIcon className={className} size={size}>
      <path d="M12 .5C5.73.5.99 5.24.99 11.5c0 4.86 3.15 8.98 7.52 10.43.55.1.75-.24.75-.53v-2.06c-3.06.67-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.57 1.2 3.2.92.1-.71.38-1.2.7-1.47-2.44-.28-5.01-1.22-5.01-5.42 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.92 0 0 .92-.3 3.01 1.13a10.4 10.4 0 0 1 5.48 0c2.09-1.43 3.01-1.13 3.01-1.13.6 1.52.22 2.64.11 2.92.7.77 1.13 1.75 1.13 2.95 0 4.21-2.57 5.14-5.02 5.42.39.34.74 1.01.74 2.04v3.03c0 .29.2.64.76.53A11.01 11.01 0 0 0 23 11.5C23 5.24 18.27.5 12 .5Z" />
    </BrandIcon>
  );
}

export function LinkedinIcon({ className = '', size = 16 }) {
  return (
    <BrandIcon className={className} size={size}>
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5ZM.22 8.02h4.56V24H.22V8.02ZM8.34 8.02h4.37v2.18h.06c.61-1.16 2.1-2.38 4.32-2.38 4.62 0 5.47 3.04 5.47 7V24h-4.56v-7.73c0-1.84-.03-4.21-2.57-4.21-2.57 0-2.96 2-2.96 4.07V24H8.34V8.02Z" />
    </BrandIcon>
  );
}
