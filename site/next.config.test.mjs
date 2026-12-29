import { describe, it, expect } from "vitest";

import { existsSync } from "node:fs";

import nextConfig from "./next.config.js";

describe("page sécheresse", () => {
  it("sert le fichier construit sur /secheresse", async () => {
    const rules = await nextConfig.rewrites();
    expect(rules).toContainEqual({ source: "/secheresse", destination: "/secheresse.html" });
    expect(existsSync(new URL("./public/secheresse.html", import.meta.url))).toBe(true);
  });
});

/** Revue 2026-06-10 C4 — en-têtes de sécurité sur toutes les routes (site). */
describe("security headers", () => {
  it("expose nosniff / referrer-policy / frame-options sur /:path*", async () => {
    const groups = await nextConfig.headers();
    const rule = groups.find((g) => g.source === "/:path*");
    expect(rule).toBeDefined();
    const byKey = Object.fromEntries(rule.headers.map((h) => [h.key, h.value]));
    expect(byKey["X-Content-Type-Options"]).toBe("nosniff");
    expect(byKey["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(byKey["X-Frame-Options"]).toBe("DENY");
    expect(byKey["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(byKey["Content-Security-Policy"]).toContain("default-src 'self'");
    expect(byKey["Content-Security-Policy"]).not.toContain("unsafe-eval");
  });
});
