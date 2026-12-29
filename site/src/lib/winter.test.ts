import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FOUND, TESTED, winter } from "./winter";

const score = (s: { ok: string }[]) => s.reduce((n, x) => n + [...x.ok].filter((c) => c === "1").length, 0);

describe("winter forecast article", () => {
  it("shows the scores written in the text", () => {
    expect([score([FOUND]), FOUND.ok.length]).toEqual([21, 24]);
    expect(TESTED.map((s) => [score([s]), s.ok.length])).toEqual([[4, 12], [5, 9]]);
    expect(winter.fr.lead).toMatch(/Sur 24 hivers, elle tombait juste 21 fois.*21 autres hivers.*9 fois/);
    expect(winter.en.lead).toMatch(/Over 24 winters, it was right 21 times.*21 other winters.*9 times/);
  });

  it("links only to files that are in the repository", () => {
    for (const { href } of winter.fr.check.links) {
      const path = href.split("/blob/main/")[1];
      expect(() => readFileSync(new URL(`../../../${path}`, import.meta.url))).not.toThrow();
    }
  });
});
