import Link from "next/link";
import { ArrowRight, Globe } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import type { Project } from "@/lib/schemas";
import type { TagIcons } from "@/components/ui/tag-icons";
import { tint } from "@/lib/utils";
import { ProjectCover } from "./ProjectCover";

const MAX_TAGS = 6;
const action =
  "inline-flex items-center gap-1.5 rounded-lg border border-dashed border-fg/25 px-2.5 py-1 text-[13px] font-medium text-fg transition-colors";
const row = "border-t border-dashed border-line pt-3";

export function ProjectCard({ project, tagIcons }: { project: Project; tagIcons: TagIcons }) {
  const extraTags = project.tags.length - MAX_TAGS;

  return (
    <article
      className="group relative flex h-full flex-col rounded-xl border border-dashed border-fg/20 bg-card p-1 transition-[translate,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-fg/40"
    >
      {/* The screenshot stands in a dotted tray and rises a little on hover. */}
      <div className="bg-dots relative aspect-video overflow-hidden rounded-lg border border-line bg-fg/[0.03]">
        <div className="absolute inset-x-4 top-7 aspect-video overflow-hidden rounded-t-lg shadow-[0_0_0_1px_var(--line),0_8px_24px_rgba(0,0,0,0.18)] transition-transform duration-500 ease-out group-hover:-translate-y-2">
          <ProjectCover project={project} sizes="(min-width: 640px) 300px, 90vw" className="size-full" />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-3 pt-3.5 pb-3">
        <div>
          <h3 className="text-lg font-semibold tracking-[-0.01em] text-fg">
            {/* Stretched link: the whole card opens the project page */}
            <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 after:z-20 after:rounded-xl">
              {project.title}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-4 text-sm leading-relaxed text-muted">
            {project.longDescription[0] ?? project.description}
          </p>
        </div>

        <ul className={`mt-auto flex flex-wrap gap-1.5 ${row}`}>
          {project.tags.slice(0, MAX_TAGS).map((tag) => (
            <li key={tag} className="inline-flex items-center gap-1.5 rounded-md bg-fg/[0.06] px-2 py-0.5 text-xs font-medium text-fg/75">
              {tagIcons[tag]}
              {tag}
            </li>
          ))}
          {extraTags > 0 && <li className="px-1 py-0.5 text-xs text-muted">+{extraTags} more</li>}
        </ul>

        <div className={`flex flex-wrap gap-1.5 ${row}`}>
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.title} website`}
              className={`${action} relative z-30 hover:bg-fg/[0.06]`}
            >
              <Globe className="tint size-3.5" style={tint("#0EA5E9")} aria-hidden="true" /> Website
            </a>
          )}
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.title} on GitHub`}
              className={`${action} relative z-30 hover:bg-fg/[0.06]`}
            >
              <FaGithub className="tint size-3.5" style={tint("#8957E5")} aria-hidden="true" /> GitHub
            </a>
          )}
          {/* No links of its own: say where the card goes. The stretched link above handles the click. */}
          {!project.live && !project.github && (
            <span aria-hidden="true" className={`${action} group-hover:bg-fg/[0.06]`}>
              Details <ArrowRight className="size-3.5 text-accent" />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

/** Fills the empty slot after an odd number of cards. */
export function MoreOnGithub({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex h-full min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-fg/20 text-sm font-medium text-muted transition-colors hover:border-fg/40 hover:text-fg"
    >
      <FaGithub className="tint size-6" style={tint("#8957E5")} aria-hidden="true" />
      More on GitHub
    </a>
  );
}
