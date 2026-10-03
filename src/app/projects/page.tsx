import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getProjects } from "@/lib/content";
import { Section, SectionTitle } from "@/components/ui/Section";
import { ProjectsGrid } from "@/components/projects/ProjectsGrid";

export const metadata: Metadata = {
  title: "Projects",
  description: "Everything I've built: side projects, experiments and work.",
};

export default function ProjectsPage() {
  const projects = getProjects();
  return (
    <div className="pt-16">
      <Section label={`Projects (${projects.length})`}>
        <Link href="/" className="group mb-8 inline-flex items-center gap-1 text-sm text-fg/55 transition-colors hover:text-fg">
          <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /> Home
        </Link>
        <SectionTitle title="Everything" accent="I've built" description="Side projects, experiments and work. Filter by technology." />
        <ProjectsGrid projects={projects} />
      </Section>
    </div>
  );
}
