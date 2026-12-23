import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // The Fourthwall store loads these fonts from another origin.
  async headers() {
    return [
      {
        source: "/fonts/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          {
            key: "Cache-Control",
            value: "public, max-age=604800",
          },
        ],
      },
    ]
  },
  images: {
    // Images uploaded to Convex file storage. Images from other sites are
    // shown with a plain <img>, since their hosts aren't known in advance.
    remotePatterns: [{ protocol: "https", hostname: "*.convex.cloud" }],
  },
}

export default nextConfig
