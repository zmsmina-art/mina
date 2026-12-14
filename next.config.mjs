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

// Reviewed static pages, served ahead of their former Next page routes.
const redesignedRoutes = [
  "/about",
  "/work",
  "/",
  "/articles",
  "/articles/building-a-business-in-toronto-as-a-student",
  "/articles/from-engineering-to-marketing-why-systems-thinking-matters",
  "/articles/good-content-doesnt-win",
  "/articles/grounded-before-you-reach",
  "/articles/hi-im-mina",
  "/articles/how-ai-startups-should-think-about-marketing",
  "/articles/how-to-position-your-ai-startup-when-everything-sounds-the-same",
  "/articles/how-we-rebranded-from-growbyte-to-olunix",
  "/articles/ive-been-in-marketing-since-i-was-10",
  "/articles/marketing-cant-be-quick-dopamine",
  "/articles/marketing-vs-consulting-what-startups-need",
  "/articles/most-ai-startups-will-die-with-great-products",
  "/articles/olunix-vantage-is-live",
  "/articles/seo-vs-paid-ads-which-should-your-startup-prioritize",
  "/articles/tag/ai",
  "/articles/tag/branding",
  "/articles/tag/building",
  "/articles/tag/business",
  "/articles/tag/consulting",
  "/articles/tag/engineering",
  "/articles/tag/entrepreneurship",
  "/articles/tag/faith",
  "/articles/tag/marketing",
  "/articles/tag/olunix",
  "/articles/tag/personal",
  "/articles/tag/positioning",
  "/articles/tag/product-launch",
  "/articles/tag/startups",
  "/articles/tag/strategy",
  "/articles/tag/toronto",
  "/articles/the-brain-of-a-marketer-who-built-an-app",
  "/articles/the-head-of-a-marketer-engineer-and-app-developer",
  "/articles/the-marketing-consulting-playbook-nobody-will-publish",
  "/articles/the-pursuit-of-something-better",
  "/articles/what-i-learned-from-my-first-10-clients",
  "/articles/what-is-marketing-systems-engineering",
  "/articles/what-nobody-tells-you-before-you-hire-a-marketing-consultant",
  "/articles/why-i-built-a-startup-roaster",
  "/articles/why-i-dont-sell-hard",
  "/articles/why-most-startups-waste-money-on-marketing",
  "/articles/you-are-not-too-far-gone",
  "/articles/your-marketing-isnt-broken-it-was-never-engineered"
];

const nextConfig = {
  devIndicators: false,
  // Keep dev and prod build artifacts separate to avoid chunk corruption
  // when `next dev` and `next build` are run in the same workspace.
  distDir: isDev ? '.next-dev' : '.next',
  // Avoid workspace root inference issues when parent directories contain lockfiles.
  outputFileTracingRoot: __dirname,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async rewrites() {
    return {
      beforeFiles: redesignedRoutes.map((source) => ({
        source,
        destination: `/_redesign${source === "/" ? "" : source}/index.html`,
      })),
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      { source: "/media-kit", destination: "/media", permanent: true },
      {
        source: '/fan-controller',
        destination: '/fan-controller/index.html',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },

      ...isDev ? [] : [{
        source: '/folio/prints/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      }],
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
      // Public identity photographs must also work when embedded by crawlers.
      ...['/headshot.webp', '/headshot.jpg'].map((source) => ({
        source,
        headers: [
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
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
    ];
  },
};

export default nextConfig;
