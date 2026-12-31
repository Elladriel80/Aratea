// Six small calculators for a drought cover. The user chooses every setting: nothing here suggests a price.
// No dependency. Amounts are whole cents, rain is in millimetres, percentages are written 30 for 30%.

const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
const need = (ok, message) => {
  if (!ok) throw new RangeError(message);
};
const between = (x, low, high) => Number.isFinite(x) && x >= low && x <= high;
const cents = (x) => Number.isSafeInteger(x) && x >= 0;

/**
 * 1. My rain. How many past seasons would have passed the threshold?
 * seasons: [{ year, mm }], the rain of the same months each year.
 * drop: how far below usual the rain must be, in %.
 * low and high: the 95% range of the true frequency (Wilson). Few years, wide range.
 */
export function myRain(seasons, drop) {
  need(seasons.length > 0 && seasons.every((s) => between(s.mm, 0, Infinity)), "Rain is missing for a season.");
  need(between(drop, 1, 95), "The drop must be between 1 and 95%.");
  const n = seasons.length;
  const usual = sum(seasons, (s) => s.mm) / n;
  const threshold = usual * (1 - drop / 100);
  const dry = seasons.filter((s) => s.mm <= threshold);
  const p = dry.length / n;
  const z = 1.96;
  const middle = (p + (z * z) / (2 * n)) / (1 + (z * z) / n);
  const half = (z / (1 + (z * z) / n)) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return {
    usual, threshold, seasons: n, dry: dry.length, years: dry.map((s) => s.year),
    frequency: 100 * p, low: 100 * Math.max(0, middle - half), high: 100 * Math.min(1, middle + half),
  };
}

/**
 * 2. My loss. What did dry seasons cost, compared with an average harvest?
 * harvests: [{ year, value }], in any unit. Years found in only one of the two lists are left out.
 */
export function myLoss(seasons, harvests, threshold) {
  const mean = sum(harvests, (h) => h.value) / harvests.length;
  need(mean > 0, "Harvests are missing.");
  const loss = new Map(harvests.map((h) => [h.year, 100 * (1 - h.value / mean)]));
  const years = seasons
    .filter((s) => loss.has(s.year))
    .map((s) => ({ year: s.year, mm: s.mm, dry: s.mm <= threshold, loss: loss.get(s.year) }));
  const average = (list) => (list.length ? sum(list, (y) => y.loss) / list.length : null);
  return { years, dry: average(years.filter((y) => y.dry)), other: average(years.filter((y) => !y.dry)) };
}

/**
 * 3. My contribution. Risk = cover × frequency. Prudence, fees and reserve are added, in % of the risk.
 */
export function myContribution({ cover, frequency, prudence, fees, reserve }) {
  need(cents(cover) && cover > 0, "The cover must be a whole number of cents.");
  need(between(frequency, 0, 100), "The frequency must be between 0 and 100%.");
  need([prudence, fees, reserve].every((x) => between(x, 0, 500)), "Each added part must be between 0 and 500% of the risk.");
  const risk = (cover * frequency) / 100;
  const parts = { risk, prudence: (risk * prudence) / 100, fees: (risk * fees) / 100, reserve: (risk * reserve) / 100 };
  for (const k in parts) parts[k] = Math.round(parts[k]);
  return { ...parts, total: sum(Object.values(parts), (x) => x) };
}

/** Everyone gets the same share of their aid. Rounded down, so the fund never pays more than it holds. */
export function share(claims, money) {
  need(claims.every(cents) && cents(money), "Amounts must be whole cents.");
  const total = sum(claims, (x) => x);
  return total <= money ? [...claims] : claims.map((x) => Number((BigInt(x) * BigInt(money)) / BigInt(total)));
}

/**
 * 4. Our fund. What would the group's fund have done on past seasons?
 * members: [{ dues, cover, dry: [years] }]. loan: the most the fund may owe, and its yearly rate in %.
 * Each year: contributions, then aid, then lenders. Members are helped before lenders are repaid.
 */
export function ourFund(members, years, { start = 0, loan = { max: 0, rate: 0 } } = {}) {
  need(members.every((m) => cents(m.dues) && cents(m.cover)) && cents(start) && cents(loan.max), "Amounts must be whole cents.");
  need(between(loan.rate, 0, 100), "The loan rate must be between 0 and 100%.");
  let money = start;
  let debt = 0;
  return years.map((year) => {
    debt += Math.round((debt * loan.rate) / 100);
    money += sum(members, (m) => m.dues);
    const claims = members.filter((m) => m.dry.includes(year)).map((m) => m.cover);
    const asked = sum(claims, (x) => x);
    const borrowed = Math.min(Math.max(0, asked - money), Math.max(0, loan.max - debt));
    money += borrowed;
    debt += borrowed;
    const paid = sum(share(claims, money), (x) => x);
    money -= paid;
    const repaid = Math.min(money, debt);
    money -= repaid;
    debt -= repaid;
    return { year, asked, paid, paidShare: asked ? (100 * paid) / asked : null, borrowed, repaid, money, debt };
  });
}

/**
 * 5. Rain or loss? Rain alone decides. When is it right, and when is it wrong?
 * years: the list given by myLoss. minLoss: from what loss, in %, you call it a bad year.
 */
export function rainOrLoss(years, minLoss) {
  const pick = (f) => years.filter(f).map((y) => y.year);
  const bad = (y) => y.loss >= minLoss;
  return {
    paidAndLost: pick((y) => y.dry && bad(y)),
    paidWithoutLoss: pick((y) => y.dry && !bad(y)),
    lostWithoutPay: pick((y) => !y.dry && bad(y)),
    calm: pick((y) => !y.dry && !bad(y)),
  };
}

/**
 * 6. Check a payment. Adds up the rain again and applies the threshold.
 * records: [{ period, mm }], one per day or month. periods: every period of the season.
 * A missing period stops the check and is named: no answer is better than a wrong one.
 */
export function checkPayment(records, periods, threshold) {
  need(periods.length > 0 && Number.isFinite(threshold), "The season or the threshold is missing.");
  const rain = new Map(records.map((r) => [r.period, r.mm]));
  const missing = periods.filter((p) => !Number.isFinite(rain.get(p)));
  if (missing.length) return { missing, mm: null, pays: null };
  const mm = sum(periods, (p) => rain.get(p));
  return { missing, mm, pays: mm <= threshold };
}
