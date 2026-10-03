import { cn } from "@/lib/utils";

/**
 * Load-time fade done in CSS, not JS: it starts before hydration, so the hero
 * (the LCP element) is never held invisible waiting for React.
 */
export function FadeIn({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("animate-fade-in", className)} style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  );
}
