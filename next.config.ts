import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
    // Restoring the dev cache can put open tabs in a Fast Refresh reload loop.
    turbopackFileSystemCacheForDev: false,
  },
};

export default config;
