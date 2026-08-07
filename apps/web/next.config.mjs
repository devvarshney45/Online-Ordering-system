/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@restaurant-saas/shared'],
  outputFileTracingRoot: new URL('..', import.meta.url).pathname,
};

export default nextConfig;
