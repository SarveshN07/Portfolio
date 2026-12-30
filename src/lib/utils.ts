import type { CSSProperties } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Sets the colour used by the `tint` and `tint-tile` classes in globals.css. */
export const tint = (color: string) => ({ "--c": color }) as CSSProperties;
