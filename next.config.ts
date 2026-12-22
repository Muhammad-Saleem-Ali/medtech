import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Restoring the dev cache can put open tabs in a Fast Refresh reload loop.
    turbopackFileSystemCacheForDev: false,
  },
};

export default config;
