import createBundleAnalyzer from '@next/bundle-analyzer'
import type { NextConfig } from 'next'

const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
})

const isDev = process.env.NODE_ENV === 'development'

// Production is a static export served by Cloudflare. Headers and redirects live in
// public/_headers and public/_redirects, and the API routes in worker/.
const nextConfig: NextConfig = {
  ...(isDev
    ? {
        // `pnpm dev:api` serves the API routes on this port
        async rewrites() {
          return [{ source: '/api/:path*', destination: 'http://localhost:8787/api/:path*' }]
        },
      }
    : { output: 'export' }),
  reactStrictMode: true,
  experimental: {
    // The browser restores scroll before a page transition has swapped the page, so Next does it.
    // Next skips reloads. A script in _document.tsx covers those.
    scrollRestoration: true,
  },
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  images: {
    // A static export has no server to resize images
    unoptimized: true,
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    })

    return config
  },
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        // Required so Turbopack knows the loader outputs JavaScript, not an image asset
        as: '*.js',
      },
    },
  },
}

export default withBundleAnalyzer(nextConfig)
