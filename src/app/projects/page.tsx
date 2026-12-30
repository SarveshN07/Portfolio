import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getProjects } from "@/lib/content";
import { Section } from "@/components/ui/Section";
import { getTagIcons } from "@/components/ui/tag-icons";
import { ProjectsGrid } from "@/components/projects/ProjectsGrid";

export const metadata: Metadata = {
  title: "Projects",
  description: "Everything I've built: side projects, experiments and work.",
};

export default function ProjectsPage() {
  const projects = getProjects();
  return (
      <Section as="h1" label={`Projects (${projects.length})`}>
        <Link href="/" className="group mb-5 inline-flex items-center gap-1 text-sm text-fg/55 transition-colors hover:text-fg">
          <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /> Home
        </Link>
        <p className="mb-6 text-muted">Side projects, experiments and work. Filter by technology.</p>
        <ProjectsGrid projects={projects} tagIcons={getTagIcons(projects)} />
      </Section>
  );
}
