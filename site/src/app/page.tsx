import { formatUnits } from "viem";
import Link from "next/link";

import Nav from "@/components/Nav";
import Reveal from "@/components/Reveal";
import { getDictAndLocale } from "@/lib/i18n";
import { publicClient } from "@/lib/chain";
import { tokenAddress, augPocTokenAbi, isDeployed } from "@/lib/contracts";
import { LINKS } from "@/lib/links";
import { formatInt } from "@/lib/format";
import aube from "@/lib/aube-rain.json";

// Exemple de /secheresse, par hectare : 1,4 t perdue à 180 €, et le prix pour couvrir cette perte.
const LOSS = 252;
const COST = 84;

type OnChain = { supply: bigint; decimals: number; paused: boolean };

async function readOnChain(): Promise<OnChain | null> {
  if (!isDeployed()) return null;
  try {
    const [supply, decimals, paused] = await Promise.all([
      publicClient.readContract({ address: tokenAddress, abi: augPocTokenAbi, functionName: "totalSupply" }),
      publicClient.readContract({ address: tokenAddress, abi: augPocTokenAbi, functionName: "decimals" }),
      publicClient.readContract({ address: tokenAddress, abi: augPocTokenAbi, functionName: "paused" }),
    ]);
    return { supply: supply as bigint, decimals: Number(decimals), paused: paused as boolean };
  } catch {
    return null;
  }
}

export default async function Home() {
  const { dict, locale } = await getDictAndLocale();
  const onchain = await readOnChain();
  const wettest = Math.max(...aube.rainMm);
  const euro = (n: number) => (locale === "fr" ? `${n} €` : `€${n}`);
  const dryYears = aube.rainMm.filter((mm) => mm < aube.dryBelowMm).length;

  const linkItems = [
    { lk: "community", v: dict.links.community, href: LINKS.discord, ext: true },
    { lk: "code", v: dict.links.code, href: LINKS.github, ext: true },
    { lk: "state", v: dict.links.state, href: LINKS.dashboard, ext: true },
    { lk: "trajectory", v: dict.links.trajectory, href: "/roadmap", ext: false },
    { lk: "whitepaper", v: dict.links.whitepaper, href: LINKS.notion[locale], ext: true },
  ];

  return (
    <>
      <div className="aurora" aria-hidden="true">
        <span className="a1" />
        <span className="a2" />
        <span className="a3" />
      </div>
      <div className="grain" aria-hidden="true" />

      <Nav locale={locale} nav={dict.nav} wallet={dict.wallet} />
      <span id="top" />

      <main className="wrap">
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
          <Reveal delay={180} className="cta-row">
            {/* Page statique hors du routeur Next : un lien simple, pas <Link>. */}
            <a className="btn btn-primary" href="/secheresse">
              {dict.hero.ctaDrought} <span className="arr">→</span>
            </a>
            <a className="btn btn-ghost" href={LINKS.github} target="_blank" rel="noopener noreferrer">
              {dict.hero.ctaCode}
            </a>
            <a className="btn btn-ghost" href={LINKS.dashboard} target="_blank" rel="noopener noreferrer">
              {dict.hero.ctaDashboard}
            </a>
          </Reveal>

          <Reveal delay={240} className="hero-chart">
            <div className="hc-head">
              <span className="hc-title">{dict.hero.chartTitle}</span>
              <span className="hc-legend">
                <span><i className="dry" />{dict.hero.chartDry}</span>
                <span><i />{dict.hero.chartOther}</span>
              </span>
            </div>
            <div className="rain" role="img" aria-label={`${dict.hero.chartTitle}. ${dict.hero.chartNote}`}>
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
            <p className="hc-note">{dict.hero.chartNote}</p>
          </Reveal>
        </header>

        {/* APPROACH */}
        <section id="approach" className="sec">
          <Reveal>
            <div className="sec-label">{dict.approach.label}</div>
            <h2 className="sec-title">{dict.approach.title}</h2>
            <p className="sec-intro">{dict.approach.intro}</p>
            <div className="pillars">
              <div className="pillar"><div className="step">01</div><h3>{dict.approach.p1H}</h3><p>{dict.approach.p1P}</p></div>
              <div className="pillar"><div className="step">02</div><h3>{dict.approach.p2H}<span className="badge">{dict.approach.demo}</span></h3><p>{dict.approach.p2P}</p></div>
              <div className="pillar"><div className="step">03</div><h3>{dict.approach.p3H}<span className="badge">{dict.approach.soon}</span></h3><p>{dict.approach.p3P}</p></div>
            </div>
            <div className="stats">
              <div className="stat"><div className="num">{aube.rainMm.length}</div><div className="lbl">{dict.stats.years}</div></div>
              <div className="stat"><div className="num">{dryYears}</div><div className="lbl">{dict.stats.dry}</div></div>
              <div className="stat"><div className="num">{euro(LOSS)}</div><div className="lbl">{dict.stats.loss}</div></div>
              <div className="stat"><div className="num">{euro(COST)}</div><div className="lbl">{dict.stats.cost}</div></div>
            </div>
          </Reveal>
        </section>

        {/* MISSION */}
        <section id="mission" className="sec">
          <Reveal>
            <div className="sec-label">{dict.mission.label}</div>
            <h2 className="sec-title">{dict.mission.title}</h2>
            <div className="prose-block">
              <p className="lead">{dict.mission.lead}</p>
              <p>{dict.mission.p1}</p>
              <p>{dict.mission.p2}</p>
            </div>
            <div className="principles">
              {dict.mission.principles.map((p, i) => (
                <div className="principle" key={i}>
                  <h4>{p.h}</h4>
                  <p>{p.d}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* CONTEXT */}
        <section id="context" className="sec">
          <Reveal>
            <div className="sec-label">{dict.context.label}</div>
            <h2 className="sec-title">{dict.context.title}</h2>
            <p className="sec-intro">{dict.context.intro}</p>
            <div className="figures">
              {dict.context.figures.map((f, i) => (
                <div className="figure" key={i}>
                  <div className="fig-num">{f.value}</div>
                  <div className="fig-lbl">{f.label}</div>
                </div>
              ))}
            </div>
            <p className="src-note">{dict.context.source}</p>
          </Reveal>
        </section>

        {/* WHY DECENTRALIZED */}
        <section id="why" className="sec">
          <Reveal>
            <div className="sec-label">{dict.why.label}</div>
            <h2 className="sec-title">{dict.why.title}</h2>
            <div className="principles">
              {dict.why.points.map((p, i) => (
                <div className="principle" key={i}>
                  <h4>{p.h}</h4>
                  <p>{p.d}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* STATUS */}
        <section id="status" className="sec">
          <Reveal>
            <div className="sec-label">{dict.status.label}</div>
            <h2 className="sec-title">{dict.status.title}</h2>
            <div className="grid grid-3">
              <div className="card"><span className="tag live">{dict.status.priceTag}</span><h3>{dict.status.priceH}</h3><p>{dict.status.priceP}</p></div>
              <div className="card"><span className="tag wip">{dict.status.usTag}</span><h3>{dict.status.usH}</h3><p>{dict.status.usP}</p></div>
              <div className="card"><span className="tag build">{dict.status.demoTag}</span><h3>{dict.status.demoH}</h3><p>{dict.status.demoP}</p></div>
            </div>
          </Reveal>
        </section>

        {/* LIVE DATA */}
        <section id="live" className="sec">
          <Reveal>
            <div className="sec-label">{dict.live.label}</div>
            <h2 className="sec-title">{dict.live.title}</h2>
            <div className="live-grid">
              <div className="live-card">
                <div className="lc-head">
                  <span className="lc-title">{dict.live.seasonCard}</span>
                  <span className="tag wip">{dict.live.seasonTag}</span>
                </div>
                <div className="kv"><span className="k">{dict.live.zone}</span><span className="v small">{dict.live.zoneV}</span></div>
                <div className="kv"><span className="k">{dict.live.period}</span><span className="v small">{dict.live.periodV}</span></div>
                <div className="kv"><span className="k">{dict.live.subs}</span><span className="v small">{dict.live.subsV}</span></div>
                <div className="kv"><span className="k">{dict.live.settle}</span><span className="v small">{dict.live.settleV}</span></div>
              </div>

              <div className="live-card">
                <div className="lc-head">
                  <span className="lc-title">{dict.live.onchainCard}</span>
                  <span className={onchain ? "tag live" : "tag build"}>testnet</span>
                </div>
                {onchain ? (
                  <>
                    <div className="kv"><span className="k">{dict.live.supply}</span><span className="v">{formatInt(Number(formatUnits(onchain.supply, onchain.decimals)), locale)}</span></div>
                    <div className="kv"><span className="k">{dict.live.state}</span><span className="v small">{onchain.paused ? dict.live.paused : dict.live.active}</span></div>
                    <div className="kv"><span className="k">{dict.live.network}</span><span className="v small">{dict.live.networkV}</span></div>
                  </>
                ) : (
                  <p className="live-empty">{dict.live.notDeployed}</p>
                )}
              </div>
            </div>
            <p className="live-foot">
              {dict.live.source}{" "}
              <a href={LINKS.dashboard} target="_blank" rel="noopener noreferrer">dashboard</a>
            </p>
          </Reveal>
        </section>

        {/* ROADMAP */}
        <section id="roadmap" className="sec">
          <Reveal>
            <div className="sec-label">{dict.roadmap.label}</div>
            <h2 className="sec-title">{dict.roadmap.title}</h2>
            <div className="timeline">
              {dict.roadmapPage.phases.filter((p) => p.current).map((p) => (
                <div key={p.when} className="phase is-current"><div className="when">{p.when}</div><div className="what"><h4>{p.h}<span className="pill">{p.tag}</span></h4><p>{p.items[0]}</p></div></div>
              ))}
            </div>
            <Link className="btn btn-ghost" href="/roadmap" style={{ marginTop: 26 }}>
              {dict.roadmap.cta} <span className="arr">→</span>
            </Link>
          </Reveal>
        </section>

        {/* FAQ */}
        <section id="faq" className="sec">
          <Reveal>
            <div className="sec-label">{dict.faq.label}</div>
            <h2 className="sec-title">{dict.faq.title}</h2>
            <div className="faq">
              {dict.faq.items.map((it, i) => (
                <details className="qa" key={i}>
                  <summary>{it.q}</summary>
                  <p>{it.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </section>

        {/* CONTRIBUTE */}
        <section id="contribute" className="sec">
          <Reveal>
            <div className="band">
              <h2>{dict.contribute.title}</h2>
              <p>{dict.contribute.intro}</p>
              <div className="roles-title">{dict.contribute.rolesTitle}</div>
              <div className="roles">
                {dict.contribute.roles.map((r, i) => (
                  <div className="role" key={i}>
                    <h4>{r.h}</h4>
                    <p>{r.d}</p>
                  </div>
                ))}
              </div>
              <p className="closing">{dict.contribute.closing}</p>
              <div className="band-cta">
                <Link className="btn btn-primary band-account" href="/contribuer">{dict.contribute.account} <span className="arr">→</span></Link>
              </div>
            </div>
            <div className="links">
              {linkItems.map((l) => (
                <a key={l.lk} className="link-card" href={l.href} {...(l.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <span className="lk">{`// ${l.lk}`}</span>
                  <span className="lv">{l.v}</span>
                </a>
              ))}
            </div>
          </Reveal>
        </section>

        <footer>
          <div className="foot-grid">
            <p className="foot-note">{dict.footer.note}</p>
            <div className="foot-meta">
              <div>© 2026 Aratea</div>
              <div>{dict.footer.meta}</div>
              <div>{dict.footer.updated} 2026-12-28</div>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
