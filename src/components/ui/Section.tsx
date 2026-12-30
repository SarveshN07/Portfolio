import { cn } from "@/lib/utils";
import { BarReveal } from "./Reveal";

/**
 * A band of the page: a slim title bar between dashed hairlines, then the content.
 * `as` sets the title's level: "h1" on pages whose bar is the page title, "p" where
 * the page has its own h1.
 */
export function Section({
  id,
  label,
  as: Title = "h2",
  note,
  className,
  children,
}: {
  id?: string;
  label: string;
  as?: "h1" | "h2" | "p";
  /** Small aside at the right of the bar, on wider screens. */
  note?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-4 border-t border-dashed border-line first:border-t-0">
      <div className="relative border-b border-dashed border-line bg-fg/[0.025] px-5 py-2.5 sm:px-8">
        <BarReveal>
          <Title className="text-[17px] font-semibold tracking-[-0.01em] text-fg">{label}</Title>
        </BarReveal>
        {note && <div className="absolute top-3 right-8 hidden sm:block">{note}</div>}
      </div>
      <div className={cn("px-5 py-8 sm:px-8", className)}>{children}</div>
    </section>
  );
}
