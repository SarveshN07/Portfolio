# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — dev server on :3000 (Turbopack). Only one `next dev` per directory is allowed; if one is already running, use it rather than starting another.
- `npm run build` — static production build. Also the content validator: invalid JSON in `content/` fails the build with a Zod error naming the file and field.
- `npm run lint` — ESLint (flat config). There is no test suite; verify with `npx tsc --noEmit`, lint, and a build.
- Stale `.next/types/validator.ts` errors from `tsc` after deleting a route are fixed by running a build.

## Stack

Next.js 16 (App Router, all pages statically generated) · React 19 · Tailwind CSS v4 (CSS-first config in `src/app/globals.css`, no tailwind.config) · Motion (`motion/react`) · Lenis smooth scroll · Zod 4. Next 16 has breaking changes vs. older versions — `params` is a Promise, use the generated `PageProps<"/route">` / `LayoutProps` helpers.

## Architecture

**Content is data, not code.** Everything the owner edits lives in `content/*.json` (`profile`, `skills`, `projects`, `experience`, `blog`). `src/lib/schemas.ts` defines the shape of every file; `src/lib/content.ts` imports the JSON, validates it once per process (`once()` memo), and exposes getters (`getProfile`, `getProjects`, `getPosts`, …). Components never import JSON directly. Conventions enforced by the schemas: empty string `""` means "not set" and hides that UI (links, avatar, resume); projects/posts render in file order; `year` and experience `end` are optional. Blog posts are external links only (`title`, `url`, optional `date`/`summary`) — there is no MDX; the Blog nav link and home section hide when `blog.json` is empty.

**Layout frame.** `layout.tsx` wraps pages in a centered hairline-bordered column (`frame` utility). Every home section uses `Section` from `src/components/ui/Section.tsx`, which draws the top hairline, the `+` crosses on the frame edges, and the mono index row (`[ 02 / 05 ] · SKILLS`); `SectionTitle` gives the two-tone (ink + accent) headline. Section index/total numbers are passed from `src/app/page.tsx`.

**Theming.** Colors are CSS variables in `globals.css` (`--bg --card --fg --muted --line --accent --glow`) exposed as Tailwind colors (`bg-bg`, `text-fg`, `border-line`, …). Dark is the default in `:root`; light overrides under `[data-theme="light"]`. An inline script in `layout.tsx` applies the saved theme before paint (no flash); the `dark:` variant is a custom variant keyed on `data-theme`. Use `bg-fg/[0.06]`-style fills rather than black/white so both themes work. Canvas code reads the theme from `document.documentElement.dataset.theme` (and `AsciiStorm` re-inks via a MutationObserver). `ThemeToggle` switches with a View Transition circle reveal.

**Server vs. client boundary.** Pages and most sections are server components. Client components are the interactive leaves: `Navbar`, `ThemeToggle`, `Reveal`, `ProjectCard`/`ProjectsGrid`, `ExperienceTimeline`, `AsciiStorm`, `Cursor`, providers. `TechIcon` is `server-only` because it looks up any `react-icons/si` name from JSON via `import * as Si` — never import it into a client component.

**Motion is lazy-loaded.** `MotionProvider` wraps the app in `<LazyMotion strict>` with `domMax` loaded asynchronously. Client components must use `import * as m from "motion/react-m"` and `<m.div>`; using `motion.div` throws under `strict`. Hooks (`useScroll`, `useMotionValue`, …) still come from `motion/react`. Hero entrance fades are CSS (`FadeIn` → `animate-fade-in`), not Motion, so the LCP text isn't hidden until hydration.

## Performance-sensitive pieces

These were profiled; keep their constraints when editing:

- `src/components/cursor/Cursor.tsx` — no React state while the pointer moves. Position lives in local variables; the dot's `transform` is written directly in the event handler, the ring eases in a rAF loop that stops when settled. Enabled only for `(pointer: fine)`; adds `html.custom-cursor` to hide the native cursor.
- `src/components/cursor/lightning.ts` — click lightning on a fixed full-screen canvas. Bolts are rendered once into an offscreen sprite per strike and blitted with `globalAlpha`; do not reintroduce `shadowBlur` (far too slow per frame).
- `src/components/sections/AsciiStorm.tsx` — hero ASCII field. Draws each row as joined strings (~3 `fillText` per row, using `ctx.letterSpacing` to pad glyphs to the cell width); this measured ~4× faster than per-glyph `fillText` and faster than a `drawImage` atlas. The wave field is separable (per-column/per-row trig only), runs at 20fps, and pauses off-screen.
- Skills marquee is pure CSS (`.marquee-track` keyframes in `globals.css`); each half of the track is padded to ≥12 chips so the loop has no gap.
- `Section` bodies use `content-visibility: auto` (`cv-auto`); it's on the inner div, not the `<section>`, so the edge crosses aren't clipped.
- `SmoothScroll` resets Lenis on every route change; without it pages open part-way scrolled.

## Project skills

`.claude/skills/` contains `frontend-design` (design direction) and `vercel-react-best-practices` (performance rules referenced in code comments). The visual direction is modeled on firecrawl.dev: framed layout, mono index labels, orange `#FA5D19` accent, Geist + Geist Mono.
