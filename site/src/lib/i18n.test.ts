import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import aube from "./aube-rain.json";
import { en, fr } from "./i18n";
import data from "./world-pool.json";
import { FIRMS, YEARS, CONTRIBUTION_PCT, place } from "./pool";

describe("homepage copy — 28 Dec 2026 truth", () => {
  it("keeps visible word spaces in hero and nav (FR + EN)", () => {
    expect(en.hero.titleA).toContain("Facing the climate");
    expect(en.hero.titleB).toContain("all over the");
    expect(en.example.title).toContain("in the Aube");
    expect(en.projectPage.title).toContain("The Aratea");
    expect(fr.hero.titleA).toContain("face au climat");
    expect(fr.hero.titleB).toContain("dans le monde");
    expect(fr.example.title).toContain("dans l'Aube");
    expect(fr.projectPage.title).toContain("Le projet");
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
      expect(d.roadmapPage.phases.map((p) => p.current)).toEqual([true, true, true, true, false, false]);
    }
  });

  it("states the limit of the Kansas test and that nothing is sold", () => {
    expect(JSON.stringify(fr.roadmapPage.phases[2])).toMatch(/28 % sous la tendance.*gel.*Rien n'est à vendre/);
    expect(JSON.stringify(en.roadmapPage.phases[2])).toMatch(/28% below trend.*frost.*Nothing is for sale/);
  });
});

describe("world pool simulation", () => {
  it("matches the figures written in the copy", () => {
    const pct = Math.round(CONTRIBUTION_PCT);
    const worst = Math.min(...YEARS.map((y) => y.paid));
    expect(FIRMS).toHaveLength(1000);
    expect(fr.world.facts[0].value).toBe(`55 % → ${worst} %`);
    expect(en.world.facts[0].value).toBe(`55% → ${worst}%`);
    expect(fr.world.facts[1].value).toBe(`${pct} %`);
    expect(en.world.facts[1].value).toBe(`${pct}%`);
    const fr1 = (n: number) => String(n).replace(".", ",");
    const [risk, prudence, fees, reserve] = data.price;
    expect(fr.world.facts[1].label).toContain(`risque ${fr1(risk)}, prudence ${fr1(prudence)}, frais ${fr1(fees)}, réserve ${fr1(reserve)}`);
    expect(en.world.facts[1].label).toContain(`risk ${risk}, prudence ${prudence}, fees ${fees}, reserve ${reserve}`);
    expect(risk + prudence + fees + reserve).toBeCloseTo(CONTRIBUTION_PCT, 0);
  });

  it("colours as many businesses as it counts, every year", () => {
    YEARS.forEach((y, k) => {
      const hit = FIRMS.filter((f) => f.hits[k]);
      expect(hit.filter((f) => f.kind === 0)).toHaveLength(y.dry);
      expect(hit.filter((f) => f.kind !== 0)).toHaveLength(y.wet);
    });
  });

  it("hits a business only when its rainfall gap reaches 30%", () => {
    for (const f of FIRMS) {
      f.hits.forEach((hit, k) => {
        const gap = f.kind === 0 ? -f.gaps[k] : f.gaps[k];
        if (gap !== 30) expect(hit).toBe(gap > 30); // 30 pile : arrondi
      });
    }
  });

  it("tells the story of the right three businesses", () => {
    const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
    const ids = JSON.parse(/const CASES = (\[.*?\])/.exec(page)![1]) as number[];
    const cases = ids.map((id) => FIRMS[id]);
    expect(cases.map((f) => f.kind)).toEqual([0, 1, 2]);
    expect(cases.map((f) => f.hits.filter(Boolean).length)).toEqual([3, 3, 0]);
    expect(place(cases[0], "fr")).toBe("près de Mitchell, États-Unis");
    expect(fr.story.intro).toContain(`${new Set(FIRMS.map((f) => f.country[1])).size} pays`);
  });

  it("keeps the cost, the doubt about Africa and the capital limit in sight", () => {
    expect(JSON.stringify(fr.world.facts)).toMatch(/pas un prix proposé.*Afrique/);
    expect(JSON.stringify(en.world.facts)).toMatch(/not a price on offer.*Africa/);
    expect(fr.world.facts[0].label).toMatch(/Sans emprunt, les premières années/);
    expect(en.world.facts[0].label).toMatch(/Without a loan, the first years/);
    expect(fr.world.limits.join()).toContain("Banque mondiale, 2019");
    expect(fr.hero.lede).toContain("dans la limite de l'argent en caisse");
    expect(en.hero.lede).toContain("within the limit of the money in the pool");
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
    expect(fr.example.chartNote).toContain(`${dry} années sur ${aube.rainMm.length}`);
    expect(en.example.chartNote).toContain(`${dry} years out of ${aube.rainMm.length}`);
  });
});
