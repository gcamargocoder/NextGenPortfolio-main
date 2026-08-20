/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/NextGenPortfolio-main',
  assetPrefix: '/NextGenPortfolio-main/',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;
