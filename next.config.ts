import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // Images uploaded to Convex file storage. Images from other sites are
    // shown with a plain <img>, since their hosts aren't known in advance.
    remotePatterns: [{ protocol: "https", hostname: "*.convex.cloud" }],
  },
}

export default nextConfig
