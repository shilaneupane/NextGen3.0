import type { NextConfig } from 'next';

const apiUrl = new URL(process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:8700');
// When set, the browser calls the API through this app, so the session cookie stays first-party.
const apiProxyUrl = process.env.API_INTERNAL_URL?.replace(/\/$/, '');
const r2Host = process.env.NEXT_PUBLIC_R2_PUBLIC_HOST;
const isLocalApi = apiUrl.hostname === 'localhost' || apiUrl.hostname === '127.0.0.1';

const nextConfig: NextConfig = {
  reactCompiler: true,
  agentRules: false,
  devIndicators: false,
  experimental: { agentUpgrade: false },
  transpilePackages: ['@repo/shared'],
  images: {
    qualities: [75, 85],
    // Uploads never change under the same name, so a resized copy can be kept for a month.
    minimumCacheTTL: 2_592_000,
    // Posters uploaded on this computer are served by the local API.
    dangerouslyAllowLocalIP: isLocalApi,
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      {
        protocol: apiUrl.protocol === 'https:' ? 'https' : 'http',
        hostname: apiUrl.hostname,
        port: apiUrl.port,
        pathname: '/api/uploads/image/**'
      },
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
      ...(r2Host ? [{ protocol: 'https' as const, hostname: r2Host }] : [])
    ]
  },
  async rewrites() {
    return apiProxyUrl ? [{ source: '/api/:path*', destination: `${apiProxyUrl}/api/:path*` }] : [];
  }
};

export default nextConfig;
