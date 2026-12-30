import type { CSSProperties } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Project } from "@/lib/schemas";
import { RevealGroup, RevealItem, Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { HandNote } from "@/components/ui/HandNote";
import { getTagIcons } from "@/components/ui/tag-icons";
import { MoreOnGithub, ProjectCard } from "@/components/projects/ProjectCard";

// Cards swing up into place, left and right columns leaning opposite ways.
const cardStart = (i: number) => ({ "--y": "56px", "--zoom": 0.94, "--turn": i % 2 ? "2deg" : "-2deg" }) as CSSProperties;

export function FeaturedProjects({ projects, githubUrl }: { projects: Project[]; githubUrl?: string }) {
  const tagIcons = getTagIcons(projects);

  return (
    <Section id="projects" label="Projects" note={<HandNote arrow="down">stuff I&apos;ve built</HandNote>}>
      <RevealGroup className="grid gap-4 sm:grid-cols-2">
        {projects.map((p, i) => (
          <RevealItem key={p.slug} style={cardStart(i)}>
            <ProjectCard project={p} tagIcons={tagIcons} />
          </RevealItem>
        ))}
        {githubUrl && projects.length % 2 === 1 && (
          <RevealItem style={cardStart(1)}>
            <MoreOnGithub url={githubUrl} />
          </RevealItem>
        )}
      </RevealGroup>
      <Reveal className="mt-6">
        <Link href="/projects" className="group inline-flex items-center gap-1 text-sm font-medium text-fg">
          See all projects
          <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </Reveal>
    </Section>
  );
}
