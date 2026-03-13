import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.107", "localhost"],
  turbopack: {},
};

export default nextConfig;
