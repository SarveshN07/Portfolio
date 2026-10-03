import { Reveal } from "./Reveal";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** A small "+" sitting on the frame's hairlines where a section starts. */
export function Cross({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute z-10 size-[11px]", className)}>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-fg/25" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-fg/25" />
    </span>
  );
}

/**
 * A framed band: hairline on top, crosses on the frame edges, and an optional
 * mono index row like `[ 02 / 06 ] · PROJECTS`.
 */
export function Section({
  id,
  label,
  index,
  total,
  className,
  children,
}: {
  id?: string;
  label?: string;
  index?: number;
  total?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="relative scroll-mt-16 border-t border-line">
      <Cross className="-left-[6px] -top-[6px]" />
      <Cross className="-right-[6px] -top-[6px]" />
      {label && (
        <div className="relative flex items-center gap-2.5 border-b border-line px-6 py-3.5 font-mono text-xs uppercase tracking-wide text-fg/40 sm:px-10">
          <span className="absolute -left-px top-1/2 h-4 w-0.5 -translate-y-1/2 bg-accent" aria-hidden="true" />
          {index !== undefined && total !== undefined && (
            <>
              <span>
                [ <span className="text-accent">{pad(index)}</span> / {pad(total)} ]
              </span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>{label}</span>
        </div>
      )}
      <div className={cn("cv-auto px-6 py-16 sm:px-10 sm:py-20", className)}>{children}</div>
    </section>
  );
}

/** Headline in two tones: the first line in ink, the second in the accent. */
export function SectionTitle({
  title,
  accent,
  description,
  center,
  className,
}: {
  title: string;
  accent?: string;
  description?: string;
  center?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={cn("mb-10 sm:mb-12", center && "mx-auto text-center", className)}>
      <h2 className="text-[clamp(2rem,5vw,3rem)] leading-[1.08] font-medium tracking-[-0.02em] text-fg">
        {title}
        {accent && (
          <>
            <br />
            <span className="text-accent">{accent}</span>
          </>
        )}
      </h2>
      {description && <p className={cn("mt-4 max-w-xl text-lg text-muted", center && "mx-auto")}>{description}</p>}
    </Reveal>
  );
}

/** Firecrawl-style tag: `// ⚡ Label \` over a hairline. */
export function Badge({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2.5 border-b border-line pb-2.5 text-sm text-fg">
      <span className="font-mono text-fg/25" aria-hidden="true">{"//"}</span>
      {icon && <span className="text-accent [&>svg]:size-4">{icon}</span>}
      {children}
      <span className="font-mono text-fg/25" aria-hidden="true">{"\\\\"}</span>
    </span>
  );
}
