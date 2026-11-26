import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/survey",
        destination: "/survey.html",
      },
    ];
  },
};

export default nextConfig;
