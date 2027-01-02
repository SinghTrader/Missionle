import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site is hosted on GitHub Pages, so it has to build to plain files.
  output: "export",
  images: { unoptimized: true },
  // Keep the dev server from writing instruction files into the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
