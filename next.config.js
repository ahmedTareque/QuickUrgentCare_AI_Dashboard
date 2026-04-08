/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow recharts and other client-only libs
  transpilePackages: ["recharts"],
};

module.exports = nextConfig;
