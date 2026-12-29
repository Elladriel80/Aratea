import { describe, it, expect } from "vitest";

import { existsSync, readFileSync } from "node:fs";

import nextConfig from "./next.config.js";

describe("pages autonomes", () => {
  it.each(["secheresse", "campings-artisans"])("sert le fichier sur /%s", async (page) => {
    const rules = await nextConfig.rewrites();
    expect(rules).toContainEqual({ source: `/${page}`, destination: `/${page}.html` });
    expect(existsSync(new URL(`./public/${page}.html`, import.meta.url))).toBe(true);
  });

  it("compte autant d'années en couleur que le texte en annonce", () => {
    const html = readFileSync(new URL("./public/campings-artisans.html", import.meta.url), "utf8");
    const towns = JSON.parse(/const D=(\[.*?\]);let/s.exec(html)[1]);
    expect(towns).toHaveLength(10);
    for (const t of towns.flatMap((x) => [x.camping, x.chantier])) {
      expect(t.annees.filter((y) => y < 2004)).toHaveLength(t.avant);
      expect(t.annees.filter((y) => y >= 2004)).toHaveLength(t.apres);
      expect(t.k44).toBe(t.avant + t.apres);
    }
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
