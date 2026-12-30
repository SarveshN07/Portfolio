import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { InView } from "./InView";

type DivProps = ComponentProps<"div">;

/** Lifts its content in once when scrolled into view. */
export function Reveal({ delay = 0, className, style, ...props }: DivProps & { delay?: number }) {
  return (
    <InView className={cn("reveal", className)} style={{ "--delay": `${delay}s`, ...style } as CSSProperties} {...props} />
  );
}

/** Staggers the <RevealItem>s inside it. */
export function RevealGroup({ stagger = 0.08, style, ...props }: DivProps & { stagger?: number }) {
  return <InView style={{ "--stagger": `${stagger}s`, ...style } as CSSProperties} {...props} />;
}

/** Starting offset can be changed with the CSS variables --y, --turn and --zoom. */
export function RevealItem({ className, ...props }: DivProps) {
  return <div className={cn("reveal", className)} {...props} />;
}

/** Section title: slides in while an accent line sweeps along the bar's lower edge. */
export function BarReveal({ children }: { children: React.ReactNode }) {
  return (
    <InView margin={80}>
      <div className="reveal" style={{ "--x": "-20px", "--y": "0px" } as CSSProperties}>
        {children}
      </div>
      <span aria-hidden="true" className="bar-sweep absolute inset-x-0 -bottom-px h-px origin-left bg-accent" />
    </InView>
  );
}

const WORDS_PER_STEP = 5;

/**
 * Text that fades in a few words at a time. Stepping single words put 100+ layers on screen at
 * once and dropped frames; the spans stay inline so the text wraps as normal. It starts faint, not
 * hidden, so text near the top is readable (and counts as painted) before the scripts load.
 */
export function Words({ text, className }: { text: string; className?: string }) {
  const steps = text.match(new RegExp(`\\s*(?:\\S+\\s*){1,${WORDS_PER_STEP}}`, "g")) ?? [];
  return (
    <InView as="span" margin={40} className={className} style={{ "--stagger": "0.07s", "--y": "0px", "--from": 0.2 } as CSSProperties}>
      {steps.map((step, i) => (
        <span key={i} className="reveal">
          {step}
        </span>
      ))}
    </InView>
  );
}
