"use client";

import { useEffect, useRef, useState } from "react";
import { LightningRenderer } from "./lightning";

const RING = 32;
const INTERACTIVE = "a, button, [role='button'], input, textarea, select, label, [data-cursor='hover']";

/**
 * Theme-aware cursor: an accent dot that tracks the pointer exactly, and a thin ring in the
 * text colour that eases after it. Grows over links, tightens on press, and calls a lightning
 * strike on click.
 *
 * Performance (vercel-react-best-practices: rerender-use-ref-transient-values): position lives
 * in plain variables, one rAF loop writes `transform` directly and only runs while the ring is
 * still catching up. No React re-renders while the mouse moves.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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

    const renderer = new LightningRenderer(canvasRef.current!);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let x = -100;
    let y = -100;
    let rx = x;
    let ry = y;
    let raf = 0;
    let hovering = false;

    const frame = () => {
      raf = 0;
      rx += (x - rx) * 0.28;
      ry += (y - ry) * 0.28;
      ring.style.transform = `translate3d(${rx - RING / 2}px, ${ry - RING / 2}px, 0)`;
      if (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      // The dot is written straight from the event: zero latency.
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      root.dataset.cursor = "on";
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onDown = (e: PointerEvent) => {
      ring.dataset.pressed = "";
      if (e.button === 0) renderer.strike({ x: e.clientX, y: e.clientY }, reducedMotion.matches);
    };
    const onUp = () => delete ring.dataset.pressed;
    const onOver = (e: PointerEvent) => {
      const next = !!(e.target as Element | null)?.closest?.(INTERACTIVE);
      if (next === hovering) return;
      hovering = next;
      ring.toggleAttribute("data-hover", next);
    };
    const onLeave = () => (root.dataset.cursor = "off");
    const onResize = () => renderer.resize();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("custom-cursor");
      delete root.dataset.cursor;
      renderer.destroy();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[9998] h-screen w-screen" aria-hidden="true" />
      {/* Ring: outer div moves (rAF), inner div scales/tints (CSS transitions). */}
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
