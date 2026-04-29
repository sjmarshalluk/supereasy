import type { NextConfig } from "next";

const config: NextConfig = {
  // Engine code uses .ts extensions in import specifiers; Next.js handles them.
  experimental: {
    typedRoutes: false,
  },
  // sharp ships native binaries; let Next bundle the canonical version.
  serverExternalPackages: ["sharp", "@aws-sdk/client-s3", "@aws-sdk/s3-request-presigner"],
};

export default config;
