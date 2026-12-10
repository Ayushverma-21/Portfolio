export default function SkillBadge({ name }) {
  return (
    <li
      data-skill-technology
      className="inline-flex max-w-full items-center rounded-sm border border-hairline bg-paper-alt px-3 py-1.5"
      title={name}
    >
      <span className="min-w-0 break-words text-xs leading-snug font-semibold text-ink-muted">
        {name}
      </span>
    </li>
  );
}
