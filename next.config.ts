import type { NextConfig } from "next";

const apiTarget =
  process.env.NEXT_PUBLIC_API_TARGET ?? "http://localhost:3001";

const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
            {
                hostname: 'localhost',
                port: '9001',
            },
        ],
    },
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${apiTarget}/api/v1/:path*` }];
  },
};



export default nextConfig;
