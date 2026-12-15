import { Reveal } from './Reveal.jsx';
import { CodeIcon, GraduationCapIcon, TrophyIcon } from './Icons.jsx';

export default function AchievementsSection() {
  const milestones = [
    {
      figure: '2nd',
      label: 'Place at IDAA',
      detail: 'Recognized with second place at IDAA.',
      icon: TrophyIcon,
    },
    {
      figure: '150+',
      label: 'LeetCode Solved',
      detail: 'Consistent problem-solving across data structures and algorithms.',
      icon: CodeIcon,
    },
    {
      figure: '8.32',
      label: 'B.Tech CGPA',
      detail: 'Computer Science & Engineering, Axis Institute (2022â€“2026).',
      icon: GraduationCapIcon,
    },
  ];

  return (
    <section
      aria-labelledby="achievements-title"
      className="bg-charcoal px-5 py-24 text-white sm:px-8 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-white/60">
            <span className="h-1.5 w-1.5 rounded-full bg-burnt-bright" aria-hidden="true" />
            Achievements &amp; milestones
          </p>
          <h2
            id="achievements-title"
            className="mt-4 max-w-4xl font-display text-4xl leading-[0.98] font-bold tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl"
          >
            Learning.
            <br />
            Putting it into practice.
          </h2>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-6 border-t border-hairline-light pt-12 md:grid-cols-3 md:gap-8">
          {milestones.map((item, idx) => {
            const MilestoneIcon = item.icon;
            return (
              <Reveal key={item.label} delay={Math.min(idx * 20, 100)}>
                <div className="group flex h-full flex-col justify-between border border-white/10 bg-charcoal-soft p-7 transition duration-150 hover:-translate-y-1 hover:border-burnt-bright/60 hover:bg-white/[0.03]">
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-display text-[clamp(3rem,6vw,5.25rem)] leading-[0.95] font-bold tracking-[-0.04em] text-white">
                      {item.figure}
                    </p>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-white/15 bg-white/[0.04] text-burnt-soft transition duration-150 group-hover:border-burnt-bright/60 group-hover:bg-burnt-bright/10 group-hover:text-white">
                      <MilestoneIcon size={20} />
                    </span>
                  </div>
                  <div className="mt-8">
                    <h3 className="text-sm font-semibold tracking-[0.08em] uppercase text-burnt-soft">
                      {item.label}
                    </h3>
                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/75">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
