import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { Post } from "@/lib/schemas";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Section, SectionTitle } from "@/components/ui/Section";

const PLATFORMS: [RegExp, string][] = [
  [/(^|\.)medium\.com$/, "Medium"],
  [/(^|\.)(blogger\.com|blogspot\.com)$/, "Blogger"],
  [/(^|\.)dev\.to$/, "DEV"],
  [/(^|\.)hashnode\.(dev|com)$/, "Hashnode"],
  [/(^|\.)substack\.com$/, "Substack"],
  [/(^|\.)linkedin\.com$/, "LinkedIn"],
];

/** "Medium", "Blogger", ... or the bare domain for anything else. */
function platformOf(url: string) {
  const host = new URL(url).hostname.replace(/^www\./, "");
  return PLATFORMS.find(([re]) => re.test(host))?.[1] ?? host;
}

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <RevealGroup className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
      {posts.map((post) => (
        <RevealItem key={post.url}>
          <a
            href={post.url}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col gap-1 px-5 py-5 transition-colors hover:bg-bg sm:flex-row sm:items-baseline sm:gap-6 sm:px-6"
          >
            <span className="shrink-0 font-mono text-xs text-fg/40 sm:w-24">{post.date || " "}</span>
            <div className="flex-1">
              <h3 className="font-medium text-fg transition-colors group-hover:text-accent">{post.title}</h3>
              {post.summary && <p className="mt-1 text-sm text-muted">{post.summary}</p>}
            </div>
            <span className="flex shrink-0 items-center gap-1 font-mono text-xs text-fg/40 transition-colors group-hover:text-accent">
              {platformOf(post.url)}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </span>
          </a>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}

export function BlogPreview({ posts, index, total }: { posts: Post[]; index: number; total: number }) {
  if (!posts.length) return null;
  return (
    <Section id="blog" label="Writing" index={index} total={total}>
      <SectionTitle title="Notes from" accent="the workshop" />
      <PostList posts={posts.slice(0, 3)} />
      {posts.length > 3 && (
        <Reveal className="mt-8">
          <Link href="/blog" className="group inline-flex items-center gap-1 font-medium text-accent">
            All posts
            <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </Reveal>
      )}
    </Section>
  );
}
