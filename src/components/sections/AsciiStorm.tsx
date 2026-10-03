"use client";

import { useEffect, useRef } from "react";

const RAMP = " .·:-=+*#%@";
const LEVELS = RAMP.length;
const CELL_W = 9;
const CELL_H = 14;
const FPS = 20;

type Pt = { x: number; y: number };

/** Jagged bolt in cell coordinates, top edge to somewhere in the lower half. */
function makeBolt(cols: number, rows: number): Pt[] {
  const pts: Pt[] = [];
  let x = cols * (0.2 + Math.random() * 0.6);
  const endY = rows * (0.55 + Math.random() * 0.35);
  for (let y = 0; y <= endY; y += 1.5 + Math.random() * 2) {
    pts.push({ x, y });
    x += (Math.random() - 0.5) * 7;
  }
  return pts;
}

function distToBolt(px: number, py: number, bolt: Pt[]) {
  let best = Infinity;
  for (let i = 1; i < bolt.length; i++) {
    const a = bolt[i - 1];
    const b = bolt[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(px - (a.x + t * dx), (py - (a.y + t * dy)) * 1.6);
    if (d < best) best = d;
  }
  return best;
}

/**
 * Animated ASCII field: a slow shimmering storm cloud with an ASCII lightning bolt
 * every few seconds; brightens around the pointer.
 *
 * Kept cheap so it never starves the cursor of main-thread time:
 * - each row is built as a string and drawn with ~3 fillText calls (not one per glyph);
 *   measured ~2.6ms/frame vs ~10ms per-glyph fillText and ~15ms for a drawImage atlas
 * - the wave field is separable, so trig is O(cols + rows) per frame, not O(cells)
 * - vignette and each row's visible span are precomputed on resize; bolt distance only near the bolt
 * - 20fps, paused off-screen and in background tabs
 */
export function AsciiStorm({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: true })!;
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mono = getComputedStyle(root).getPropertyValue("--font-geist-mono").trim() || "monospace";

    let dpr = 1;
    let width = 0;
    let height = 0;
    let pageLeft = 0; // canvas offset in page coords, cached so pointer moves never read layout
    let pageTop = 0;
    let cols = 0;
    let rows = 0;
    let vignette = new Float32Array(0);
    let boltField = new Float32Array(0);
    let colS = new Float32Array(0), colS2 = new Float32Array(0), colC2 = new Float32Array(0);
    let rowC = new Float32Array(0), rowS2 = new Float32Array(0), rowC2 = new Float32Array(0);
    let rowStart = new Int32Array(0); // first/last column inside the vignette, per row
    let rowEnd = new Int32Array(0);
    let lo: string[] = [], hi: string[] = [], hot: string[] = []; // per-row glyph buffers
    let inkLo = "", inkHi = "";
    let strikeAt = performance.now() + 900;
    let struckAt = -Infinity;
    const pointer = { x: -1e4, y: -1e4 };

    // Two ink tiers (faint / strong) plus the accent; glyph density carries the rest.
    const setInk = () => {
      const dark = root.dataset.theme !== "light";
      inkLo = dark ? "rgba(237, 237, 237, 0.13)" : "rgba(38, 38, 38, 0.16)";
      inkHi = dark ? "rgba(237, 237, 237, 0.27)" : "rgba(38, 38, 38, 0.32)";
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      ({ width, height } = rect);
      pageLeft = rect.left + window.scrollX;
      pageTop = rect.top + window.scrollY;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `11px ${mono}`;
      ctx.textBaseline = "top";
      // Pad monospace glyphs out to the cell width so a whole row can be one string.
      ctx.letterSpacing = `${CELL_W - ctx.measureText("M").width}px`;
      cols = Math.ceil(width / CELL_W);
      rows = Math.ceil(height / CELL_H);
      boltField = new Float32Array(cols * rows);
      vignette = new Float32Array(cols * rows);
      rowStart = new Int32Array(rows).fill(cols);
      rowEnd = new Int32Array(rows).fill(-1);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          // Elliptical vignette so the field gathers behind the headline.
          const vx = (c / cols - 0.5) / 0.55;
          const vy = (r / rows - 0.45) / 0.6;
          const v = 1 - (vx * vx + vy * vy);
          if (v > 0) {
            vignette[r * cols + c] = v;
            rowStart[r] = Math.min(rowStart[r], c);
            rowEnd[r] = Math.max(rowEnd[r], c);
          }
        }
      lo = new Array(cols);
      hi = new Array(cols);
      hot = new Array(cols);
      colS = new Float32Array(cols); colS2 = new Float32Array(cols); colC2 = new Float32Array(cols);
      rowC = new Float32Array(rows); rowS2 = new Float32Array(rows); rowC2 = new Float32Array(rows);
      for (let r = 0; r < rows; r++) {
        rowS2[r] = Math.sin((r / rows) * 13);
        rowC2[r] = Math.cos((r / rows) * 13);
      }
      setInk();
    };

    const strike = (now: number) => {
      const bolt = makeBolt(cols, rows);
      boltField.fill(0);
      let minX = Infinity, maxX = -Infinity, maxY = 0;
      for (const p of bolt) {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
      }
      // Only cells near the bolt can be lit; skip the rest.
      for (let r = 0; r <= Math.min(rows - 1, Math.ceil(maxY) + 2); r++)
        for (let c = Math.max(0, Math.floor(minX) - 3); c <= Math.min(cols - 1, Math.ceil(maxX) + 3); c++)
          boltField[r * cols + c] = Math.max(0, 1 - distToBolt(c, r, bolt) / 2.2);
      struckAt = now;
      strikeAt = now + 3500 + Math.random() * 3000;
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = now / 1000;
      const age = (now - struckAt) / 1000;
      // Flicker, then fade over ~1.4s.
      const life = age < 0 ? 0 : age < 0.08 ? 1 : age < 0.16 ? 0.3 : age < 0.26 ? 1 : Math.max(0, 1 - (age - 0.26) / 1.2);

      // cloud = 0.5 + .25·sin(9x+.6t)·cos(7y−.4t) + .25·sin(13(x+y)−.9t), expanded to be separable.
      for (let c = 0; c < cols; c++) {
        const nx = c / cols;
        colS[c] = Math.sin(nx * 9 + t * 0.6);
        colS2[c] = Math.sin(nx * 13 - t * 0.9);
        colC2[c] = Math.cos(nx * 13 - t * 0.9);
      }
      for (let r = 0; r < rows; r++) rowC[r] = Math.cos((r / rows) * 7 - t * 0.4);

      const px = pointer.x;
      const py = pointer.y;
      for (let r = 0; r < rows; r++) {
        const start = rowStart[r];
        const end = rowEnd[r];
        if (end < start) continue;
        const y = r * CELL_H;
        let anyLo = false, anyHi = false, anyHot = false;
        for (let c = start; c <= end; c++) {
          const k = c - start;
          lo[k] = hi[k] = hot[k] = " ";
          const i = r * cols + c;
          const cloud = 0.5 + 0.25 * colS[c] * rowC[r] + 0.25 * (colS2[c] * rowC2[r] + colC2[c] * rowS2[r]);
          let near = 0;
          const dx = c * CELL_W - px;
          const dy = y - py;
          if (dx > -140 && dx < 140 && dy > -140 && dy < 140) near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 140);
          const bolt = boltField[i] * life;
          const v = Math.min(1, cloud * vignette[i] * 0.55 + near * 0.35 + bolt);
          const level = (v * (LEVELS - 1)) | 0;
          if (level === 0) continue;
          if (bolt > 0.35) {
            hot[k] = RAMP[level];
            anyHot = true;
          } else if (level < 5) {
            lo[k] = RAMP[level];
            anyLo = true;
          } else {
            hi[k] = RAMP[level];
            anyHi = true;
          }
        }
        // Buffers are reused across rows; trim to this row's span before joining.
        const len = end - start + 1;
        lo.length = hi.length = hot.length = len;
        const x = start * CELL_W;
        if (anyLo) {
          ctx.fillStyle = inkLo;
          ctx.fillText(lo.join(""), x, y);
        }
        if (anyHi) {
          ctx.fillStyle = inkHi;
          ctx.fillText(hi.join(""), x, y);
        }
        if (anyHot) {
          ctx.fillStyle = "rgba(250, 93, 25, 0.9)";
          ctx.fillText(hot.join(""), x, y);
        }
      }
    };

    resize();

    // Re-ink when the theme toggles.
    const themeObserver = new MutationObserver(() => {
      setInk();
      if (reduced) draw(performance.now());
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    if (reduced) {
      draw(performance.now());
      return () => themeObserver.disconnect();
    }

    let raf = 0;
    let last = 0;
    let visible = true;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || now - last < 1000 / FPS) return;
      last = now;
      if (now >= strikeAt) strike(now);
      draw(now);
    };
    raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      pointer.x = e.clientX + window.scrollX - pageLeft;
      pointer.y = e.clientY + window.scrollY - pageTop;
    };
    const onDown = (e: PointerEvent) => {
      if (!visible) return;
      onMove(e);
      strike(performance.now());
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
