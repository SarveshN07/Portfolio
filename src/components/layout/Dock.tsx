"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { type MotionValue, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { FolderGit2, House, MessageCircle, PenLine } from "lucide-react";
import type { Social } from "@/lib/schemas";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { tint } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

const SIZE = 40;
const SIZE_HOVER = 58;
const REACH = 110; // px either side of the pointer that still magnifies

const links = [
  { href: "/", label: "Home", Icon: House, color: "#FA5D19" },
  { href: "/projects", label: "Projects", Icon: FolderGit2, color: "#2E90FA" },
  { href: "/blog", label: "Blog", Icon: PenLine, color: "#EC4899" },
  { href: "/#contact", label: "Contact", Icon: MessageCircle, color: "#12B76A" },
];

const target =
  "grid size-full place-items-center rounded-xl text-fg/65 transition-colors hover:bg-fg/[0.07] hover:text-fg [&>svg]:size-[45%]";

/** One slot. Its size springs with the pointer's distance; motion values, so no re-renders. */
function DockItem({
  pointerX,
  label,
  active,
  children,
}: {
  pointerX: MotionValue<number>;
  label: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const goal = useTransform(pointerX, (x) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || !Number.isFinite(x)) return SIZE;
    const distance = Math.abs(x - (box.left + box.width / 2));
    return SIZE + (SIZE_HOVER - SIZE) * Math.max(0, 1 - distance / REACH);
  });
  const size = useSpring(goal, { stiffness: 320, damping: 24, mass: 0.25 });

  return (
    <m.li ref={ref} style={{ width: size, height: size }} className="group relative shrink-0">
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 rounded-md bg-fg px-2 py-1 text-xs whitespace-nowrap text-bg opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 group-has-focus-visible:translate-y-0 group-has-focus-visible:opacity-100"
      >
        {label}
      </span>
      {active && (
        <m.span
          layoutId="dock-active"
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-1 mx-auto size-1 rounded-full bg-accent"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
    </m.li>
  );
}

export function Dock({ socials, showBlog }: { socials: Social[]; showBlog: boolean }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const pointerX = useMotionValue(Infinity);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href);

  return (
    <>
      {/* Page fades out behind the dock. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-24 bg-linear-to-t from-bg to-transparent"
      />
      <nav aria-label="Main" className="dock-in pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center">
        <ul
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" && !reduced) pointerX.set(e.clientX);
          }}
          onPointerLeave={() => pointerX.set(Infinity)}
          className="pointer-events-auto flex h-[54px] items-end gap-1 rounded-2xl border border-line bg-card px-1.5 pb-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
        >
          {links
            .filter((l) => showBlog || l.href !== "/blog")
            .map(({ href, label, Icon, color }) => (
              <DockItem key={href} pointerX={pointerX} label={label} active={isActive(href)}>
                <Link href={href} aria-label={label} aria-current={isActive(href) ? "page" : undefined} className={target}>
                  <Icon className="tint" style={tint(color)} aria-hidden="true" />
                </Link>
              </DockItem>
            ))}
          <li aria-hidden="true" className="mx-1 h-6 w-px self-center bg-line" />
          {socials.map((s) => (
            <DockItem key={s.label} pointerX={pointerX} label={s.label}>
              <a
                href={s.url}
                target={s.url.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                aria-label={s.label}
                className={target}
              >
                <SocialIcon icon={s.icon} />
              </a>
            </DockItem>
          ))}
          <li aria-hidden="true" className="mx-1 h-6 w-px self-center bg-line" />
          <DockItem pointerX={pointerX} label="Theme">
            <ThemeToggle className={target} />
          </DockItem>
        </ul>
      </nav>
    </>
  );
}
