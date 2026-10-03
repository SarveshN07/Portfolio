# Portfolio

Next.js 16 · Tailwind v4 · Motion · Lenis. Dark by default (with a light theme), framed firecrawl-style layout, an animated ASCII storm hero, and a custom cursor that calls down lightning on click.

```bash
npm run dev     # http://localhost:3000
npm run build   # static build; fails with a readable error if any content is invalid
```

## Editing content

Everything lives in `content/`, so there's no need to touch components.

| File | What it controls |
|---|---|
| `profile.json` | Name, role, tagline, bio, stats, socials, email, resume, `siteUrl` |
| `skills.json` | Skill groups. `icon` is any [react-icons Simple Icons](https://react-icons.github.io/react-icons/icons/si/) name, e.g. `SiRust` |
| `projects.json` | Projects, shown in file order. `featured: true` shows them on the home page; `year` is optional. Leave `image` empty for a generated cover, or put a file in `public/projects/` and set `"image": "/projects/name.webp"` |
| `experience.json` | Timeline entries |
| `blog.json` | Links to posts you published elsewhere (Medium, Blogger, dev.to, …). Each entry: `title`, `url`, optional `date` and `summary`. Clicking a title opens the post on that site. The Blog page and nav link appear once there's at least one post |

Empty strings (`""`) hide optional links (live, github, resume, avatar). The shape of every file is defined in `src/lib/schemas.ts`.

Example `blog.json`:

```json
[
  {
    "title": "How I built a RAG study assistant",
    "url": "https://medium.com/@you/how-i-built-a-rag-study-assistant-123abc",
    "date": "Mar 2026",
    "summary": "Optional one-line summary."
  }
]
```

Social `icon` values: `github`, `linkedin`, `x`, `email`, `instagram`, `youtube`, `dribbble`, `website`.

## Where things are

- Cursor: `src/components/cursor/` (`Cursor.tsx` is the dot + ring, `lightning.ts` is the click lightning)
- Sections: `src/components/sections/`
- Theme colours: CSS variables at the top of `src/app/globals.css`
