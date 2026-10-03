import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Project } from "@/lib/schemas";
import { RevealGroup, RevealItem, Reveal } from "@/components/ui/Reveal";
import { Section, SectionTitle } from "@/components/ui/Section";
import { ProjectCard } from "@/components/projects/ProjectCard";

export function FeaturedProjects({ projects, index, total }: { projects: Project[]; index: number; total: number }) {
  return (
    <Section id="projects" label="Projects" index={index} total={total}>
      <SectionTitle title="Things I've built" accent="recently" description="A few projects I'm proud of, from AI agents to network security." />
      <RevealGroup className="grid gap-5 md:grid-cols-2">
        {projects.map((p) => (
          <RevealItem key={p.slug}>
            <ProjectCard project={p} />
          </RevealItem>
        ))}
      </RevealGroup>
      <Reveal className="mt-8">
        <Link href="/projects" className="group inline-flex items-center gap-1 font-medium text-accent">
          See all projects
          <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </Reveal>
    </Section>
  );
}
