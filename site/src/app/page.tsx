import Link from "next/link";

import Page from "@/components/Page";
import Reveal from "@/components/Reveal";
import WorldPool from "@/components/WorldPool";
import YourBusiness from "@/components/YourBusiness";
import aube from "@/lib/aube-rain.json";
import { getDictAndLocale } from "@/lib/i18n";
import { COLLECTED, FIRMS, YEARS, fill, money, place, received } from "@/lib/pool";

// Exemple de /secheresse, par hectare : 1,4 t perdue à 192 $, et le prix pour couvrir cette perte.
const LOSS = 269;
const COST = 90;

// Trois entreprises simulées racontées sur la page, dans l'ordre de `story.cases`.
const CASES = [304, 643, 829];

export default async function Home() {
  const { dict, locale } = await getDictAndLocale();
  const wettest = Math.max(...aube.rainMm);
  const dryYears = aube.rainMm.filter((mm) => mm < aube.dryBelowMm).length;
  const givenBack = Math.round((100 * YEARS.reduce((sum, y) => sum + y.aid, 0)) / (COLLECTED * YEARS.length));

  return (
    <Page dict={dict} locale={locale}>
      {/* HERO */}
      <header className="hero">
        <Reveal className="eyebrow">
          <span className="dot" />
          {dict.hero.eyebrow}
        </Reveal>
        <Reveal delay={60}>
          <h1 className="h1">
            {dict.hero.titleA}
            <br />
            <span className="grad">{dict.hero.titleB}</span>
          </h1>
        </Reveal>
        <Reveal delay={120}>
          <p className="lede">{dict.hero.lede}</p>
        </Reveal>
        <Reveal delay={180} className="hero-chart">
          <WorldPool t={dict.world} locale={locale} />
        </Reveal>
        <div className="world-facts">
          {dict.world.facts.map((f) => (
            <p key={f.value}><b>{f.value}</b> {f.label}</p>
          ))}
        </div>
        <Link className="more" href="/simulation#limits">{dict.world.limitsLink} <span className="arr">→</span></Link>
      </header>

      {/* STORY */}
      <section id="story" className="sec">
        <Reveal>
          <div className="sec-label">{dict.story.label}</div>
          <h2 className="sec-title">{dict.story.title}</h2>
          <p className="sec-intro">{dict.story.intro}</p>
          <div className="grid grid-3">
            {dict.story.cases.map((c, i) => {
              const f = FIRMS[CASES[i]];
              return (
                <div className="card" key={f.id}>
                  <h3>{fill(c.h, { place: place(f, locale) })}</h3>
                  <div className="firm-years" aria-hidden="true">
                    {f.hits.map((hit, y) => <i key={y} className={hit ? (f.kind === 0 ? "dry" : "wet") : undefined} />)}
                  </div>
                  <p>{fill(c.p, { paid: money(f.dues * YEARS.length, locale), aid: money(received(f), locale) })}</p>
                </div>
              );
            })}
          </div>
          <p className="src-note">{fill(dict.story.back, { pct: givenBack })}</p>
        </Reveal>
      </section>

      {/* LEARN */}
      <section id="learn" className="sec">
        <Reveal>
          <div className="sec-label">{dict.learn.label}</div>
          <h2 className="sec-title">{dict.learn.title}</h2>
          <p className="sec-intro">{dict.learn.intro}</p>
          <div className="grid grid-3">
            {dict.learn.steps.map((s) => (
              <div className="card" key={s.h}>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </div>
            ))}
          </div>
          <p className="src-note">{dict.learn.note}</p>
        </Reveal>
      </section>

      {/* YOU */}
      <section id="you" className="sec">
        <Reveal>
          <div className="sec-label">{dict.you.label}</div>
          <h2 className="sec-title">{dict.you.title}</h2>
          <YourBusiness t={dict.you} locale={locale} />
          <div className="three">
            <p><b>{dict.approach.p1H}.</b> {dict.approach.p1P}</p>
            <p><b>{dict.approach.p2H}.</b> {dict.approach.p2P}</p>
            <p><b>{dict.approach.p3H}.</b> {dict.approach.p3P}</p>
          </div>
        </Reveal>
      </section>

      {/* EXAMPLE */}
      <section id="example" className="sec">
        <Reveal>
          <div className="sec-label">{dict.example.label}</div>
          <h2 className="sec-title">{dict.example.title}</h2>
          <p className="sec-intro">{dict.example.intro}</p>
          <div className="hero-chart">
          <div className="hc-head">
            <span className="hc-title">{dict.example.chartTitle}</span>
            <span className="hc-legend">
              <span><i className="dry" />{dict.example.chartDry}</span>
              <span><i />{dict.example.chartOther}</span>
            </span>
          </div>
          <div className="rain" role="img" aria-label={`${dict.example.chartTitle}. ${dict.example.chartNote}`}>
            {aube.rainMm.map((mm, i) => (
              <span
                key={i}
                className={mm < aube.dryBelowMm ? "dry" : undefined}
                style={{ height: `${(mm / wettest) * 100}%` }}
                title={`${aube.firstYear + i} : ${Math.round(mm)} mm`}
              />
            ))}
          </div>
          <div className="rain-axis" aria-hidden="true">
            <span>{aube.firstYear}</span>
            <span>{aube.firstYear + aube.rainMm.length - 1}</span>
          </div>
          <p className="hc-note">{dict.example.chartNote}</p>
          </div>
          <div className="stats">
            <div className="stat"><div className="num">{aube.rainMm.length}</div><div className="lbl">{dict.stats.years}</div></div>
            <div className="stat"><div className="num">{dryYears}</div><div className="lbl">{dict.stats.dry}</div></div>
            <div className="stat"><div className="num">{money(LOSS, locale)}</div><div className="lbl">{dict.stats.loss}</div></div>
            <div className="stat"><div className="num">{money(COST, locale)}</div><div className="lbl">{dict.stats.cost}</div></div>
          </div>
          {/* Page statique hors du routeur Next : un lien simple, pas <Link>. */}
          <a className="btn btn-ghost" href="/secheresse" style={{ marginTop: 26 }}>
            {dict.example.cta} <span className="arr">→</span>
          </a>
        </Reveal>
      </section>
    </Page>
  );
}
