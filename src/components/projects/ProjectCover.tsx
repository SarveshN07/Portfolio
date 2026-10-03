import Image from "next/image";
import type { Project } from "@/lib/schemas";
import { cn } from "@/lib/utils";

/** Project image, or a generated dotted cover when `image` is empty. */
export function ProjectCover({ project, className, sizes }: { project: Project; className?: string; sizes: string }) {
  if (project.image) {
    return (
      <div className={cn("relative overflow-hidden bg-bg", className)}>
        <Image src={project.image} alt={project.title} fill sizes={sizes} className="object-cover" />
      </div>
    );
  }
  return (
    <div className={cn("relative grid place-items-center overflow-hidden bg-bg", className)} aria-hidden="true">
      <div className="bg-dots absolute inset-0 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)]" />
      <span className="relative flex items-center gap-3 rounded-lg border border-line bg-card px-4 py-2 text-xl font-medium tracking-tight text-fg shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <span className="size-2 rounded-[2px] bg-accent" />
        {project.title}
      </span>
    </div>
  );
}
