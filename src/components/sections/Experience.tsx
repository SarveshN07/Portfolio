"use client";

import { useRef } from "react";
import { useScroll, useSpring } from "motion/react";
import * as m from "motion/react-m";
import type { Experience as ExperienceItem } from "@/lib/schemas";
import { Reveal } from "@/components/ui/Reveal";

/** Timeline whose line "charges up" as you scroll through it. */
export function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative space-y-10 pl-8">
      <div className="absolute left-[5px] top-2 bottom-2 w-px bg-line" aria-hidden="true" />
      <m.div
        className="absolute left-[5px] top-2 bottom-2 w-px origin-top bg-accent"
        style={{ scaleY }}
        aria-hidden="true"
      />
      {items.map((item, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-8 top-1.5 size-[11px] rounded-[3px] border border-accent bg-card" aria-hidden="true" />
          <Reveal>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-lg font-medium text-fg">
                {item.role}{" "}
                <span className="text-muted">
                  @{" "}
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer" className="text-fg/90 underline-offset-4 hover:underline">
                      {item.company}
                    </a>
                  ) : (
                    item.company
                  )}
                </span>
              </h3>
              <p className="font-mono text-xs text-fg/40">
                {item.end ? `${item.start} – ${item.end}` : item.start}
              </p>
            </div>
            {item.location && <p className="mt-0.5 text-sm text-muted/80">{item.location}</p>}
            {item.points.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-muted">
              {item.points.map((pt, j) => (
                <li key={j} className="flex gap-2">
                  <span className="mt-2.5 h-px w-2 shrink-0 bg-fg/30" aria-hidden="true" />
                  {pt}
                </li>
              ))}
            </ul>
            )}
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
