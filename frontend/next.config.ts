import type { NextConfig } from "next";

const DEFAULT_API_URL = "http://localhost:4000/api";
const apiUrl = process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;

// The CSP needs the exact API origin, which differs between local dev and
// production. Deriving it from NEXT_PUBLIC_API_URL avoids blocking auth calls
// on localhost while keeping the production allowlist tight.
let apiOrigin = "http://localhost:4000";
try {
  apiOrigin = new URL(apiUrl).origin;
} catch {
  apiOrigin = new URL(DEFAULT_API_URL).origin;
}

const isProduction = process.env.NODE_ENV === "production";
const scriptSources = [
  "'self'",
  "'unsafe-inline'",
  "https://accounts.google.com",
  "https://va.vercel-scripts.com",
  ...(isProduction ? [] : ["'unsafe-eval'"]),
];
const connectSources = Array.from(
  new Set([
    "'self'",
    apiOrigin,
    "https://the-startup-lens-api.onrender.com",
    "https://accounts.google.com",
    "https://vitals.vercel-insights.com",
  ])
);
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src ${scriptSources.join(" ")}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com/gsi/style",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  `connect-src ${connectSources.join(" ")}`,
  "frame-src https://accounts.google.com https://www.youtube-nocookie.com https://www.youtube.com",
  "media-src 'self' https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          // Google Identity Services opens a popup for account selection. This
          // keeps the popup able to communicate back even when FedCM is off.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/marketing",
        destination: "/",
        permanent: false,
      },
      {
        source: "/marketing/:path*",
        destination: "/:path*",
        permanent: false,
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 86400,
    qualities: [70, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "*.onrender.com",
        pathname: "/api/media/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/api/media/**",
      },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;

