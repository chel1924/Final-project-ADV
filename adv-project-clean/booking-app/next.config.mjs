/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  reactStrictMode: true,
  // Configure to only listen on localhost
  async rewrites() {
    return [];
  },
};

export default nextConfig;
