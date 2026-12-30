import type { CSSProperties } from "react";
import type { Contributions } from "@/lib/github";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";

const LEVELS = ["bg-fg/[0.07]", "bg-accent/35", "bg-accent/55", "bg-accent/80", "bg-accent"];

const monthOf = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });

const chunk = <T,>(list: T[], size: number) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

export function GithubActivity({ data }: { data: Contributions | null }) {
  if (!data) return null;
  const { username, total, weeks } = data;

  // Label the first week of each month, unless the next label would collide with it.
  const months = weeks.map((week) => monthOf(week[0].date));
  const labels = months.map((month, i) =>
    month !== months[i - 1] && months[i + 2] === month ? month : "",
  );

  return (
    <Section label="GitHub activity">
      {/* Newest weeks stay in view; on narrow screens the oldest are clipped off the left. */}
      <RevealGroup
        stagger={0.05}
        style={{ "--y": "14px" } as CSSProperties}
        role="img"
        aria-label={`${total} GitHub contributions in the last year`}
        className="flex justify-end gap-[2px] overflow-hidden sm:justify-between"
      >
        {/* Revealed a month at a time: one animated layer per week was too many. */}
        {chunk(weeks, 4).map((month, m) => (
          <RevealItem key={month[0][0].date} className="flex shrink-0 gap-[2px] sm:gap-[2.4px]">
            {month.map((week, w) => (
              <div
                key={week[0].date}
                className="flex w-[10px] shrink-0 flex-col gap-[2px] [&>i]:size-[10px] [&>i]:rounded-[2px]"
              >
                <span className="h-5 text-[11px] whitespace-nowrap text-muted">{labels[m * 4 + w]}</span>
                {week.map((day) => (
                  <i key={day.date} title={day.label} className={LEVELS[day.level]} />
                ))}
              </div>
            ))}
          </RevealItem>
        ))}
      </RevealGroup>
      <Reveal className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
        <p>
          {total} contributions in the last year by{" "}
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noreferrer"
            className="text-fg underline decoration-fg/25 underline-offset-4 transition-colors hover:decoration-fg"
          >
            @{username}
          </a>
        </p>
        <p aria-hidden="true" className="flex items-center gap-1">
          <span className="mr-1">Less</span>
          {LEVELS.map((level) => (
            <span key={level} className={`size-[10px] rounded-[2px] ${level}`} />
          ))}
          <span className="ml-1">More</span>
        </p>
      </Reveal>
    </Section>
  );
}
