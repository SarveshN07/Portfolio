"use client";

import Link from "next/link";
import { useRef } from "react";
import { useMotionTemplate, useMotionValue } from "motion/react";
import * as m from "motion/react-m";
import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import type { Project } from "@/lib/schemas";
import { ProjectCover } from "./ProjectCover";

export function ProjectCard({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(-999);
  const my = useMotionValue(-999);
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mx}px ${my}px, rgba(250,93,25,0.05), transparent 70%)`;
  const border = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, rgba(250,93,25,0.55), transparent 70%)`;

  return (
    <m.article
      ref={ref}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      onPointerLeave={() => {
        mx.set(-999);
        my.set(-999);
      }}
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group relative rounded-xl bg-line p-px"
    >
      {/* Mouse-following border glow + inner spotlight */}
      <m.div className="pointer-events-none absolute inset-0 rounded-2xl" style={{ background: border }} />
      <div className="relative h-full overflow-hidden rounded-[11px] bg-card">
        <m.div className="pointer-events-none absolute inset-0 z-10" style={{ background: spotlight }} />
        <div className="overflow-hidden border-b border-line">
          <ProjectCover
            project={project}
            sizes="(min-width: 768px) 480px, 100vw"
            className="aspect-[16/9] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-medium text-fg">
              {/* Stretched link: the whole card opens the project page */}
              <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 after:z-20">
                {project.title}
              </Link>
            </h3>
            {project.year && <span className="font-mono text-xs text-fg/40">{project.year}</span>}
          </div>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{project.description}</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <ul className="flex flex-wrap gap-1.5">
              {project.tags.map((t) => (
                <li key={t} className="rounded-md bg-fg/[0.05] px-2 py-0.5 font-mono text-[11px] text-fg/60">
                  {t}
                </li>
              ))}
            </ul>
            <div className="relative z-30 flex shrink-0 gap-1">
              {project.github && (
                <a href={project.github} target="_blank" rel="noreferrer" aria-label={`${project.title} source code`} className="grid size-8 place-items-center rounded-lg text-fg/50 transition hover:bg-fg/[0.06] hover:text-accent">
                  <FaGithub className="size-4" />
                </a>
              )}
              {project.live && (
                <a href={project.live} target="_blank" rel="noreferrer" aria-label={`${project.title} live site`} className="grid size-8 place-items-center rounded-lg text-fg/50 transition hover:bg-fg/[0.06] hover:text-accent">
                  <ArrowUpRight className="size-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </m.article>
  );
}
