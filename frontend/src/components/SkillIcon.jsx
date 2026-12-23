export default function SkillIcon({ name, icon }) {
  return (
    <li
      data-skill-technology
      className="flex min-w-0 max-w-full items-center gap-2.5 rounded-sm px-1 py-1"
      title={name}
    >
      <span aria-hidden="true" className="inline-flex h-7 w-7 shrink-0 items-center justify-center">
        <img
          data-skill-icon
          src={`/icons/skills/${icon}.svg`}
          alt=""
          width="28"
          height="28"
          loading="lazy"
          decoding="async"
          draggable="false"
          className="h-7 w-7 object-contain"
        />
      </span>
      <span className="min-w-0 break-words text-sm leading-snug font-medium text-ink-muted">
        {name}
      </span>
    </li>
  );
}
