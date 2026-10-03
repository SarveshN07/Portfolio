import type { SkillGroup } from "@/lib/schemas";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionTitle } from "@/components/ui/Section";
import { TechIcon } from "@/components/ui/TechIcon";

// Each half of a track must be wider than the row, or a gap shows before it loops.
const MIN_PER_HALF = 12;

function Chips({ items, hidden }: { items: SkillGroup["items"]; hidden?: boolean }) {
  return (
    <div className="flex shrink-0" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span
          key={`${item.name}-${i}`}
          className="mr-2 flex shrink-0 items-center gap-2 rounded-lg border border-line bg-bg px-3 py-1.5 text-sm whitespace-nowrap text-fg transition-colors hover:border-accent/40"
        >
          <TechIcon name={item.icon} className="size-3.5 text-fg/50" />
          {item.name}
        </span>
      ))}
    </div>
  );
}

/** Infinite CSS marquee: two identical halves slide by -50%, so the loop is seamless. */
function Marquee({ items, reverse }: { items: SkillGroup["items"]; reverse: boolean }) {
  const half = Array.from({ length: Math.ceil(MIN_PER_HALF / items.length) }, () => items).flat();
  return (
    <div className="marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div
        className="marquee-track flex w-max"
        style={{ animationDuration: `${half.length * 3}s`, animationDirection: reverse ? "reverse" : undefined }}
      >
        <Chips items={half} />
        <Chips items={half} hidden />
      </div>
    </div>
  );
}

export function Skills({ skills, index, total }: { skills: SkillGroup[]; index: number; total: number }) {
  return (
    <Section id="skills" label="Skills" index={index} total={total}>
      <SectionTitle title="Tools I work with" accent="every day" />
      <Reveal className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
        {skills.map((group, i) => (
          <div key={group.category} className="grid items-center gap-3 py-4 md:grid-cols-[180px_1fr] md:gap-0">
            {/* Visible list for screen readers; the marquee below is decorative duplication. */}
            <h3 className="px-5 font-mono text-xs text-fg/40 md:px-6">{group.category}</h3>
            <ul className="sr-only">
              {group.items.map((item) => (
                <li key={item.name}>{item.name}</li>
              ))}
            </ul>
            <div aria-hidden="true">
              <Marquee items={group.items} reverse={i % 2 === 1} />
            </div>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
