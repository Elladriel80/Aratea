import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import aube from "./aube-rain.json";
import { home } from "./home";
import { en, fr } from "./i18n";
import data from "./world-pool.json";
import { FIRMS, YEARS, CONTRIBUTION_PCT } from "./pool";

describe("homepage copy — 28 Dec 2026 truth", () => {
  it("keeps visible word spaces in hero and nav (FR + EN)", () => {
    expect(home.en.titleA).toBe("Climate risk, shared");
    expect(home.en.titleB).toBe("by the businesses that face it.");
    expect(en.projectPage.title).toContain("The Aratea");
    expect(home.fr.titleA).toBe("Le risque climatique, partagé");
    expect(home.fr.titleB).toBe("par les entreprises qui y font face.");
    expect(fr.projectPage.title).toContain("Le projet");
  });

  it("no longer sells forecasting", () => {
    expect(JSON.stringify([fr, en])).not.toMatch(/predictor|Brier|prédire le climat|predict the weather/i);
    const { en: homeEn, fr: homeFr } = home;
    const copy = JSON.stringify([fr.status, en.status, homeEn, homeFr]).replace(homeEn.words.illu, "").replace(homeFr.words.illu, "");
    expect(copy).not.toMatch(/kalshi|prévision|forecast/i);
    expect(JSON.stringify(fr.roadmapPage.phases.at(-1))).toMatch(/Arrêtée le 8 décembre 2026/);
    expect(JSON.stringify(en.roadmapPage.phases.at(-1))).toMatch(/Stopped on 8 December 2026/);
  });

  it("files the Mediterranean season under what is stopped, and claims no real money", () => {
    expect(JSON.stringify(fr.roadmapPage.phases.filter((p) => p.when === "Arrêté"))).toMatch(/Méditerranée.*jamais été déployé/);
    expect(JSON.stringify(en.roadmapPage.phases.filter((p) => p.when === "Stopped"))).toMatch(/Mediterranean.*never deployed/);
    expect(JSON.stringify([fr, en])).not.toMatch(/avril 2027|April 2027/);
    expect(fr.status.demoP).toMatch(/sans argent réel.*abandonnée.*jamais été déployé/);
    expect(en.status.demoP).toMatch(/no real money.*dropped.*never deployed/);
    expect(fr.faq.items[0].a).toMatch(/^Non\./);
    expect(en.faq.items[0].a).toMatch(/^No\./);
  });

  it("lists the active tracks first, then the mutual and what is stopped", () => {
    for (const d of [fr, en]) {
      expect(d.roadmapPage.phases.map((p) => p.current)).toEqual([true, true, true, false, false, false]);
    }
  });

  it("states the limit of the Kansas test and that nothing is sold", () => {
    expect(JSON.stringify(fr.roadmapPage.phases[2])).toMatch(/28 % sous la tendance.*gel.*Rien n'est à vendre/);
    expect(JSON.stringify(en.roadmapPage.phases[2])).toMatch(/28% below trend.*frost.*Nothing is for sale/);
  });
});

describe("homepage", () => {
  it("says the same things in both languages", () => {
    const shape = (x: unknown): unknown =>
      Array.isArray(x) ? x.map(shape) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])) : typeof x;
    expect(shape(home.fr)).toEqual(shape(home.en));
  });

  it("says there is no real money today, and that Farm for Real is not open", () => {
    expect(home.en.eyebrow).toMatch(/no real money/);
    expect(home.fr.eyebrow).toMatch(/aucun argent réel/);
    expect(home.en.game.button).toMatch(/not open yet/);
    expect(home.fr.game.button).toMatch(/pas encore ouvert/);
  });

  it("promises support only within the fund's capital", () => {
    for (const t of [home.en, home.fr]) expect(t.schemas.flows.steps).toHaveLength(5);
    expect(home.en.money.rules[1].p).toMatch(/same share/);
    expect(home.fr.money.rules[1].p).toMatch(/même part/);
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

  it("keeps the cost, the doubt about Africa and the capital limit in sight", () => {
    expect(JSON.stringify(fr.world.facts)).toMatch(/pas un prix proposé.*Afrique/);
    expect(JSON.stringify(en.world.facts)).toMatch(/not a price on offer.*Africa/);
    expect(fr.world.facts[0].label).toMatch(/Sans emprunt, les premières années/);
    expect(en.world.facts[0].label).toMatch(/Without a loan, the first years/);
    expect(fr.world.limits.join()).toContain("Banque mondiale, 2019");
    expect(home.fr.insurance.rows[2][2]).toContain("dans la limite du capital du fonds");
    expect(home.en.insurance.rows[2][2]).toContain("within the fund's capital");
  });
});

describe("rain chart", () => {
  it("uses the same figures as the drought page", () => {
    const html = readFileSync(new URL("../../public/secheresse.html", import.meta.url), "utf8");
    expect(html).toContain(`"rain":${JSON.stringify(aube.rainMm).replace(/([[,]\d+)(?=[,\]])/g, "$1.0")}`);
    expect(html).toContain(`"years":[${aube.firstYear},`);
    expect(html).toContain(`"level":{"pct":30,"mm":${aube.dryBelowMm},`);
  });
});
