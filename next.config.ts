import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Keep visited pages in the browser for 30s, so going back to a course is instant. Server actions
  // call refresh(), which drops this cache, so a change still shows right away.
  experimental: { staleTimes: { dynamic: 30 }, agentUpgrade: "security" },
  poweredByHeader: false,
  // Dev only: `next dev` refuses its dev endpoints to hosts other than localhost, so a page opened through an
  // ngrok tunnel (testing on a real phone) never hydrates and everything fading in stays invisible.
  allowedDevOrigins: ["*.ngrok-free.dev", "*.ngrok-free.app", "*.ngrok.app", "*.ngrok.io"],
  // Security headers on every response. No full CSP yet: YouTube embeds, KaTeX and analytics would each need
  // allow-listing. frame-ancestors alone stops other sites framing CourseIt (clickjacking).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
  // Maintenance mode: MAINTENANCE_MODE=1 sends every page and API call to /maintenance (a 503 page).
  // Left through: Inngest, so courses already being built can finish; payment and email webhooks, so no plan change
  // is lost; unsubscribe links, which must always work; and the files the page itself needs.
  // Read when the app builds, so on Vercel redeploy after changing it.
  // Always: /ingest proxies PostHog analytics (src/instrumentation-client.ts) through our own domain, so ad blockers don't drop it.
  async rewrites() {
    const posthog = [
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
    ];
    const maintenance = process.env.MAINTENANCE_MODE === "1" ? [{ source: "/((?!api/inngest|api/webhooks|api/email|_next/|maintenance|icon\\.svg).*)", destination: "/maintenance" }] : [];
    return { beforeFiles: [...posthog, ...maintenance], afterFiles: [], fallback: [] };
  },
  // PostHog's API paths end in a slash, so Next's built-in trailing-slash redirect is off (it would bounce every
  // event through a 308). The redirect below keeps the old behaviour everywhere else: /about/ → /about.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [{ source: "/:path((?!ingest(?:/|$)).+)/", destination: "/:path", permanent: true }];
  },
  // Profile photos from the sign-in providers, plus YouTube thumbnails (served from i, i1–i9… .ytimg.com).
  // Keep in step with OPTIMIZED in src/components/thumbnail.tsx; other hosts still show, just unoptimized.
  images: {
    // Thumbnails and avatars almost never change at the same URL. Caching optimized copies for 31 days
    // (default 4 hours) means repeat and bot hits on /_next/image are served from cache, not re-transformed and billed.
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: "https", hostname: "**.googleusercontent.com" },
      { protocol: "https", hostname: "**.githubusercontent.com" },
      { protocol: "https", hostname: "**.twimg.com" },
      { protocol: "https", hostname: "**.ytimg.com" },
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "**.ggpht.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
