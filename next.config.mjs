/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    serverComponentsExternalPackages: ['firebase-admin', '@google-cloud/firestore'],
    // Keep visited pages in the browser's router cache so going back, or between tabs, is
    // instant. Edits still show at once: server actions and router.refresh() clear this cache.
    staleTimes: { dynamic: 30, static: 300 },
  },
  images: {
    // Photos are resized by Cloudinary (see lib/imageLoader.js), not by Vercel's paid optimiser.
    loader: 'custom',
    loaderFile: './lib/imageLoader.js',
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

