import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { essais } from "./essais";
import { en, fr } from "./i18n";

const demo = JSON.parse(readFileSync(new URL("../../../demo/data/clients-100.json", import.meta.url), "utf8"));
const digits = (s: string) => s.replace(/[\s,]/g, "");

describe("tests page", () => {
  it("lists the same tests, with the same outcome and links, in both languages", () => {
    const key = (t: (typeof essais)["fr"]) => [t.done.map((e) => [e.outcome, !!e.limits, e.links?.map((l) => l.href)]), t.next.map((e) => e.status)];
    expect(key(essais.fr)).toEqual(key(essais.en));
  });

  it("quotes the demonstration as it was played", () => {
    const worst = demo.expected.reduce((a: { paid: number }, b: { paid: number }) => (b.paid > a.paid ? b : a));
    expect(demo.clients).toHaveLength(100);
    expect(demo.expected).toHaveLength(22);
    expect(demo.expected.every((y: { need: number; paid: number }) => y.need === y.paid)).toBe(true);
    for (const t of [essais.fr, essais.en]) {
      expect(digits(t.done[0].result)).toContain(String(worst.paid / 100));
      expect(t.done[0].result).toContain(String(worst.year));
    }
  });

  it("repeats the limits of the simulation", () => {
    expect(fr.world.limits[0]).toContain("34 %");
    expect(en.world.limits[0]).toContain("34%");
    expect(essais.fr.done[2].result).toMatch(/55\s%.*34\s%/);
    expect(essais.en.done[2].result).toMatch(/55%.*34%/);
  });

  it("keeps the failure, and says that nothing is sold", () => {
    expect(essais.fr.done.at(-1)?.outcome).toBe("failed");
    expect(essais.fr.last).toMatch(/Aucun argent réel/);
    expect(essais.en.last).toMatch(/No real money/);
  });
});
