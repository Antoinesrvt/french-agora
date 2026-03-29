/** @type {import('next').NextConfig} */
const config = {
  output: 'standalone',
  transpilePackages: ['@agora/ui', '@agora/db'],
  experimental: {
    optimizePackageImports: ['@heroui/react', '@nivo/core'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'ALLOWALL' },
          { key: 'Content-Security-Policy', value: 'frame-ancestors *' },
        ],
      },
    ]
  },
}

export default config
