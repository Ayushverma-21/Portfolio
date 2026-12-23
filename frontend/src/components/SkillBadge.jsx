export default function SkillBadge({ name, icon }) {
  return (
    <li
      data-skill-technology
      className="inline-flex max-w-full items-center gap-2 rounded-sm border border-hairline bg-paper-alt px-3 py-1.5"
      title={name}
    >
      {icon && (
        <img
          data-skill-icon
          src={icon}
          alt=""
          width="28"
          height="28"
          loading="lazy"
          decoding="async"
          draggable="false"
          className="h-7 w-7 shrink-0 object-contain"
        />
      )}
      <span className="min-w-0 break-words text-xs leading-snug font-semibold text-ink-muted">
        {name}
      </span>
    </li>
  );
}
