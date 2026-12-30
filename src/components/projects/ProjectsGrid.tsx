"use client";

import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { Project } from "@/lib/schemas";
import type { TagIcons } from "@/components/ui/tag-icons";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./ProjectCard";

export function ProjectsGrid({ projects, tagIcons }: { projects: Project[]; tagIcons: TagIcons }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = useMemo(() => [...new Set(projects.flatMap((p) => p.tags))].sort(), [projects]);
  const shown = tag ? projects.filter((p) => p.tags.includes(tag)) : projects;

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by technology">
        {[null, ...tags].map((t) => (
          <button
            key={t ?? "all"}
            onClick={() => setTag(t)}
            aria-pressed={tag === t}
            className={cn(
              "relative isolate rounded-lg border px-3 py-1 text-sm transition-colors",
              tag === t ? "border-transparent text-white" : "border-line bg-card text-fg/60 hover:text-fg",
            )}
          >
            {tag === t && (
              <m.span layoutId="tag-active" className="absolute inset-0 -z-10 rounded-lg bg-accent" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
            )}
            {t ?? "All"}
          </button>
        ))}
      </div>

      <m.div layout className="grid gap-4 sm:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <m.div
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
            >
              <ProjectCard project={p} tagIcons={tagIcons} />
            </m.div>
          ))}
        </AnimatePresence>
      </m.div>
    </>
  );
}
