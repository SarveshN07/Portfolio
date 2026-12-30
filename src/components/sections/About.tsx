import type { Profile } from "@/lib/schemas";
import { RevealGroup, RevealItem, Words } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";

export function About({ profile }: { profile: Profile }) {
  const [lead, ...more] = profile.bio;

  return (
    <Section id="about" label="About">
      <div className="space-y-4 leading-relaxed text-pretty text-muted">
        {/* First sentence in ink, the rest in grey. */}
        {lead && <p>{twoTone(lead)}</p>}
        {more.map((p, i) => (
          <p key={i}>
            <Words text={p} />
          </p>
        ))}
      </div>

      {profile.stats.length > 0 && (
        <RevealGroup className="mt-8 grid overflow-hidden rounded-xl border border-line bg-card sm:grid-cols-3">
          {profile.stats.map((s) => (
            <RevealItem key={s.label} className="border-line p-4 not-last:border-b sm:not-last:border-r sm:not-last:border-b-0">
              <p className="text-xs text-muted">{s.label}</p>
              <p className="mt-1 text-2xl font-medium tracking-tight text-fg">{s.value}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      )}
    </Section>
  );
}

function twoTone(text: string) {
  const i = text.search(/[.!?](\s|$)/);
  if (i === -1) return <Words text={text} className="text-fg" />;
  return (
    <>
      <Words text={text.slice(0, i + 1)} className="font-medium text-fg" />
      <Words text={text.slice(i + 1)} />
    </>
  );
}
