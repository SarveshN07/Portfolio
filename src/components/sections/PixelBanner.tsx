"use client";

import { useEffect, useRef } from "react";

const CELL = 6; // grid pitch, css px
const DOT = 4; // resting dot size
const RIPPLE_MS = 1400;
const MAX_RIPPLES = 6;
const BAND = 22; // half-width of a ripple ring, css px

// 4x4 ordered-dither thresholds, 0..1
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

// Back to front: base height, swell, phase (fractions of the banner height) and dot density.
const RIDGES = [
  { base: 0.42, amp: 0.13, freq: 5.2, phase: 0.6, density: 0.3, alpha: 0.3 },
  { base: 0.29, amp: 0.11, freq: 7.4, phase: 2.4, density: 0.55, alpha: 0.42 },
  { base: 0.14, amp: 0.1, freq: 6.1, phase: 4.3, density: 0.9, alpha: 0.6 },
];

type Dot = { x: number; y: number; alpha: number; sun: boolean };
type Ripple = { x: number; y: number; start: number };

/** The resting picture: a low sun behind layered hills, as ordered-dithered dots. */
function buildDots(width: number, height: number): Dot[] {
  const dots: Dot[] = [];
  const cols = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const sunX = width * 0.7;
  const sunY = height * 0.47;
  const sunR = height * 0.27;

  for (let c = 0; c < cols; c++) {
    const x = c * CELL;
    const u = x / width;
    const tops = RIDGES.map(
      (r) =>
        height *
        (1 - r.base - r.amp * (0.65 * Math.sin(u * r.freq + r.phase) + 0.35 * Math.sin(u * r.freq * 2.7 + r.phase * 1.9))),
    );
    for (let r = 0; r < rows; r++) {
      const y = r * CELL;
      const threshold = BAYER[(r % 4) * 4 + (c % 4)];
      let ridge = -1;
      for (let i = RIDGES.length - 1; i >= 0; i--) {
        if (y >= tops[i]) {
          ridge = i;
          break;
        }
      }
      if (ridge >= 0) {
        const crest = y - tops[ridge] < CELL;
        if (crest || RIDGES[ridge].density > threshold) {
          dots.push({ x, y, alpha: RIDGES[ridge].alpha + (crest ? 0.2 : 0), sun: false });
        }
      } else if (Math.hypot(x - sunX, y - sunY) < sunR) {
        dots.push({ x, y, alpha: 1, sun: true });
      } else if (0.05 + 0.3 * (y / height) > threshold) {
        dots.push({ x, y, alpha: 0.16, sun: false });
      }
    }
  }
  return dots;
}

/**
 * Hero banner. Drawn once and left alone; it only animates while ripples from the
 * pointer are still spreading, so it costs nothing at rest.
 */
export function PixelBanner({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // The resting picture, kept so ripple frames only repaint the dots they touch.
    const resting = document.createElement("canvas");
    const restingCtx = resting.getContext("2d")!;
    let stale = true;
    let dots: Dot[] = [];
    let ripples: Ripple[] = [];
    let width = 0;
    let height = 0;
    let ink = "";
    let accent = "";
    let raf = 0;
    let lastX = -999;
    let lastY = -999;

    const paint = (target: CanvasRenderingContext2D, d: Dot, lift: number) => {
      const size = DOT + lift * 2;
      const shift = (CELL - size) / 2;
      target.fillStyle = d.sun || lift > 0.35 ? accent : ink;
      target.globalAlpha = Math.min(1, d.alpha + lift * 0.6);
      target.fillRect(d.x + shift, d.y + shift, size, size);
    };
    const draw = (now: number) => {
      raf = 0;
      if (stale) {
        stale = false;
        restingCtx.clearRect(0, 0, width, height);
        for (const d of dots) paint(restingCtx, d, 0);
      }
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, width, height);
      if (resting.width && resting.height) ctx.drawImage(resting, 0, 0, width, height);

      ripples = ripples.filter((r) => now - r.start < RIPPLE_MS);
      if (!ripples.length) return;
      const rings = ripples.map((r) => {
        const t = (now - r.start) / RIPPLE_MS;
        const radius = t * 150;
        return { x: r.x, y: r.y, radius, fade: 1 - t, inner: Math.max(0, radius - BAND) ** 2, outer: (radius + BAND) ** 2 };
      });
      for (const d of dots) {
        let lift = 0;
        for (const r of rings) {
          const dx = d.x - r.x;
          const dy = d.y - r.y;
          const squared = dx * dx + dy * dy;
          if (squared >= r.outer || squared < r.inner) continue; // skips the square root for most dots
          lift = Math.max(lift, (1 - Math.abs(Math.sqrt(squared) - r.radius) / BAND) * r.fade);
        }
        if (lift > 0.02) {
          ctx.clearRect(d.x, d.y, CELL, CELL);
          paint(ctx, d, lift);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    const redraw = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      ink = css.getPropertyValue("--fg").trim();
      accent = css.getPropertyValue("--accent").trim();
      stale = true;
      redraw();
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      resting.width = canvas.width;
      resting.height = canvas.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      restingCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = buildDots(width, height);
      stale = true;
      redraw();
    };
    const onMove = (e: PointerEvent) => {
      if (reduced.matches) return;
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      if (Math.hypot(x - lastX, y - lastY) < 48) return;
      lastX = x;
      lastY = y;
      ripples = [...ripples.slice(1 - MAX_RIPPLES), { x, y, start: performance.now() }];
      redraw();
    };

    readColors();
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const themeObserver = new MutationObserver(readColors);
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    canvas.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      sizeObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
