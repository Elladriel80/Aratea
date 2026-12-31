// A worked example on measured rain: Aube, France, April to July. Run: node tools/example.mjs
// The settings below are an example, not advice. Change them and run it again.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { checkPayment, myContribution, myRain, ourFund } from "./calc.mjs";

const MONTHS = [4, 5, 6, 7];
const file = new URL("../predictor/data/truth/chirps_med/aube_monthly_v3.csv", import.meta.url);

export function example({ drop = 30, cover = 1_000_000, prudence = 40, fees = 20, reserve = 5 } = {}) {
  const records = readFileSync(file, "utf8").trim().split(/\r?\n/).slice(1).map((line) => {
    const [, year, month, , mm] = line.split(",");
    return { year: +year, month: +month, period: `${year}-${month}`, mm: mm === "" ? NaN : +mm };
  });
  const total = (year) => records.filter((r) => r.year === year && MONTHS.includes(r.month)).reduce((s, r) => s + r.mm, 0);
  const past = Array.from({ length: 2025 - 1981 + 1 }, (_, i) => ({ year: 1981 + i, mm: total(1981 + i) }));
  const rain = myRain(past, drop);
  const price = myContribution({ cover, frequency: rain.frequency, prudence, fees, reserve });
  const fund = ourFund([{ dues: price.total, cover, dry: rain.years }], past.map((s) => s.year));
  const check = checkPayment(records, MONTHS.map((m) => `2026-${m}`), rain.threshold);
  return { rain, price, fund, check };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { rain, price, fund, check } = example();
  const dollars = (c) => `$${(c / 100).toLocaleString("en-US")}`;
  const short = fund.filter((y) => y.paidShare !== null && y.paidShare < 100);
  console.log(`1. Usual rain ${rain.usual.toFixed(1)} mm. Threshold ${rain.threshold.toFixed(1)} mm. Passed ${rain.dry} years out of ${rain.seasons}: ${rain.years.join(", ")}.`);
  console.log(`   That is ${rain.frequency.toFixed(0)}% of years. With so few years, the true figure could be from ${rain.low.toFixed(0)} to ${rain.high.toFixed(0)}%.`);
  console.log(`3. For ${dollars(1_000_000)} of cover: risk ${dollars(price.risk)}, prudence ${dollars(price.prudence)}, fees ${dollars(price.fees)}, reserve ${dollars(price.reserve)}. Total ${dollars(price.total)} a year.`);
  console.log(`4. Alone since 1981, with no loan: ${short.length ? `not paid in full in ${short.map((y) => `${y.year} (${y.paidShare.toFixed(0)}%)`).join(", ")}` : "every payment in full"}. The threshold comes from the same years, so this looks better than real life.`);
  console.log(`6. April to July 2026: ${check.mm.toFixed(1)} mm. ${check.pays ? "Support would be paid." : "No support."}`);
}
