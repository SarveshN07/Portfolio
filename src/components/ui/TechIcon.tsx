import "server-only";
import * as Si from "react-icons/si";
import type { IconType } from "react-icons";

// Server-only: looks up any react-icons "Si*" name from the JSON without shipping the icon set to the browser.
export function TechIcon({ name, className }: { name: string; className?: string }) {
  const Icon = (Si as Record<string, IconType | undefined>)[name];
  if (!Icon) return null;
  return <Icon className={className} aria-hidden="true" />;
}
