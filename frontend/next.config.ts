import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: '/useigostei',
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    return [
      {
        source: '/go/:asin',
        destination: `${backendUrl}/go/:asin`,
      },
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
