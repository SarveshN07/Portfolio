import Image from "next/image";
import type { Profile } from "@/lib/schemas";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Section, SectionTitle } from "@/components/ui/Section";

export function About({ profile, index, total }: { profile: Profile; index: number; total: number }) {
  const [lead, ...more] = profile.bio;

  return (
    <Section id="about" label="About" index={index} total={total}>
      <SectionTitle title="A bit" accent="about me" />
      <div className={profile.avatar ? "grid gap-10 md:grid-cols-[1fr_240px]" : undefined}>
        <Reveal className="max-w-2xl space-y-5 text-lg leading-relaxed text-muted">
          {/* Firecrawl's two-tone paragraph: first sentence in ink, the rest in grey. */}
          {lead && <p>{twoTone(lead)}</p>}
          {more.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </Reveal>
        {profile.avatar && (
          <Reveal delay={0.1} className="relative aspect-square overflow-hidden rounded-xl border border-line bg-card">
            <Image src={profile.avatar} alt={profile.name} fill sizes="240px" className="object-cover" />
          </Reveal>
        )}
      </div>

      {profile.stats.length > 0 && (
        <RevealGroup className="mt-14 grid overflow-hidden rounded-xl border border-line bg-card sm:grid-cols-3">
          {profile.stats.map((s) => (
            <RevealItem key={s.label} className="border-line p-6 not-last:border-b sm:not-last:border-r sm:not-last:border-b-0">
              <p className="font-mono text-xs text-fg/40">{s.label}</p>
              <p className="mt-3 text-4xl font-medium tracking-tight text-fg">{s.value}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      )}
    </Section>
  );
}

function twoTone(text: string) {
  const i = text.search(/[.!?](\s|$)/);
  if (i === -1) return <span className="text-fg">{text}</span>;
  return (
    <>
      <span className="font-medium text-fg">{text.slice(0, i + 1)}</span>
      {text.slice(i + 1)}
    </>
  );
}
