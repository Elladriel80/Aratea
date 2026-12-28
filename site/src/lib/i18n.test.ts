import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import aube from "./aube-rain.json";
import { en, fr } from "./i18n";

describe("homepage copy — 28 Dec 2026 truth", () => {
  it("keeps visible word spaces in hero and nav (FR + EN)", () => {
    expect(en.hero.titleA).toContain("The true");
    expect(en.hero.titleB).toContain("of climate");
    expect(en.hero.ctaCode).toContain("Explore the");
    expect(en.nav.mission).toContain("the mission");
    expect(fr.hero.titleA).toContain("Le vrai");
    expect(fr.hero.titleB).toContain("du risque");
    expect(fr.hero.ctaCode).toContain("Explorer le");
    expect(fr.nav.mission).toContain("la mission");
  });

  it("no longer sells forecasting", () => {
    expect(JSON.stringify([fr, en])).not.toMatch(/predictor|Brier|prédire le climat|predict the weather/i);
    expect(JSON.stringify([fr.status, en.status, fr.hero, en.hero])).not.toMatch(/kalshi|prévision|forecast/i);
    expect(JSON.stringify(fr.roadmapPage.phases.at(-1))).toMatch(/Arrêtée le 8 décembre 2026/);
    expect(JSON.stringify(en.roadmapPage.phases.at(-1))).toMatch(/Stopped on 8 December 2026/);
  });

  it("does not claim the settlement contract is deployed, nor real money", () => {
    expect(fr.status.demoP).toMatch(/sans argent réel.*pas encore déployé/);
    expect(en.status.demoP).toMatch(/no real money.*not deployed yet/);
    expect(fr.faq.items[0].a).toMatch(/^Non\./);
    expect(en.faq.items[0].a).toMatch(/^No\./);
  });

  it("lists the active tracks first, then the mutual and the stopped forecast", () => {
    for (const d of [fr, en]) {
      expect(d.roadmapPage.phases.map((p) => p.current)).toEqual([true, true, true, false, false]);
    }
  });

  it("states the limit of the Kansas test and that nothing is sold", () => {
    expect(JSON.stringify(fr.roadmapPage.phases[1])).toMatch(/28 % sous la tendance.*gel.*Rien n'est à vendre/);
    expect(JSON.stringify(en.roadmapPage.phases[1])).toMatch(/28% below trend.*frost.*Nothing is for sale/);
  });
});

describe("rain chart", () => {
  it("uses the same figures as the drought page", () => {
    const html = readFileSync(new URL("../../public/secheresse.html", import.meta.url), "utf8");
    expect(html).toContain(`"rain":${JSON.stringify(aube.rainMm).replace(/([[,]\d+)(?=[,\]])/g, "$1.0")}`);
    expect(html).toContain(`"years":[${aube.firstYear},`);
    expect(html).toContain(`"level":{"pct":30,"mm":${aube.dryBelowMm},`);
  });

  it("quotes the per-hectare example of the drought page", () => {
    const html = readFileSync(new URL("../../public/secheresse.html", import.meta.url), "utf8");
    const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
    const total = Number(/"level":\{.*?"total":([\d.]+)/.exec(html)?.[1]);
    const input = (id: string) => Number(new RegExp(`id="${id}"[^>]*value="([\\d.]+)"`).exec(html)?.[1]);
    const loss = input("tons") * input("price");
    expect(page).toContain(`const LOSS = ${Math.round(loss)};`);
    expect(page).toContain(`const COST = ${Math.round(total * loss)};`);
  });

  it("matches the counts written in the copy", () => {
    const dry = aube.rainMm.filter((mm) => mm < aube.dryBelowMm).length;
    expect(fr.hero.chartNote).toContain(`${dry} années sur ${aube.rainMm.length}`);
    expect(en.hero.chartNote).toContain(`${dry} years out of ${aube.rainMm.length}`);
  });
});
