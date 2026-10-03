import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { FaGithub } from "react-icons/fa6";
import { getProject, getProjects } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCover } from "@/components/projects/ProjectCover";

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project ? { title: project.title, description: project.description } : {};
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  return (
    <article className="pt-16">
      <Section label={project.year ? `Project / ${project.year}` : "Project"}>
      <div className="mx-auto max-w-3xl">
      <Reveal>
        <Link href="/projects" className="group mb-8 inline-flex items-center gap-1 text-sm text-fg/55 transition-colors hover:text-fg">
          <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /> All projects
        </Link>
        <h1 className="text-[clamp(2.2rem,7vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.03em] text-fg">{project.title}</h1>
        <p className="mt-4 text-lg text-muted">{project.description}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.live && (
            <a href={project.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-[10px] bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-glow">
              Live site <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          )}
          {project.github && (
            <a href={project.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-[10px] bg-fg/[0.06] px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-fg/[0.1]">
              <FaGithub className="size-4" aria-hidden="true" /> Source
            </a>
          )}
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mt-10 overflow-hidden rounded-xl border border-line">
        <ProjectCover project={project} sizes="(min-width: 768px) 768px, 100vw" className="aspect-[16/9]" />
      </Reveal>

      <Reveal delay={0.15} className="mt-10 space-y-4 text-lg leading-relaxed text-muted">
        {project.longDescription.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </Reveal>

      {project.highlights.length > 0 && (
        <Reveal className="mt-10">
          <h2 className="mb-4 text-xl font-medium text-fg">Highlights</h2>
          <ul className="space-y-2">
            {project.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-fg/80">
                <span className="mt-2 size-1.5 shrink-0 rounded-[2px] bg-accent" aria-hidden="true" /> {h}
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      <Reveal className="mt-10 flex flex-wrap gap-2">
        {project.tags.map((t) => (
          <span key={t} className="rounded-md bg-fg/[0.05] px-2.5 py-1 font-mono text-xs text-fg/60">
            {t}
          </span>
        ))}
      </Reveal>
      </div>
      </Section>
    </article>
  );
}
