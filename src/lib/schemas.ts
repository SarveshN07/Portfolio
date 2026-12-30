import { z } from "zod";

// Empty string means "not set" — the UI hides that field.
const link = z.union([z.url(), z.string().startsWith("/"), z.literal("")]).default("");

export const socialSchema = z.object({
  label: z.string(),
  url: z.string(),
  icon: z.enum(["github", "linkedin", "x", "email", "instagram", "youtube", "dribbble", "website"]),
});

function isTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export const profileSchema = z.object({
  name: z.string().min(1),
  role: z.string(),
  tagline: z.string(),
  location: z.string().default(""),
  // IANA name, e.g. "Asia/Kolkata": shows your local time next to the location.
  timeZone: z
    .string()
    .default("")
    .refine((tz) => !tz || isTimeZone(tz), "must be an IANA time zone such as Asia/Kolkata"),
  email: z.email(),
  available: z.boolean().default(false),
  siteUrl: z.url(),
  resume: link,
  avatar: link,
  bio: z.array(z.string()),
  stats: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  socials: z.array(socialSchema).default([]),
});

const LAYERS = ["client", "logic", "data", "ai", "ship"] as const;

// One group per box of the system map in the Skills section.
export const skillsSchema = z.array(
  z.object({
    layer: z.enum(LAYERS),
    category: z.string(),
    items: z.array(
      z.object({
        name: z.string(),
        // Any react-icons "Si*" name, see https://react-icons.github.io/react-icons/icons/si/
        icon: z.string().default(""),
        // Hex colour for the chip; falls back to the site accent.
        color: z.union([z.string().regex(/^#[0-9a-fA-F]{6}$/, "must be a hex colour like #3178C6"), z.literal("")]).default(""),
      }),
    ),
  }),
).refine((groups) => groups.length === LAYERS.length && LAYERS.every((l) => groups.some((g) => g.layer === l)), {
  message: `needs exactly one group for each layer: ${LAYERS.join(", ")}`,
});

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, "slug must be lowercase letters, numbers and dashes"),
  title: z.string(),
  description: z.string(),
  longDescription: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
  image: link,
  tags: z.array(z.string()).default([]),
  live: link,
  github: link,
  featured: z.boolean().default(false),
  year: z.number().int().optional(),
});

export const projectsSchema = z.array(projectSchema).superRefine((projects, ctx) => {
  const seen = new Set<string>();
  for (const [i, p] of projects.entries()) {
    if (seen.has(p.slug)) ctx.addIssue({ code: "custom", path: [i, "slug"], message: `duplicate slug "${p.slug}"` });
    seen.add(p.slug);
  }
});

export const experienceSchema = z.array(
  z.object({
    // "work" goes under Experience; everything else under Education & credentials.
    type: z.enum(["work", "education", "certification", "publication"]).default("work"),
    company: z.string(),
    // Optional: a square mark for the tile, and a wide logo shown in place of the company name.
    logo: link,
    wordmark: link,
    role: z.string(),
    start: z.string(),
    end: z.string().default(""),
    location: z.string().default(""),
    url: link,
    points: z.array(z.string()).default([]),
  }),
);

// Blog posts live elsewhere (Medium, Blogger, dev.to...); the site just links out.
export const postsSchema = z.array(
  z.object({
    title: z.string().min(1),
    url: z.url(),
    date: z.string().default(""), // optional, shown as written, e.g. "Mar 2026"
    summary: z.string().default(""),
  }),
);

export type Profile = z.infer<typeof profileSchema>;
export type Social = z.infer<typeof socialSchema>;
export type SkillGroup = z.infer<typeof skillsSchema>[number];
export type Project = z.infer<typeof projectSchema>;
export type Experience = z.infer<typeof experienceSchema>[number];
export type Post = z.infer<typeof postsSchema>[number];
