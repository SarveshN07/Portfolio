"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";

/**
 * Lenis keeps its own scroll target, which fights Next's route scrolling: new pages
 * (and pages reached via Back) would land part-way down. Reset it on every route change.
 */
function RouteScrollReset() {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    if (!lenis) return;
    lenis.resize();
    const hash = window.location.hash;
    const target = hash ? document.querySelector(hash) : null;
    if (target instanceof HTMLElement) lenis.scrollTo(target, { immediate: true, force: true, offset: -80 });
    else lenis.scrollTo(0, { immediate: true, force: true });
  }, [lenis, pathname]);

  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.14, anchors: true }}>
      <RouteScrollReset />
      {children}
    </ReactLenis>
  );
}
