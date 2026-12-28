"use client";

import { useState } from "react";

import type { Dictionary, Locale } from "@/lib/i18n";
import { averages, fill, money, type Kind } from "@/lib/pool";

const AMOUNTS = [10_000, 50_000, 100_000];

/** « Et la vôtre ? » : moyennes des entreprises simulées du même métier et du même continent. */
export default function YourBusiness({ t, locale }: { t: Dictionary["you"]; locale: Locale }) {
  const [kind, setKind] = useState<Kind>(0);
  const [region, setRegion] = useState(2);
  const [amount, setAmount] = useState(50_000);
  const a = averages(kind, region);
  const round = (n: number) => money(Math.round(n / 100) * 100, locale);

  return (
    <div className="you">
      <div className="you-ask">
        <fieldset>
          <legend>{t.kind}</legend>
          {t.kinds.map((name, i) => (
            <button type="button" key={name} aria-pressed={kind === i} onClick={() => setKind(i as Kind)}>{name}</button>
          ))}
        </fieldset>
        <fieldset>
          <legend>{t.region}</legend>
          {t.regions.map((name, i) => (
            <button type="button" key={name} aria-pressed={region === i} onClick={() => setRegion(i)}>{name}</button>
          ))}
        </fieldset>
        <fieldset>
          <legend>{t.amount}</legend>
          {AMOUNTS.map((n) => (
            <button type="button" key={n} aria-pressed={amount === n} onClick={() => setAmount(n)}>{money(n, locale)}</button>
          ))}
        </fieldset>
      </div>
      <div className="you-say" aria-live="polite">
        <div><b>{fill(t.often, { n: Math.round(1 / a.hit) })}</b><span>{t.oftenWhy[kind]}</span></div>
        <div><b>{fill(t.perYear, { dues: round(a.rate * amount) })}</b><span>{t.duesWhy}</span></div>
        <div><b>{money(amount, locale)}</b><span>{t.aidWhy}</span></div>
        <p>{fill(t.note, { n: a.count })}</p>
      </div>
    </div>
  );
}
