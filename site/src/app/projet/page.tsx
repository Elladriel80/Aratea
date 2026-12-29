import type { Metadata } from "next";
import Link from "next/link";
import { formatUnits } from "viem";

import Page from "@/components/Page";
import Reveal from "@/components/Reveal";
import { publicClient } from "@/lib/chain";
import { augPocTokenAbi, isDeployed, tokenAddress } from "@/lib/contracts";
import { formatInt } from "@/lib/format";
import { getDictAndLocale } from "@/lib/i18n";
import { LINKS } from "@/lib/links";

export const metadata: Metadata = {
  title: "Le projet | Aratea",
  description: "Pourquoi Aratea construit une mutuelle climatique internationale, où en est le projet et ce qui reste à faire.",
};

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

export default async function ProjectPage() {
  const { dict, locale } = await getDictAndLocale();
  const onchain = await readOnChain();

  return (
    <Page dict={dict} locale={locale}>
      <header className="hero sub">
        <h1 className="h1">{dict.projectPage.title}</h1>
        <p className="lede">{dict.projectPage.intro}</p>
      </header>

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

      {/* STATUS */}
      <section id="status" className="sec">
        <Reveal>
          <div className="sec-label">{dict.status.label}</div>
          <h2 className="sec-title">{dict.status.title}</h2>
          <div className="grid grid-2">
            <div className="card"><span className="tag build">{dict.status.worldTag}</span><h3>{dict.status.worldH}</h3><p>{dict.status.worldP}</p></div>
            <div className="card"><span className="tag live">{dict.status.priceTag}</span><h3>{dict.status.priceH}</h3><p>{dict.status.priceP}</p></div>
            <div className="card"><span className="tag wip">{dict.status.usTag}</span><h3>{dict.status.usH}</h3><p>{dict.status.usP}</p></div>
            <div className="card"><span className="tag build">{dict.status.demoTag}</span><h3>{dict.status.demoH}</h3><p>{dict.status.demoP}</p></div>
          </div>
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
    </Page>
  );
}
