import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // Higher quality keeps the edges of cut-out product photos clean.
  images: { qualities: [85] },
};

export default nextConfig;
