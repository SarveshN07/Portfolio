"use client";

import { type HTMLMotionProps } from "motion/react";
import * as m from "motion/react-m";

// Only opacity + transform: both run on the compositor. (Animating blur() filters is what made scrolling janky.)
const hidden = { opacity: 0, y: 16 };
const shown = { opacity: 1, y: 0 };

/** Fades + lifts its content once when scrolled into view. */
export function Reveal({ delay = 0, ...props }: HTMLMotionProps<"div"> & { delay?: number }) {
  return (
    <m.div
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    />
  );
}

/** Staggers its direct <RevealItem> children. */
export function RevealGroup({ stagger = 0.08, ...props }: HTMLMotionProps<"div"> & { stagger?: number }) {
  return (
    <m.div
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "-60px" }}
      variants={{ shown: { transition: { staggerChildren: stagger } } }}
      {...props}
    />
  );
}

export function RevealItem(props: HTMLMotionProps<"div">) {
  return (
    <m.div
      variants={{ hidden, shown }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    />
  );
}

