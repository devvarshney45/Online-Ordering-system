/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@restaurant-saas/shared'],
  experimental: {
    missingSuspenseWithCSRBailout: false,
  },
};

export default nextConfig;
