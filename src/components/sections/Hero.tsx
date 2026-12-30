import Image from "next/image";
import { FileText, Mail, MapPin } from "lucide-react";
import type { Profile } from "@/lib/schemas";
import { FadeIn } from "@/components/ui/FadeIn";
import { HandNote } from "@/components/ui/HandNote";
import { LocalTime } from "@/components/ui/LocalTime";
import { ScrollAway } from "@/components/ui/ScrollMotion";
import { SocialLinks } from "@/components/ui/SocialIcon";
import { PixelBanner } from "./PixelBanner";

const button = "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors";

export function Hero({ profile }: { profile: Profile }) {
  const initials = profile.name
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join("");

  return (
    <section>
      <ScrollAway className="h-40 overflow-hidden border-b border-dashed border-line sm:h-52">
        <PixelBanner className="block size-full" />
      </ScrollAway>

      <div className="relative px-5 pb-10 sm:px-8">
        <div className="flex items-end justify-between gap-4">
          <div className="relative -mt-11 grid size-22 shrink-0 place-items-center overflow-hidden rounded-3xl border-4 border-bg bg-card text-2xl font-semibold tracking-tight text-fg">
            {profile.avatar ? (
              <Image src={profile.avatar} alt={profile.name} fill sizes="88px" className="object-cover" priority />
            ) : (
              <span aria-hidden="true">{initials}</span>
            )}
          </div>
          {profile.location && (
            <p className="flex flex-wrap items-center justify-end gap-x-2 pt-3 text-[13px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-accent" aria-hidden="true" />
                {profile.location}
              </span>
              {profile.timeZone && <LocalTime timeZone={profile.timeZone} />}
            </p>
          )}
        </div>

        {profile.location && profile.timeZone && (
          <HandNote arrow="up" className="absolute top-14 right-10 hidden sm:inline-flex">
            my local time
          </HandNote>
        )}

        <FadeIn delay={0.05} className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-fg sm:text-4xl">{profile.name}</h1>
          {profile.available && (
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-2.5 py-1 text-xs text-muted">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
              Open to new roles
            </span>
          )}
        </FadeIn>

        <FadeIn delay={0.12}>
          <p className="mt-1 text-muted">{profile.role}</p>
        </FadeIn>

        <FadeIn delay={0.2}>
          <p className="mt-5 max-w-[52ch] leading-relaxed text-pretty text-fg/85">{profile.tagline}</p>
        </FadeIn>

        <FadeIn delay={0.28} className="mt-6 flex flex-wrap items-center gap-2.5">
          {profile.resume && (
            <a href={profile.resume} target="_blank" rel="noreferrer" className={`${button} bg-fg text-bg hover:bg-fg/85`}>
              <FileText className="size-4" aria-hidden="true" /> Resume
            </a>
          )}
          <a
            href={`mailto:${profile.email}`}
            className={`${button} ${profile.resume ? "border border-line bg-card text-fg hover:border-fg/25" : "bg-fg text-bg hover:bg-fg/85"}`}
          >
            <Mail className={`size-4 ${profile.resume ? "text-accent" : ""}`} aria-hidden="true" /> Email me
          </a>
          <SocialLinks socials={profile.socials.filter((s) => s.icon !== "email")} />
        </FadeIn>
      </div>
    </section>
  );
}
