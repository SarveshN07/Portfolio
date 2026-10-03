import { Mail } from "lucide-react";
import type { Profile } from "@/lib/schemas";
import { Reveal } from "@/components/ui/Reveal";
import { Badge, Section, SectionTitle } from "@/components/ui/Section";
import { SocialLinks } from "@/components/ui/SocialIcon";

export function Contact({ profile, index, total }: { profile: Profile; index: number; total: number }) {
  return (
    <Section id="contact" label="Contact" index={index} total={total} className="relative isolate overflow-hidden text-center">
      <div className="bg-dots absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_50%,black,transparent)]" aria-hidden="true" />
      <Reveal>
        <Badge icon={<Mail />}>Say hello</Badge>
      </Reveal>
      <SectionTitle
        center
        className="mt-6"
        title="Let's build"
        accent="something together"
        description="Have a project in mind or just want to chat? My inbox is always open."
      />
      <Reveal className="flex flex-col items-center gap-6">
        <a
          href={`mailto:${profile.email}`}
          className="inline-flex max-w-full items-center gap-2 rounded-[10px] bg-accent px-5 py-2.5 text-[15px] font-medium break-all text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_1px_2px_rgba(250,93,25,0.4)] transition-colors hover:bg-glow"
        >
          <Mail className="size-4 shrink-0" aria-hidden="true" /> {profile.email}
        </a>
        <SocialLinks socials={profile.socials.filter((s) => s.icon !== "email")} className="flex items-center gap-2" />
      </Reveal>
    </Section>
  );
}
