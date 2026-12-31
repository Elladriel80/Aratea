import assert from "node:assert/strict";
import { test } from "node:test";

import { checkPayment, myContribution, myLoss, myRain, ourFund, rainOrLoss, share } from "./calc.mjs";
import { example } from "./example.mjs";

const seasons = [10, 20, 30, 40].map((mm, i) => ({ year: 2001 + i, mm }));

test("1. my rain: threshold, years and range", () => {
  const r = myRain(seasons, 40);
  assert.deepEqual([r.usual, r.threshold, r.dry, r.years, r.frequency], [25, 15, 1, [2001], 25]);
  assert.ok(Math.abs(r.low - 4.56) < 0.01 && Math.abs(r.high - 69.94) < 0.01); // Wilson, 1 of 4
  assert.equal(myRain(seasons, 20).dry, 2); // exactly on the threshold counts
  assert.throws(() => myRain([], 30), RangeError);
  assert.throws(() => myRain([{ year: 1, mm: NaN }], 30), RangeError);
});

test("2 and 5. my loss, then rain or loss", () => {
  const harvests = [5, 10, 4, 21].map((value, i) => ({ year: 2001 + i, value }));
  const l = myLoss(seasons, [...harvests, { year: 1990, value: 10 }], 20);
  assert.deepEqual(l.years.map((y) => Math.round(y.loss)), [50, 0, 60, -110]);
  assert.deepEqual([l.dry, l.other].map(Math.round), [25, -25]);
  assert.deepEqual(rainOrLoss(l.years, 20), { paidAndLost: [2001], paidWithoutLoss: [2002], lostWithoutPay: [2003], calm: [2004] });
  assert.equal(myLoss(seasons, harvests, 0).dry, null);
});

test("3. my contribution", () => {
  const c = { cover: 100_000, frequency: 10, prudence: 50, fees: 20, reserve: 5 };
  assert.deepEqual(myContribution(c), { risk: 10_000, prudence: 5_000, fees: 2_000, reserve: 500, total: 17_500 });
  for (const bad of [{ cover: 10.5 }, { cover: 0 }, { frequency: 101 }, { prudence: -1 }, { fees: "5" }]) {
    assert.throws(() => myContribution({ ...c, ...bad }), RangeError);
  }
});

test("4. our fund: same share for all, never more than it holds", () => {
  // $1,000,000 and $100,000 of cover, $1,000,000 in the fund: both get 90.9% of their cover.
  assert.deepEqual(share([100_000_000, 10_000_000], 100_000_000), [90_909_090, 9_090_909]);
  assert.deepEqual(share([10, 20], 30), [10, 20]);
  const members = [{ dues: 10, cover: 100, dry: [2, 3] }, { dues: 10, cover: 100, dry: [3] }];
  const f = ourFund(members, [1, 2, 3]);
  assert.deepEqual(f.map((y) => [y.asked, y.paid, y.money]), [[0, 0, 20], [100, 40, 0], [200, 20, 0]]);
  assert.equal(f[0].paidShare, null);
});

test("4. our fund: a loan helps, up to its limit, and is repaid after the aid", () => {
  const f = ourFund([{ dues: 50, cover: 100, dry: [1, 2] }], [1, 2, 3, 4], { loan: { max: 60, rate: 10 } });
  assert.deepEqual(f.map((y) => [y.paid, y.borrowed, y.repaid, y.debt, y.money]), [
    [100, 50, 0, 50, 0],
    [55, 5, 0, 60, 0],
    [0, 0, 50, 16, 0],
    [0, 0, 18, 0, 32],
  ]);
});

test("6. check a payment: a missing period stops the check", () => {
  const records = [{ period: "a", mm: 1 }, { period: "b", mm: 2 }];
  assert.deepEqual(checkPayment(records, ["a", "b"], 3), { missing: [], mm: 3, pays: true });
  assert.equal(checkPayment(records, ["a", "b"], 2.9).pays, false);
  assert.deepEqual(checkPayment(records, ["a", "c"], 3), { missing: ["c"], mm: null, pays: null });
});

test("the Aube example matches the published figures", () => {
  const { rain, check } = example();
  assert.equal(rain.usual.toFixed(3), "253.238");
  assert.equal(rain.seasons, 45);
  assert.equal(check.mm.toFixed(3), "117.495");
  assert.equal(check.pays, true);
});
