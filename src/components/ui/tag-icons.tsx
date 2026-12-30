import "server-only";
import type { ReactNode } from "react";
import { getSkills } from "@/lib/content";
import type { Project } from "@/lib/schemas";
import { tint } from "@/lib/utils";
import { TechIcon } from "./TechIcon";

export type TagIcons = Record<string, ReactNode>;

// Project tags that aren't in content/skills.json. No `icon` means a coloured dot.
const EXTRAS: Record<string, { icon?: string; color: string }> = {
  Prisma: { icon: "SiPrisma", color: "#5A67D8" },
  Zod: { icon: "SiZod", color: "#3E67B1" },
  "OpenAI SDK": { color: "#10A37F" },
  "OpenAI Agents SDK": { color: "#10A37F" },
  Inngest: { color: "#6366F1" },
  ImageKit: { color: "#0450D5" },
  Scapy: { color: "#F59E0B" },
  RAG: { color: "#EC4899" },
};

/** A small coloured logo (or dot) per tag. Built on the server because TechIcon is server-only. */
export function getTagIcons(projects: Project[]): TagIcons {
  const known = new Map(getSkills().flatMap((group) => group.items.map((item) => [item.name, item] as const)));
  const icons: TagIcons = {};
  for (const tag of new Set(projects.flatMap((p) => p.tags))) {
    const { icon = "", color = "" } = known.get(tag) ?? EXTRAS[tag] ?? {};
    icons[tag] = <SkillIcon icon={icon} color={color} className="size-3" />;
  }
  return icons;
}

/** Logo in its own colour, or a dot when there's no logo for it. */
export function SkillIcon({ icon, color, className }: { icon: string; color: string; className: string }) {
  const style = tint(color || "var(--muted)");
  return icon ? (
    <span style={style} className="tint shrink-0">
      <TechIcon name={icon} className={className} />
    </span>
  ) : (
    <span style={style} className="tint size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
  );
}
