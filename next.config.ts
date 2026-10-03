import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // vercel-react-best-practices (bundle-barrel-imports): rewrite icon/animation barrel
    // imports to direct module imports at build time.
    optimizePackageImports: ["lucide-react", "react-icons/fa6", "motion"],
  },
};

export default nextConfig;
