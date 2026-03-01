/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@lumio/shared', '@lumio/slide-engine', '@lumio/animations'],
};

module.exports = nextConfig;
