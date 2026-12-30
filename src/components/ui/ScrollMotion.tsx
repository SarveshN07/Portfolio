import { cn } from "@/lib/utils";

// Both effects are CSS scroll-driven animations (globals.css), so scrolling runs no JS for them.
// Browsers without `animation-timeline` just don't show them.

/** Thin accent line across the top that tracks how far down the page you are. */
export function ScrollProgress() {
  return (
    <div
      aria-hidden="true"
      className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-accent"
    />
  );
}

/** Lets its content sink and fade as it scrolls off the top. For the first thing on a page only. */
export function ScrollAway({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("scroll-away", className)}>
      <div className="size-full">{children}</div>
    </div>
  );
}
