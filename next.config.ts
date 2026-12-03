import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return ["/project/:id", "/cases/:id", "/cases", "/archive", "/about", "/resume", "/contact"].map(source => ({ source, destination: "/" }));
  },
};

export default nextConfig;
