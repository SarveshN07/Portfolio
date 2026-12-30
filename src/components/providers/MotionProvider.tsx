"use client";

import { LazyMotion, MotionConfig } from "motion/react";

// vercel-react-best-practices (bundle-conditional): ship the tiny `m` components up front
// and load animation features after hydration, instead of the full `motion` bundle.
const loadFeatures = () => import("./motion-features").then((mod) => mod.default);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
