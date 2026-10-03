"use client";

import { Moon, Sun } from "lucide-react";

const apply = (theme: "light" | "dark") => {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {}
};

/**
 * No React state: the current theme lives on <html data-theme>, and CSS picks
 * which icon to show, so there's nothing to hydrate or mismatch.
 *
 * Switching uses the View Transitions API: the new theme spreads out in a soft
 * circle from the button. Falls back to an instant switch where unsupported or
 * when the visitor prefers reduced motion.
 */
export function ThemeToggle() {
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced || document.visibilityState !== "visible") return apply(next);

    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    document
      .startViewTransition(() => apply(next))
      .ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 550, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      // The browser may skip the animation (e.g. tab hidden); the theme has still switched.
      .catch(() => {});
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="grid size-7 place-items-center rounded-lg text-fg/55 transition-colors hover:bg-fg/[0.06] hover:text-fg"
    >
      <Sun className="hidden size-3.5 dark:block" aria-hidden="true" />
      <Moon className="size-3.5 dark:hidden" aria-hidden="true" />
    </button>
  );
}
