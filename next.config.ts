import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Server actions receive image uploads; the largest allowed image is 5 MB.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
