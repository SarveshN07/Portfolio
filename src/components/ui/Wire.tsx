"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

const HEIGHT = 36; // also the travel distance in the map-pulse keyframes (globals.css)
const GAP = 16; // matches the gap between the two middle boxes in Skills.tsx

// Where each pulse starts, and how far sideways it travels. 1cqw is 1% of the wire's width, so
// 25cqw + 4px is the distance from the middle to the centre of either column.
const PULSES = {
  straight: [{ left: "50%", dx: "0px" }],
  split: [
    { left: "50%", dx: "calc(-25cqw - 4px)" },
    { left: "50%", dx: "calc(25cqw + 4px)" },
  ],
  join: [
    { left: "calc(25cqw - 4px)", dx: "calc(25cqw + 4px)" },
    { left: "calc(75cqw + 4px)", dx: "calc(-25cqw - 4px)" },
  ],
};

/** Line(s) between two rows of the system map, with a pulse running down each. */
export function Wire({ shape, delay }: { shape: keyof typeof PULSES; delay: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(656);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  const middle = width / 2;
  const column = (width - GAP) / 4;
  const curve = (from: number, to: number) =>
    `M${from} 0C${from} ${HEIGHT * 0.65} ${to} ${HEIGHT * 0.35} ${to} ${HEIGHT}`;
  const paths = {
    straight: [`M${middle} 0V${HEIGHT}`],
    split: [curve(middle, column), curve(middle, width - column)],
    join: [curve(column, middle), curve(width - column, middle)],
  }[shape];

  return (
    <div aria-hidden="true" className="@container relative h-9">
      <svg ref={ref} viewBox={`0 0 ${width} ${HEIGHT}`} className="block size-full" fill="none">
        {paths.map((d, i) => (
          <path key={i} d={d} stroke="var(--line)" strokeWidth={1.5} strokeDasharray="4 4" />
        ))}
      </svg>
      {PULSES[shape].map(({ left, dx }, i) => (
        <span key={i} className="map-pulse" style={{ left, "--dx": dx, "--at": `${delay}s` } as CSSProperties} />
      ))}
    </div>
  );
}
