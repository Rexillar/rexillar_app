/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets CI or a local verification build run alongside `next dev` without
  // touching its locked .next directory.
  // `next dev` and `next build` must never share a cache. A production build
  // otherwise removes chunks while the local dev server is serving them.
  distDir: process.env.OPS_BUILD_DIR || (process.env.NODE_ENV === 'production' ? '.next-production' : '.next'),
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['mongoose'],
  },
};

module.exports = nextConfig;
