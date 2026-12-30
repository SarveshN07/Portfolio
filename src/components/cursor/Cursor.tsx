"use client";

import { useEffect, useRef, useState } from "react";

const RING = 32;
const INTERACTIVE = "a, button, [role='button'], input, textarea, select, label, [data-cursor='hover']";

/**
 * Moves `el` to a point over `duration` ms, picking up smoothly from wherever it is now.
 * The position is worked out from the easing rather than read back, which would force a style pass.
 */
function follower(el: HTMLElement, duration: number) {
  let from = { x: 0, y: 0 };
  let to = from;
  let start = 0;
  let current: Animation | undefined;

  return (x: number, y: number) => {
    const time = performance.now();
    const left = (1 - Math.min(1, (time - start) / duration)) ** 3;
    from = start ? { x: to.x + (from.x - to.x) * left, y: to.y + (from.y - to.y) * left } : { x, y };
    to = { x, y };
    start = time;
    const next = el.animate(
      [from, to].map((p) => ({ transform: `translate3d(${p.x}px, ${p.y}px, 0)` })),
      { duration, easing: "cubic-bezier(0.3333, 1, 0.6667, 1)", fill: "forwards" }, // exactly 1 - (1 - t)^3
    );
    current?.cancel();
    current = next;
  };
}

/**
 * Theme-aware cursor: an accent dot that tracks the pointer exactly, and a thin ring in the
 * text colour that eases after it. Grows over links and tightens on press.
 *
 * Performance: each move hands the browser a short animation to the new spot (see `follower`).
 * Writing `style.transform` instead made Chrome rebuild the page's layer list on every mouse
 * frame. The ring also keeps gliding while the main thread is busy. No React re-renders.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  // Only replace the cursor on devices with a precise pointer (no touch screens).
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const root = document.documentElement;
    root.classList.add("custom-cursor");

    const moveDot = follower(dot, 16); // one frame: tracks the pointer
    const moveRing = follower(ring, 220);
    let hovering = false;

    const onMove = (e: PointerEvent) => {
      moveDot(e.clientX, e.clientY);
      moveRing(e.clientX - RING / 2, e.clientY - RING / 2);
      if (root.dataset.cursor !== "on") root.dataset.cursor = "on";
    };
    const onDown = () => {
      ring.dataset.pressed = "";
    };
    const onUp = () => delete ring.dataset.pressed;
    const onOver = (e: PointerEvent) => {
      const next = !!(e.target as Element | null)?.closest?.(INTERACTIVE);
      if (next === hovering) return;
      hovering = next;
      ring.toggleAttribute("data-hover", next);
    };
    const onLeave = () => (root.dataset.cursor = "off");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.classList.remove("custom-cursor");
      delete root.dataset.cursor;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Ring: outer div moves, inner div scales/tints (CSS transitions). */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="cursor-part group pointer-events-none fixed left-0 top-0 z-[9999] will-change-transform"
        style={{ width: RING, height: RING, transform: "translate3d(-100px,-100px,0)" }}
      >
        <div className="size-full rounded-full border border-fg/35 transition-[scale,background-color,border-color] duration-200 ease-out group-data-[hover]:scale-150 group-data-[hover]:border-accent/60 group-data-[hover]:bg-accent/10 group-data-[pressed]:scale-75" />
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="cursor-part pointer-events-none fixed left-0 top-0 z-[9999] will-change-transform"
        style={{ transform: "translate3d(-100px,-100px,0)" }}
      >
        <div className="size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
      </div>
    </>
  );
}
