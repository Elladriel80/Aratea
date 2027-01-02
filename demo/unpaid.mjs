// Essai « des membres ne paient pas ».
// Règle : un membre qui ne paie pas sa cotisation n'est pas protégé cette année-là.
// Il revient dès qu'il paie de nouveau, sans pénalité.

/**
 * L'essai joué sur le réseau de test : le même tirage que dans les tests.
 * Le portefeuille de démonstration a déjà envoyé 275 opérations, le 2 janvier 2027. L'essai commence juste après.
 */
export const TRIAL = { share: 0.3, seed: 56, firstNonce: 275n };

/** Pour chaque année, la place dans la liste des membres qui ne paient pas : tirage refaisable, autour de la part demandée. */
export function drawUnpaid(data, share, seed = 1) {
  let s = seed >>> 0;
  const next = () => {
    // mulberry32, petit générateur public
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const unpaid = {};
  for (let year = data.firstYear; year <= data.lastYear; year++) {
    unpaid[year] = data.clients.flatMap((_, i) => (next() < share ? [i] : []));
  }
  return unpaid;
}

/** Les comptes attendus, année par année, calculés sans la blockchain. Montants en centimes. */
export function simulate(data, unpaid = {}) {
  let pool = 0;
  const years = [];
  for (let year = data.firstYear; year <= data.lastYear; year++) {
    const out = new Set(unpaid[year]);
    const payers = data.clients.filter((_, i) => !out.has(i));
    const isHit = (c) => {
      const mm = c.rain[year - data.firstYear];
      return c.kind === 0 ? mm * 10 <= c.normal * 7 : mm * 10 >= c.normal * 13;
    };
    const hit = payers.filter(isHit);
    const dues = payers.reduce((a, c) => a + c.dues, 0);
    const need = hit.reduce((a, c) => a + c.cover, 0);
    pool += dues;
    const share = Math.min(pool, need);
    const paid = hit.reduce((a, c) => a + Number((BigInt(c.cover) * BigInt(share)) / BigInt(need)), 0);
    pool -= paid;
    years.push({ year, dues, need, paid, pool, unpaid: out.size, hitWithoutCover: data.clients.filter((c, i) => out.has(i) && isHit(c)).length });
  }
  return years;
}
