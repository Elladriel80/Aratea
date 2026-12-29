// Seule adresse extérieure appelée par le navigateur : le nœud de la blockchain de test.
const rpc = new URL(process.env.NEXT_PUBLIC_RPC_URL || "https://sepolia-rollup.arbitrum.io/rpc").origin;
const dev = process.env.NODE_ENV === "development";

// 'unsafe-inline' : Next.js et les pages statiques écrivent des scripts dans la page.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  `connect-src 'self' ${rpc}${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

// En-têtes de sécurité appliqués à toutes les routes (revue 2026-06-10 C4).
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // Équivalent moderne d'anti-framing (defense-in-depth avec X-Frame-Options).
  { key: "Content-Security-Policy", value: csp },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pages autonomes en français. La première est construite par predictor/scripts/build_risk_page.py.
  async rewrites() {
    return [
      { source: "/secheresse", destination: "/secheresse.html" },
      { source: "/campings-artisans", destination: "/campings-artisans.html" },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

module.exports = nextConfig;
