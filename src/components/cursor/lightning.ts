type Point = { x: number; y: number };
type Bolt = { points: Point[]; width: number };

type Strike = {
  /** Bolts pre-rendered once at full opacity; frames just blit this with globalAlpha. */
  sprite: HTMLCanvasElement | null;
  spriteX: number;
  spriteY: number;
  target: Point;
  born: number;
  sparkOnly: boolean;
};

const DURATION = 420;

// Midpoint displacement: nudge each midpoint sideways, recurse with a smaller nudge.
function displace(a: Point, b: Point, offset: number, minLen: number, out: Point[]) {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < minLen) {
    out.push(b);
    return;
  }
  // Perpendicular unit vector to the segment.
  const nx = -(b.y - a.y) / len;
  const ny = (b.x - a.x) / len;
  const d = (Math.random() - 0.5) * offset;
  const mid = { x: (a.x + b.x) / 2 + nx * d, y: (a.y + b.y) / 2 + ny * d };
  displace(a, mid, offset / 2, minLen, out);
  displace(mid, b, offset / 2, minLen, out);
}

function makeBolt(from: Point, to: Point, width: number): Bolt {
  const points = [from];
  displace(from, to, Math.hypot(to.x - from.x, to.y - from.y) * 0.35, 6, points);
  return { points, width };
}

function makeStrike(target: Point, viewportWidth: number): Bolt[] {
  const origin = {
    x: Math.min(viewportWidth, Math.max(0, target.x + (Math.random() - 0.5) * 300)),
    y: -20,
  };
  const main = makeBolt(origin, target, 2.4);
  const bolts = [main];

  // A few forks branching off the main channel, fading thinner.
  const forks = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < forks; i++) {
    const start = main.points[Math.floor(main.points.length * (0.2 + Math.random() * 0.55))];
    const remaining = Math.hypot(target.x - start.x, target.y - start.y);
    const angle = Math.atan2(target.y - start.y, target.x - start.x) + (Math.random() - 0.5) * 1.4;
    const len = remaining * (0.25 + Math.random() * 0.35);
    const end = { x: start.x + Math.cos(angle) * len, y: start.y + Math.sin(angle) * len };
    bolts.push(makeBolt(start, end, 1));
  }
  return bolts;
}

// Flicker: bright, dip, bright again, then fade — like a real return stroke.
function intensity(t: number) {
  if (t < 0.12) return 1;
  if (t < 0.22) return 0.35;
  if (t < 0.32) return 1;
  return Math.max(0, 1 - (t - 0.32) / 0.68);
}

export class LightningRenderer {
  private ctx: CanvasRenderingContext2D;
  private strikes: Strike[] = [];
  private raf = 0;
  private dpr = 1;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = window.innerWidth * this.dpr;
    this.canvas.height = window.innerHeight * this.dpr;
  }

  strike(target: Point, sparkOnly = false) {
    const strike: Strike = { sprite: null, spriteX: 0, spriteY: 0, target, born: performance.now(), sparkOnly };
    if (!sparkOnly) this.renderSprite(strike, makeStrike(target, window.innerWidth));
    this.strikes.push(strike);
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  private renderSprite(strike: Strike, bolts: Bolt[]) {
    const pad = 12;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const b of bolts)
      for (const p of b.points) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
    const { dpr } = this;
    const sprite = document.createElement("canvas");
    sprite.width = Math.ceil((maxX - minX + pad * 2) * dpr);
    sprite.height = Math.ceil((maxY - minY + pad * 2) * dpr);
    const c = sprite.getContext("2d")!;
    c.setTransform(dpr, 0, 0, dpr, (pad - minX) * dpr, (pad - minY) * dpr);
    c.lineCap = "round";
    c.lineJoin = "round";
    // On dark the core burns white-hot; on light a deep orange reads better.
    const dark = document.documentElement.dataset.theme !== "light";
    const passes: [string, number][] = [
      ["rgba(250, 93, 25, 0.14)", 7],
      ["rgba(255, 138, 76, 0.55)", 3],
      [dark ? "rgba(255, 240, 228, 1)" : "rgba(234, 72, 8, 1)", 1],
    ];
    // Glow is faked with wide translucent strokes; canvas shadowBlur is far too slow.
    for (const [color, mult] of passes)
      for (const bolt of bolts) {
        c.beginPath();
        c.moveTo(bolt.points[0].x, bolt.points[0].y);
        for (let i = 1; i < bolt.points.length; i++) c.lineTo(bolt.points[i].x, bolt.points[i].y);
        c.strokeStyle = color;
        c.lineWidth = bolt.width * mult;
        c.stroke();
      }
    strike.sprite = sprite;
    strike.spriteX = minX - pad;
    strike.spriteY = minY - pad;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private frame = (now: number) => {
    const { ctx, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.strikes = this.strikes.filter((s) => now - s.born < DURATION);
    for (const s of this.strikes) this.drawStrike(s, (now - s.born) / DURATION);

    this.raf = this.strikes.length ? requestAnimationFrame(this.frame) : 0;
  };

  private drawStrike(s: Strike, t: number) {
    const { ctx } = this;
    const a = intensity(t);

    if (s.sprite) {
      // Faint full-screen flash, then the pre-rendered bolt.
      ctx.fillStyle = `rgba(250, 93, 25, ${0.035 * a})`;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalAlpha = a;
      ctx.drawImage(s.sprite, s.spriteX, s.spriteY, s.sprite.width / this.dpr, s.sprite.height / this.dpr);
      ctx.globalAlpha = 1;
    }

    // Impact ring + glow at the click point.
    const r = 6 + t * 46;
    const glow = ctx.createRadialGradient(s.target.x, s.target.y, 0, s.target.x, s.target.y, r);
    glow.addColorStop(0, `rgba(255, 160, 110, ${0.35 * (1 - t)})`);
    glow.addColorStop(1, "rgba(250, 93, 25, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(s.target.x, s.target.y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(250, 93, 25, ${0.7 * (1 - t)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(s.target.x, s.target.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}
