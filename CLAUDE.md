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

**Layout frame.** `layout.tsx` wraps pages in a 720px dashed column (`frame` utility, which also draws the outer guides). Every section uses `Section` from `src/components/ui/Section.tsx`: a slim title bar between dashed hairlines, then the content. Its `as` prop sets the heading level (`h1` when the bar is the page title, `p` when the page has its own `h1`).

**Navigation.** `Dock` is fixed to the bottom and holds page links, socials and the theme toggle. Icon sizes are driven by motion values, so magnifying never re-renders. The footer has extra bottom padding to stay clear of it.

**Theming.** Colors are CSS variables in `globals.css` (`--bg --card --fg --muted --line --accent --glow`) exposed as Tailwind colors (`bg-bg`, `text-fg`, `border-line`, …). Dark is the default in `:root`; light overrides under `[data-theme="light"]`. An inline script in `layout.tsx` applies the saved theme before paint (no flash); the `dark:` variant is a custom variant keyed on `data-theme`. Use `bg-fg/[0.06]`-style fills rather than black/white so both themes work. Canvas code reads the theme from `document.documentElement.dataset.theme` (and `PixelBanner` re-inks via a MutationObserver). `ThemeToggle` switches with a View Transition circle reveal.

**Coloured icons.** `tint(color)` (`src/lib/utils.ts`) sets `--c`; the `tint` and `tint-tile` classes mix it with the theme ink so any brand colour works in both themes. Project tag logos come from `getTagIcons` (`src/components/ui/tag-icons.tsx`, server-only), which reads `skills.json` first.

**Server vs. client boundary.** Pages and most sections are server components. Client components are the interactive leaves: `Dock`, `LocalTime`, `ThemeToggle`, `InView`, `Wire`, `ProjectsGrid`, `ExperienceList`, `HandNote`, `PixelBanner`, `Cursor`, providers. `TechIcon` is `server-only` because it looks up any `react-icons/si` name from JSON via `import * as Si` — never import it into a client component.

**Motion is lazy-loaded.** `MotionProvider` wraps the app in `<LazyMotion strict>` with `domMax` loaded asynchronously. Client components must use `import * as m from "motion/react-m"` and `<m.div>`; using `motion.div` throws under `strict`. Hooks (`useScroll`, `useMotionValue`, …) still come from `motion/react`. Hero entrance fades are CSS (`FadeIn` → `animate-fade-in`), not Motion, so the LCP text isn't hidden until hydration.

## Performance-sensitive pieces

These were profiled; keep their constraints when editing:

- `src/components/cursor/Cursor.tsx` — no React state while the pointer moves. Position lives in local variables; the dot's `transform` is written directly in the event handler, the ring eases in a rAF loop that stops when settled. Enabled only for `(pointer: fine)`; adds `html.custom-cursor` to hide the native cursor.
- `src/components/sections/PixelBanner.tsx` — hero canvas. The picture (ordered-dithered dots) is computed only on resize; the rAF loop runs only while pointer ripples are spreading and stops at rest. Ripples are off for reduced motion.
- Skills is a system map (`Skills.tsx` + `Wire.tsx`): five fixed layers from `skills.json`. Pulses and box glows are CSS on one 5s loop, offset by `--at`; pulses are small elements animated with translate/rotate/opacity along the curve (not `stroke-dashoffset`, which repaints every frame), so the `map-pulse` keyframes must match the curve in `Wire.tsx`. `TechIcon` has a few non-Simple-Icons extras (`FaAws`, `LuDatabase`, …).
- `src/components/ui/ScrollMotion.tsx`: progress line and banner parallax are CSS scroll-driven animations (`animation-timeline: scroll()`), no JS. The Motion version of the progress line caused about 90% of the layer rebuilding during scroll.
- Scroll reveals (`Reveal.tsx`) are CSS transitions; `InView` only sets `data-shown`. Do not add `blur()`, and keep the number of `.reveal` items small (tens, not hundreds): each one is a layer while it animates. `InView repeat` sets `data-live` and is used to stop looping animations off screen.
- `Cursor` moves with `element.animate()`. Writing `style.transform` every frame made Chrome rebuild the layer list on each mouse move.
- `SmoothScroll` runs Lenis frames only while scrolling (`FramesOnDemand`), so the page is idle at rest.
- `src/lib/github.ts` reads the public contribution calendar from GitHub's HTML fragment, cached for a day (`next.revalidate`), so `/` is ISR rather than fully static. Any failure returns null and hides the section; it must never break a build.
- Do not put `content-visibility: auto` on sections: estimated heights make the `/#contact` jump land short, and the page is small enough not to need it.
- `SmoothScroll` resets Lenis on every route change; without it pages open part-way scrolled.

## Project skills

`.claude/skills/` contains `frontend-design` (design direction) and `vercel-react-best-practices` (performance rules referenced in code comments). The visual direction is a narrow, personal single-column page: dashed guides, warm neutrals, Geist, and the orange `#FA5D19` accent kept to small touches.
