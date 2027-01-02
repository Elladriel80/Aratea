import type { Metadata } from "next";

import Page from "@/components/Page";
import { essais } from "@/lib/essais";
import { getDictAndLocale, getLocale } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = essais[await getLocale()];
  return { title: `${t.title} | Aratea`, description: t.description, openGraph: { title: t.title, description: t.description } };
}

export default async function EssaisPage() {
  const { dict, locale } = await getDictAndLocale();
  const t = essais[locale];
  const w = t.words;

  return (
    <Page dict={dict} locale={locale}>
      <header className="hero sub">
        <h1 className="h1">{t.title}</h1>
        <p className="lede">{t.intro}</p>
      </header>

      <section className="sec">
        <h2 className="sec-title">{t.doneTitle}</h2>
        <ol className="tests">
          {t.done.map((e) => (
            <li className="card" key={e.h}>
              <div className="test-head">
                <h3>{e.h}</h3>
                <span className={`test-badge ${e.outcome}`}>{e.badge}</span>
              </div>
              {e.date && <p className="src-note">{e.date}</p>}
              <dl>
                <div><dt>{w.situation}</dt><dd>{e.situation}</dd></div>
                <div><dt>{w.check}</dt><dd>{e.check}</dd></div>
                <div className="main"><dt>{w.result}</dt><dd>{e.result}</dd></div>
                {e.limits && <div><dt>{w.limits}</dt><dd>{e.limits}</dd></div>}
              </dl>
              {e.links && (
                <p className="test-links">
                  {e.links.map((l) => (
                    <a key={l.href} href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l.text}</a>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className="sec">
        <h2 className="sec-title">{t.nextTitle}</h2>
        <ul className="tests-next">
          {t.next.map((e) => (
            <li key={e.situation}>
              <h3>{e.situation}</h3>
              <p><span className="sr-only">{w.willCheck} : </span>{e.check}</p>
              <span className={`test-badge ${e.status}`}>{w[e.status]}</span>
            </li>
          ))}
        </ul>
        <p className="sec-intro tests-last">{t.last}</p>
      </section>
    </Page>
  );
}
