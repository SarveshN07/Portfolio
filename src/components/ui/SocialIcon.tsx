import { FaDribbble, FaGithub, FaInstagram, FaLinkedin, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { Globe, Mail } from "lucide-react";
import type { Social } from "@/lib/schemas";
import { cn, tint } from "@/lib/utils";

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

const colors: Record<Social["icon"], string> = {
  github: "#8957E5",
  linkedin: "#0A66C2",
  x: "var(--fg)",
  instagram: "#E4405F",
  youtube: "#FF0000",
  dribbble: "#EA4C89",
  email: "var(--accent)",
  website: "#0EA5E9",
};

export function SocialIcon({ icon, className }: { icon: Social["icon"]; className?: string }) {
  const Icon = icons[icon];
  return <Icon className={cn("tint", className)} style={tint(colors[icon])} aria-hidden="true" />;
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
            className="grid size-9 place-items-center rounded-full border border-line bg-card text-fg/70 transition-colors hover:border-fg/25 hover:text-fg"
          >
            <SocialIcon icon={s.icon} className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
