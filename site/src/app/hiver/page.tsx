import type { Metadata } from "next";

import Page from "@/components/Page";
import { getDictAndLocale, getLocale } from "@/lib/i18n";
import { LINKS } from "@/lib/links";
import { FOUND, TESTED, winter } from "@/lib/winter";

export async function generateMetadata(): Promise<Metadata> {
  const t = winter[await getLocale()];
  return { title: `${t.title} | Aratea`, description: t.description, openGraph: { title: t.title, description: t.description, type: "article" } };
}

function Winters({ label, series, chart }: { label: string; series: { first: number; ok: string }[]; chart: (typeof winter)["fr"]["chart"] }) {
  const cells = series.flatMap((s) => [...s.ok].map((c, i) => ({ year: s.first + i, ok: c === "1" })));
  const n = cells.filter((c) => c.ok).length;
  return (
    <div className="winters">
      <div className="winters-head">
        <span>{label}</span>
        <strong>{chart.score.replace("{n}", String(n)).replace("{total}", String(cells.length))}</strong>
      </div>
      <ul>
        {cells.map((c) => (
          <li key={c.year} className={c.ok ? "ok" : undefined}>
            {c.year}<span className="sr-only">, {c.ok ? chart.right : chart.wrong}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function WinterPage() {
  const { dict, locale } = await getDictAndLocale();
  const t = winter[locale];

  return (
    <Page dict={dict} locale={locale}>
      <article className="article">
        <header className="hero sub">
          <p className="src-note">{t.date} · Aratea</p>
          <h1 className="h1">{t.title}</h1>
          <p className="lede">{t.lead}</p>
        </header>

        <figure>
          <h2>{t.chart.title}</h2>
          <p className="winters-key"><i className="ok" /> {t.chart.right} <i /> {t.chart.wrong}</p>
          <Winters label={t.chart.found} series={[FOUND]} chart={t.chart} />
          <Winters label={t.chart.tested} series={TESTED} chart={t.chart} />
          <figcaption className="src-note">{t.chart.caption}</figcaption>
        </figure>

        {t.parts.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.p?.map((p) => <p key={p}>{p}</p>)}
            {s.list && <ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
            {s.after && <p>{s.after}</p>}
          </section>
        ))}

        <section>
          <h2>{t.changed.h}</h2>
          <ul>{t.changed.items.map((i) => <li key={i.b}><strong>{i.b}</strong> {i.d}</li>)}</ul>
        </section>

        <section>
          <h2>{t.check.h}</h2>
          <p>{t.check.before}</p>
          <ul>{t.check.links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.text}</a></li>)}</ul>
          <p>{t.check.after}</p>
          <p>
            {t.check.error}{" "}
            <a href={`${LINKS.github}/issues`} target="_blank" rel="noopener noreferrer">{t.check.errorLink}</a>
            {". "}{t.check.errorAfter}
          </p>
          <p><em>{t.note}</em></p>
        </section>
      </article>
    </Page>
  );
}
