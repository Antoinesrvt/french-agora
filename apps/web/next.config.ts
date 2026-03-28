import type { NextConfig } from 'next'

const config: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@agora/ui', '@agora/db'],
  experimental: {
    optimizePackageImports: ['@heroui/react', '@nivo/core'],
  },
  async headers() {
    return [
      {
        // Allow all routes to be embedded as iframes from any origin
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'ALLOWALL' },
          { key: 'Content-Security-Policy', value: "frame-ancestors *" },
        ],
      },
    ]
  },
}

export default config
