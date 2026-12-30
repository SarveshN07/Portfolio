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
    if (target instanceof HTMLElement) lenis.scrollTo(target, { immediate: true, force: true, offset: -16 });
    else lenis.scrollTo(0, { immediate: true, force: true });
  }, [lenis, pathname]);

  return null;
}

/**
 * Runs Lenis's frame loop only while something is scrolling. Its own `autoRaf` wakes the page on
 * every frame forever, even when nothing moves.
 */
function FramesOnDemand() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    let raf = 0;
    let still = 0;
    const frame = (time: number) => {
      lenis.raf(time);
      still = lenis.isScrolling === "smooth" ? 0 : still + 1;
      raf = still < 10 ? requestAnimationFrame(frame) : 0;
    };
    // Capture phase, so this runs before Lenis reacts to the same wheel or anchor click.
    const wake = () => {
      still = 0;
      if (raf) return;
      lenis.raf(performance.now()); // sync its clock, or the first step would jump by the whole pause
      raf = requestAnimationFrame(frame);
    };
    const options = { capture: true, passive: true };
    window.addEventListener("wheel", wake, options);
    window.addEventListener("click", wake, options);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", wake, options);
      window.removeEventListener("click", wake, options);
    };
  }, [lenis]);

  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root autoRaf={false} options={{ lerp: 0.14, anchors: true }}>
      <FramesOnDemand />
      <RouteScrollReset />
      {children}
    </ReactLenis>
  );
}
