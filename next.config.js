/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    domains: ['images.pexels.com', 'pexels.com'],
  },
  serverExternalPackages: ['pg'],
  // Disable webpack cache to fix corrupted cache issues
  webpack: (config) => {
    // Disable webpack's persistent cache
    config.cache = false;
    return config;
  },
};

module.exports = nextConfig;
