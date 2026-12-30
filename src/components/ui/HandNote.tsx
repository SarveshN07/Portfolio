"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";

// Shaft and head of each arrow, in a 40x32 box.
const ARROWS = {
  up: ["M6 28 C 20 28, 32 22, 33 6", "M27 12 L 33 5 L 38 13"],
  down: ["M4 5 C 18 3, 30 10, 31 27", "M25 20 L 31 28 L 37 20"],
  left: ["M36 8 C 28 24, 16 24, 5 18", "M12 12 L 4 17 L 11 25"],
} as const;

/** A small handwritten aside whose arrow draws itself in. Decorative, so hidden from screen readers. */
export function HandNote({
  children,
  arrow,
  className,
}: {
  children: React.ReactNode;
  arrow: keyof typeof ARROWS;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const drawing = (
    <m.svg
      viewBox="0 0 40 32"
      className="h-7 w-9 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true }}
    >
      {ARROWS[arrow].map((d, i) => (
        <m.path
          key={d}
          d={d}
          variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
          transition={reduced ? { duration: 0 } : { duration: i ? 0.25 : 0.7, delay: i ? 1.2 : 0.5, ease: "easeInOut" }}
        />
      ))}
    </m.svg>
  );

  return (
    <span aria-hidden="true" className={cn("inline-flex items-center gap-1.5 text-muted select-none", className)}>
      {arrow === "left" && drawing}
      <span className="-rotate-3 font-hand text-xl leading-none whitespace-nowrap">{children}</span>
      {arrow !== "left" && drawing}
    </span>
  );
}
