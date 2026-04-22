import type { NextConfig } from "next";

const apiTarget =
  process.env.NEXT_PUBLIC_API_TARGET ?? "http://localhost:3001";

const nextConfig: NextConfig = {
    typescript: {
        ignoreBuildErrors: true
    },
    allowedDevOrigins: ["10.135.97.165"],
    //   webpack: (config, { isServer }) => {
    //     if (!isServer) {
    //       config.output.globalObject = 'self';
    //       config.resolve.fallback = {
    //         ...config.resolve.fallback,
    //         fs: false,
    //         net: false,
    //         tls: false,
    //       };
    //     }
    //     return config;
    //   },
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
