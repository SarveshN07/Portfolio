import { Mail } from "lucide-react";
import type { Profile } from "@/lib/schemas";
import { Reveal } from "@/components/ui/Reveal";
import { HandNote } from "@/components/ui/HandNote";
import { Section } from "@/components/ui/Section";

export function Contact({ profile }: { profile: Profile }) {
  return (
    <Section id="contact" label="Get in touch">
      <Reveal>
        <p className="max-w-[52ch] leading-relaxed text-muted">
          got an idea, a role, or a backend that needs building? my inbox is always open.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex max-w-full items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-medium break-all text-bg transition-colors hover:bg-fg/85"
          >
            <Mail className="size-4 shrink-0" aria-hidden="true" /> {profile.email}
          </a>
          <HandNote arrow="left">come say hi</HandNote>
        </div>
      </Reveal>
    </Section>
  );
}
