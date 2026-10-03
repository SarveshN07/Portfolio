import { FaDribbble, FaGithub, FaInstagram, FaLinkedin, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { Globe, Mail } from "lucide-react";
import type { Social } from "@/lib/schemas";

const icons = {
  github: FaGithub,
  linkedin: FaLinkedin,
  x: FaXTwitter,
  instagram: FaInstagram,
  youtube: FaYoutube,
  dribbble: FaDribbble,
  email: Mail,
  website: Globe,
} satisfies Record<Social["icon"], unknown>;

export function SocialIcon({ icon, className }: { icon: Social["icon"]; className?: string }) {
  const Icon = icons[icon];
  return <Icon className={className} aria-hidden="true" />;
}

export function SocialLinks({ socials, className }: { socials: Social[]; className?: string }) {
  return (
    <ul className={className ?? "flex items-center gap-2"}>
      {socials.map((s) => (
        <li key={s.label}>
          <a
            href={s.url}
            target={s.url.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            aria-label={s.label}
            className="grid size-9 place-items-center rounded-lg border border-line bg-card text-fg/60 transition-colors hover:border-accent/40 hover:text-accent"
          >
            <SocialIcon icon={s.icon} className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
