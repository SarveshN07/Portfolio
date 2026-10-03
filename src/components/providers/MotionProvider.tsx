"use client";

import { LazyMotion } from "motion/react";

// vercel-react-best-practices (bundle-conditional): ship the tiny `m` components up front
// and load animation features after hydration, instead of the full `motion` bundle.
const loadFeatures = () => import("./motion-features").then((mod) => mod.default);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
