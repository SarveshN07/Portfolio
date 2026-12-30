"use client";

import { type ComponentProps, useEffect, useRef } from "react";

/**
 * Sets `data-shown` while its content is on screen; CSS in globals.css does the animating, so
 * nothing runs in JS per frame and no React re-render happens. With `repeat` it sets `data-live`
 * instead, and clears it on the way out (used to stop looping animations off screen).
 */
export function InView({
  as: Tag = "div",
  repeat = false,
  margin = 60,
  ...props
}: ComponentProps<"div"> & { as?: "div" | "span"; repeat?: boolean; margin?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also counts content already scrolled past, e.g. after jumping to an anchor.
        const seen = entry.isIntersecting || (!repeat && entry.boundingClientRect.top < 0);
        if (!seen) {
          if (repeat) delete el.dataset.live;
          return;
        }
        if (!repeat) {
          // Position in the group, for the stagger delay.
          el.querySelectorAll<HTMLElement>(".reveal").forEach((item, i) => item.style.setProperty("--i", `${i}`));
          observer.disconnect();
        }
        el.dataset[repeat ? "live" : "shown"] = "";
      },
      { rootMargin: repeat ? "0px" : `0px 0px -${margin}px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [repeat, margin]);

  return <Tag ref={ref} {...props} />;
}
