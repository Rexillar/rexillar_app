/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel expects Next.js's default `.next` directory. OPS_BUILD_DIR remains
  // available for an explicitly isolated local verification build.
  distDir: process.env.OPS_BUILD_DIR || '.next',
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['mongoose'],
  },
};

module.exports = nextConfig;
