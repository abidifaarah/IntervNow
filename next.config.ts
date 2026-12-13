/** @type {import('next').NextConfig} */
const nextConfig = {
  config: {
    turbopack: {
      // Enable more aggressive caching
      resolveAlias: {
        // Add aliases for frequently used modules
      },
      // Optimize module resolution
      moduleIdStrategy: 'deterministic',
    },
    // Enable SWC for faster compilation
    swcMinify: true,
    
    // Faster builds
    esmExternals: true,
  },
  // Webpack optimizations that work with Turbo
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      // Faster rebuilds in development
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
    }},
    images :{
        remotePatterns : [
            { hostname: "images.pexels.com"},
        ],
        domains: ['res.cloudinary.com'],
    }
};
module.exports = {
  allowedDevOrigins: ['172.28.0.1'],
};

export default nextConfig;
