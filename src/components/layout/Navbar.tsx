"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];

export function Navbar({ showBlog = true }: { showBlog?: boolean }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href);

  return (
    <m.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4"
    >
      <nav className="pointer-events-auto flex items-center rounded-xl border border-line bg-card/85 p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)] backdrop-blur-md">
        {links.filter((l) => showBlog || l.href !== "/blog").map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "relative isolate rounded-lg px-3 py-1 text-[13px] transition-colors sm:px-3.5",
              isActive(l.href) ? "text-fg" : "text-fg/55 hover:text-fg",
            )}
          >
            {isActive(l.href) && (
              <m.span
                layoutId="nav-active"
                className="absolute inset-0 -z-10 rounded-lg bg-fg/[0.06]"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            {l.label}
          </Link>
        ))}
        <span className="mx-1 h-4 w-px bg-line" aria-hidden="true" />
        <ThemeToggle />
      </nav>
    </m.header>
  );
}
