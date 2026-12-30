import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getPosts } from "@/lib/content";
import { Section } from "@/components/ui/Section";
import { PostList } from "@/components/sections/BlogPreview";

export const metadata: Metadata = {
  title: "Blog",
  description: "Articles I've written, hosted on the platforms where I publish.",
};

export default function BlogPage() {
  const posts = getPosts();
  return (
      <Section as="h1" label={`Writing (${posts.length})`}>
        <Link href="/" className="group mb-5 inline-flex items-center gap-1 text-sm text-fg/55 transition-colors hover:text-fg">
          <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /> Home
        </Link>
        <p className="mb-6 text-muted">Articles I&apos;ve written, hosted on the platforms where I publish.</p>
        {posts.length ? <PostList posts={posts} /> : <p className="text-muted">No posts yet. Check back soon.</p>}
      </Section>
  );
}
