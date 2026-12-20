import SkillBadge from './SkillBadge.jsx';
import SkillIcon from './SkillIcon.jsx';

export default function SkillCategoryCard({ category }) {
  const { title, technologies, type = 'icons', wide = false } = category;

  return (
    <article
      data-skill-category-card
      className={`flex h-full min-w-0 flex-col rounded-sm border border-hairline bg-paper p-4 shadow-sm ${
        wide ? 'md:col-span-2 lg:col-span-2' : ''
      }`}
    >
      <h3 className="mb-4 text-sm leading-snug font-semibold tracking-[0.08em] uppercase text-ink">
        {title}
      </h3>

      <ul className="flex min-w-0 flex-wrap items-start gap-3">
        {technologies.map((technology) => (
          type === 'badges'
            ? <SkillBadge key={technology.name} name={technology.name} icon={technology.icon} />
            : <SkillIcon key={technology.name} name={technology.name} icon={technology.icon} />
        ))}
      </ul>
    </article>
  );
}
