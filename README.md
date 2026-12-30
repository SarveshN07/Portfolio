# Portfolio

Next.js 16 · Tailwind v4 · Motion · Lenis. Dark by default (with a light theme), a narrow dashed column, a dithered pixel-art banner that ripples under the pointer, a magnifying dock, and a custom cursor.

```bash
npm run dev     # http://localhost:3000
npm run build   # static build; fails with a readable error if any content is invalid
```

## Editing content

Everything lives in `content/`, so there's no need to touch components.

| File | What it controls |
|---|---|
| `profile.json` | Name, role, tagline, location, `timeZone` (shows your local time), bio, stats, socials, email, resume, `siteUrl` |
| `skills.json` | The Skills system map: one group per `layer` (`client`, `logic`, `data`, `ai`, `ship`); `category` is the box's title. `icon` is any [react-icons Simple Icons](https://react-icons.github.io/react-icons/icons/si/) name, e.g. `SiRust`; `color` is the chip's hex colour |
| `projects.json` | Projects, shown in file order. `featured: true` shows them on the home page; `year` is optional. Leave `image` empty for a generated cover, or put a file in `public/projects/` and set `"image": "/projects/name.webp"` |
| `experience.json` | Experience and credentials. `type` is `work` (shown under Experience), `education`, `certification` or `publication` (shown under Education & credentials). Optional `logo` (square) and `wordmark` (wide) images replace the icon and company name. Entries with `points` or a `url` expand |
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

- Cursor: `src/components/cursor/Cursor.tsx`
- Dock (navigation): `src/components/layout/Dock.tsx`
- Hero banner: `src/components/sections/PixelBanner.tsx`
- Sections: `src/components/sections/`
- Theme colours: CSS variables at the top of `src/app/globals.css`
