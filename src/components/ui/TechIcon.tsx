import "server-only";
import { FaAws } from "react-icons/fa6";
import { LuDatabase, LuInfinity, LuTreePine } from "react-icons/lu";
import * as Si from "react-icons/si";
import type { IconType } from "react-icons";

// For skills Simple Icons has no logo for.
const EXTRA: Record<string, IconType> = { FaAws, LuDatabase, LuInfinity, LuTreePine };

// Server-only: looks up any react-icons "Si*" name from the JSON without shipping the icon set to the browser.
export function TechIcon({ name, className }: { name: string; className?: string }) {
  const Icon = EXTRA[name] ?? (Si as Record<string, IconType | undefined>)[name];
  if (!Icon) return null;
  return <Icon className={className} aria-hidden="true" />;
}
