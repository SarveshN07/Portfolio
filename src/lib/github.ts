import "server-only";
import type { Profile } from "./schemas";

export type ContributionDay = { date: string; level: number; label: string };
export type Contributions = { username: string; total: string; weeks: ContributionDay[][] };

const githubUsername = (profile: Profile) =>
  profile.socials.find((s) => s.icon === "github")?.url.match(/github\.com\/([\w-]+)\/?$/)?.[1];

/**
 * The public contribution calendar, read from the same HTML fragment GitHub's own profile
 * page loads (the official API needs a token). Refreshed daily. Returns null on any
 * problem, including a markup change, and the section is simply left out.
 */
export async function getContributions(profile: Profile): Promise<Contributions | null> {
  const username = githubUsername(profile);
  if (!username) return null;

  try {
    const res = await fetch(`https://github.com/users/${username}/contributions`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const labels = new Map<string, string>();
    for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)</g)) labels.set(id, text.trim());

    const days: ContributionDay[] = [];
    for (const [cell] of html.matchAll(/<td[^>]*\sdata-date="[^>]*>/g)) {
      const date = cell.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
      const level = cell.match(/data-level="([0-4])"/)?.[1];
      const id = cell.match(/\sid="([^"]+)"/)?.[1];
      if (date && level) days.push({ date, level: Number(level), label: labels.get(id ?? "") ?? date });
    }
    const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1];
    if (!total || days.length < 300) return null;

    // GitHub lists them by weekday row; the calendar starts on a Sunday.
    days.sort((a, b) => a.date.localeCompare(b.date));
    const weeks: ContributionDay[][] = [];
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
    return { username, total, weeks };
  } catch {
    return null;
  }
}
