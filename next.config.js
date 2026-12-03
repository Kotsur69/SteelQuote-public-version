/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  output: process.env.NEXT_OUTPUT_MODE,
  productionBrowserSourceMaps: false,
  experimental: {
    outputFileTracingRoot: __dirname,
    // Loaded from node_modules at runtime; bundling them breaks their internal dynamic imports and
    // the serverless Chromium's lookup of its own bin/ folder.
    serverComponentsExternalPackages: ['puppeteer-core', '@sparticuz/chromium'],
    // The PDF route reads these at runtime. On serverless hosts public/ is served from the CDN and
    // is not in the function bundle unless listed here; the Chromium archives are not traced either.
    outputFileTracingIncludes: {
      '/api/generate-pdf': ['./public/brand/**', './node_modules/@sparticuz/chromium/bin/**'],
    },
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: { unoptimized: true },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.output.filename = 'static/chunks/[name]-[contenthash:8].js';
      config.output.chunkFilename = 'static/chunks/[contenthash:16].js';
    }
    return config;
  },
};

module.exports = nextConfig;
