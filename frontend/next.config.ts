import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @ts-ignore - Next.js config types might be outdated for this new experimental feature
  allowedDevOrigins: [
    "localhost:3000",
    "192.168.0.101:3000",
    "192.168.0.101",
    "192.168.0.106",
    "192.168.0.106:3000",
    "20.20.29.25",
    "20.20.29.25:3000",
    "20.20.29.25.nip.io",
    "20.20.29.25.nip.io:3000"
  ],
  // Points Next.js to its actual root so it doesn't get confused by the package-lock.json on the Desktop
  // @ts-ignore - TS might be strict on turbopack properties
  turbopack: {
    root: "/Users/lavudyasiddarth/Desktop/GPU Guardian/frontend",
  },
};

export default nextConfig;
