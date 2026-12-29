import { describe, expect, it } from "vitest";
import { whitepaper } from "./whitepaper";
import data from "./world-pool.json";

const [risk, prudence, fees, reserve] = data.price;

describe("white paper", () => {
  it("shows the same price as the simulation", () => {
    for (const n of [risk, prudence, fees, reserve]) {
      expect(whitepaper.en.body).toContain(`| ${n} |`);
      expect(whitepaper.fr.body).toContain(`| ${String(n).replace(".", ",")} |`);
    }
    const total = (risk + prudence + fees + reserve).toFixed(1);
    expect(whitepaper.en.body).toContain(`$${total} a year`);
    expect(whitepaper.fr.body).toContain(`${total.replace(".", ",")} $ par an`);
  });

  it("has the same sections, tables and lists in both languages", () => {
    const shape = (s: string) => [/^## /gm, /^\|/gm, /^- /gm].map((r) => s.match(r)?.length);
    expect(shape(whitepaper.fr.body)).toEqual(shape(whitepaper.en.body));
  });

  it("offers nothing for sale and moves no real money", () => {
    expect(whitepaper.fr.body).toMatch(/sans argent réel\. Rien n'est à vendre/);
    expect(whitepaper.en.body).toMatch(/no real money\. Nothing is for sale/);
  });
});
