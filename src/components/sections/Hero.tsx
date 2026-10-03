import Link from "next/link";
import { Zap } from "lucide-react";
import type { Profile } from "@/lib/schemas";
import { FadeIn } from "@/components/ui/FadeIn";
import { SocialLinks } from "@/components/ui/SocialIcon";
import { AsciiStorm } from "./AsciiStorm";

function Sparkle({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute grid size-11 place-items-center rounded-full border border-line bg-bg text-accent ${className}`}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="currentColor">
        <path d="M8 0c.4 4.2 3.8 7.6 8 8-4.2.4-7.6 3.8-8 8-.4-4.2-3.8-7.6-8-8 4.2-.4 7.6-3.8 8-8Z" />
      </svg>
    </span>
  );
}

export function Hero({ profile }: { profile: Profile }) {
  const [first, ...rest] = profile.name.split(/\s+/);

  return (
    <section className="relative isolate overflow-hidden">
      {/* Header cells, ASCII storm, and the two sparkles on the grid */}
      <div className="hero-cells absolute inset-x-0 top-0 -z-10 h-[300px]" aria-hidden="true" />
      <AsciiStorm className="absolute inset-0 -z-10 size-full" />
      <Sparkle className="left-[calc(9%-22px)] top-[128px] hidden lg:grid" />
      <Sparkle className="right-[calc(9%-22px)] top-[128px] hidden lg:grid" />

      <div className="flex min-h-[100svh] flex-col items-center justify-center px-6 pt-28 pb-20 text-center">
        <FadeIn delay={0.05}>
          {profile.available ? (
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2.5 rounded-full border border-line bg-card py-1 pr-1 pl-3.5 text-[13px] text-fg shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:border-fg/20"
            >
              Open to new roles
              <span className="grid size-5 place-items-center rounded-full bg-fg text-bg">
                <Zap className="size-3" aria-hidden="true" />
              </span>
            </Link>
          ) : (
            <span className="text-[13px] text-muted">{profile.location}</span>
          )}
        </FadeIn>

        <FadeIn delay={0.15}>
          <h1 className="mt-7 text-[clamp(2.4rem,6.5vw,3.9rem)] leading-[1.06] font-medium tracking-[-0.03em] text-fg">
            Hi, I&apos;m {first} {rest.join(" ")}
            <br />
            <span className="text-accent">{profile.role}</span>
          </h1>
        </FadeIn>

        <FadeIn delay={0.3}>
          <p className="mx-auto mt-6 max-w-[46ch] text-lg leading-relaxed text-pretty text-fg/70">{profile.tagline}</p>
        </FadeIn>

        <FadeIn delay={0.45} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/projects"
            className="rounded-[10px] bg-accent px-5 py-2.5 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_1px_2px_rgba(250,93,25,0.4)] transition-colors hover:bg-glow"
          >
            See my work
          </Link>
          <a
            href={`mailto:${profile.email}`}
            className="rounded-[10px] bg-fg/[0.06] px-5 py-2.5 text-[15px] font-medium text-fg transition-colors hover:bg-fg/[0.1]"
          >
            Email me
          </a>
          {profile.resume && (
            <a
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              className="rounded-[10px] bg-fg/[0.06] px-5 py-2.5 text-[15px] font-medium text-fg transition-colors hover:bg-fg/[0.1]"
            >
              Resume
            </a>
          )}
        </FadeIn>

        <FadeIn delay={0.55} className="mt-6">
          <SocialLinks socials={profile.socials.filter((s) => s.icon !== "email")} className="flex items-center gap-2" />
        </FadeIn>

        <FadeIn delay={0.8} className="mt-12 hidden font-mono text-xs text-fg/40 pointer-fine:block">
          [ click anywhere to strike ]
        </FadeIn>
      </div>
    </section>
  );
}
