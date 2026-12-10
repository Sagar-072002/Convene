import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }] },
  experimental: {
    // Server actions receive image uploads; the largest allowed image is 3 MB.
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;
