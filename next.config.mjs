import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = process.env.NODE_ENV !== 'production';

const cspDirectives = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  // Next.js dev runtime uses eval-based source maps.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  `connect-src 'self' https: wss:${isDev ? ' http: ws:' : ''}`,
  "media-src 'self' data: blob:",
  "worker-src 'self' blob:",
  'upgrade-insecure-requests',
];

/** @type {import('next').NextConfig} */
const securityHeaders = [
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()'
  },
  {
    key: 'Cross-Origin-Opener-Policy',
    value: 'same-origin',
  },
  {
    key: 'Cross-Origin-Resource-Policy',
    value: 'same-origin',
  },
  {
    key: 'Content-Security-Policy',
    value: cspDirectives.join('; '),
  },
];

const nextConfig = {
  // Keep dev and prod build artifacts separate to avoid chunk corruption
  // when `next dev` and `next build` are run in the same workspace.
  distDir: isDev ? '.next-dev' : '.next',
  // Avoid workspace root inference issues when parent directories contain lockfiles.
  outputFileTracingRoot: __dirname,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      {
        source: '/fan-controller',
        destination: '/fan-controller/index.html',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      // OG image routes must be embeddable by third-party scrapers
      // (Google, Slack, X, LinkedIn), so they opt out of same-origin CORP.
      // Covers /api/og and its sub-routes, e.g. /api/og/profile.
      ...['/api/og', '/api/og/:path*'].map((source) => ({
        source,
        headers: [
          ...securityHeaders.filter(
            (h) => h.key !== 'Cross-Origin-Resource-Policy'
          ),
          {
            key: 'Cross-Origin-Resource-Policy',
            value: 'cross-origin',
          },
        ],
      })),
      {
        source: '/brief/ovix',
        headers: securityHeaders.map((h) =>
          h.key === 'Permissions-Policy'
            ? { ...h, value: 'camera=(), microphone=(self), geolocation=()' }
            : h
        ),
      },
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
