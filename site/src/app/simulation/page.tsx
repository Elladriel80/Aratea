import type { Metadata } from "next";

import Page from "@/components/Page";
import WorldPool from "@/components/WorldPool";
import { getDictAndLocale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "La simulation | Aratea",
  description: "Les règles, les sources et les limites de la caisse commune mondiale simulée avec 1 000 entreprises et de la vraie pluie.",
};

export default async function SimulationPage() {
  const { dict, locale } = await getDictAndLocale();
  const t = dict.simulationPage;

  return (
    <Page dict={dict} locale={locale}>
      <header className="hero sub">
        <h1 className="h1">{dict.simulationPage.title}</h1>
        <p className="lede">{dict.simulationPage.intro}</p>
      </header>

      <section className="sec">
        <div className="hero-chart">
          <WorldPool t={dict.world} locale={locale} />
        </div>
        <div className="world-facts">
          {dict.world.facts.map((f) => (
            <p key={f.value}><b>{f.value}</b> {f.label}</p>
          ))}
        </div>
      </section>

      <section className="sec">
        <h2 className="sec-title">{t.rulesTitle}</h2>
        <div className="grid grid-2">
          {t.rules.map((r) => <div className="card" key={r.h}><h3>{r.h}</h3><p>{r.d}</p></div>)}
        </div>
      </section>

      <section id="limits" className="sec">
        <h2 className="sec-title">{dict.world.limitsTitle}</h2>
        <ul className="limits">
          {dict.world.limits.map((l) => <li key={l}>{l}</li>)}
        </ul>
      </section>

      <section className="sec">
        <h2 className="sec-title">{t.sourcesTitle}</h2>
        <p className="sec-intro">{dict.world.sources}</p>
      </section>
    </Page>
  );
}
