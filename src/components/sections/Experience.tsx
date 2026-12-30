"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ArrowUpRight, BadgeCheck, BookOpen, BriefcaseBusiness, ChevronDown, GraduationCap } from "lucide-react";
import type { Experience as ExperienceItem } from "@/lib/schemas";
import { tint } from "@/lib/utils";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";

const TYPES = {
  work: { Icon: BriefcaseBusiness, color: "#F59E0B", link: "Company site" },
  education: { Icon: GraduationCap, color: "#3B82F6", link: "School site" },
  certification: { Icon: BadgeCheck, color: "#10B981", link: "Verify credential" },
  publication: { Icon: BookOpen, color: "#A855F7", link: "Read the paper" },
};

function Row({ item, defaultOpen }: { item: ExperienceItem; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const reduced = useReducedMotion();
  const panelId = useId();
  const { Icon, color, link } = TYPES[item.type];
  const expandable = item.points.length > 0 || !!item.url;

  const summary = (
    <>
      {item.logo ? (
        <span className="relative size-10 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
          <Image src={item.logo} alt="" fill sizes="40px" className="object-contain p-1.5" />
        </span>
      ) : (
        <span style={tint(color)} className="tint-tile grid size-10 shrink-0 place-items-center rounded-xl border">
          <Icon className="tint size-[18px]" aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-medium text-fg">{item.role}</span>
          <span className="text-[13px] text-muted tabular-nums">
            {item.end ? `${item.start} – ${item.end}` : item.start}
          </span>
        </span>
        <span className="mt-0.5 block text-sm text-muted">
          {item.wordmark ? (
            <Image
              src={item.wordmark}
              alt={item.company}
              width={108}
              height={12}
              className="mr-0.5 inline-block h-[11px] w-auto align-baseline"
            />
          ) : (
            item.company
          )}
          {item.location && ` · ${item.location}`}
        </span>
      </span>
      {/* Keeps dates aligned between rows that open and rows that don't. */}
      <span className="w-4 shrink-0 pt-1 text-muted">
        {expandable && (
          <ChevronDown
            className={`size-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        )}
      </span>
    </>
  );

  if (!expandable) return <div className="flex gap-3.5 py-3">{summary}</div>;

  return (
    <>
      <h3>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className="-mx-3 flex w-[calc(100%+1.5rem)] gap-3.5 rounded-xl px-3 py-3 text-left transition-colors hover:bg-fg/[0.03]"
        >
          {summary}
        </button>
      </h3>
      {/* Always in the HTML; `inert` keeps closed panels out of tab order and screen readers. */}
      <m.div
        id={panelId}
        inert={!open}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden"
      >
        <div className="pt-1 pb-4 pl-[54px] text-sm leading-relaxed text-muted">
          {item.points.length > 0 && (
            <ul className="space-y-1.5">
              {item.points.map((point) => (
                <li key={point} className="flex gap-2.5">
                  <span className="mt-2.5 h-px w-2 shrink-0 bg-fg/30" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          )}
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 text-fg underline decoration-fg/25 underline-offset-4 transition-colors hover:decoration-fg"
            >
              {link} <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </m.div>
    </>
  );
}

/** Compact rows that expand for detail. */
export function ExperienceList({ items, openFirst = false }: { items: ExperienceItem[]; openFirst?: boolean }) {
  return (
    <RevealGroup className="-my-3 divide-y divide-dashed divide-line">
      {items.map((item, i) => (
        <RevealItem key={`${item.company}-${item.role}`}>
          <Row item={item} defaultOpen={openFirst && i === 0} />
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
