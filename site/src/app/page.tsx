import Link from "next/link";

import LocaleToggle from "@/components/LocaleToggle";
import Schema, { type SchemaId } from "@/components/Schema";
import { home } from "@/lib/home";
import { getLocale } from "@/lib/i18n";
import { LINKS } from "@/lib/links";
import "./home.css";

export default async function Home() {
  const locale = await getLocale();
  const t = home[locale];
  const schema = (id: SchemaId) => <Schema key={`${id}-${locale}`} id={id} text={t.schemas[id]} words={t.words} />;

  return (
    <div className="home">
      <div className="w">
        <nav>
          <div className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" width={32} height={32} />
            Aratea
          </div>
          <LocaleToggle locale={locale} single />
        </nav>

        <main>
          {/* 1. L'entrée */}
          <header className="hero duo">
            <div>
              <p className="eye">{t.eyebrow}</p>
              <h1>{t.titleA} <span>{t.titleB}</span></h1>
              <p className="lede">{t.lede}</p>
              <a className="cta" href="#join">{t.cta}</a>
            </div>
            {schema("region")}
          </header>

          {/* 2. Pour qui, contre quoi */}
          <section>
            <p className="q">{t.who.question}</p>
            <h2>{t.who.title}</h2>
            <p className="p">{t.who.p}</p>
            <div className="two">
              {[t.who.today, t.who.next].map((x) => <div key={x.h}><b>{x.h}</b><span>{x.p}</span></div>)}
            </div>
            <p className="n">{t.who.note}</p>
          </section>

          {/* 3. Comment l'argent entre et sort */}
          <section className="duo">
            <div>
              <p className="q">{t.money.question}</p>
              <h2>{t.money.title}</h2>
              <p className="p">{t.money.p}</p>
              <div className="rules">
                {t.money.rules.map((r) => <p key={r.h}><b>{r.h}</b>{r.p}</p>)}
              </div>
            </div>
            {schema("flows")}
          </section>

          {/* 4. La DAO */}
          <section>
            <p className="q">{t.dao.question}</p>
            <h2 className="wide">{t.dao.title}</h2>
            <p className="p">{t.dao.p}</p>
            <div className="who">
              {t.dao.columns.map((c, i) => (
                <div className={"abc"[i]} key={c.h}>
                  <h3>{c.h}</h3>
                  <ul>{c.items.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              ))}
            </div>
            <div className="weight">
              {schema("vote")}
              <div>
                <h3>{t.dao.weights.h}</h3>
                <p className="p">{t.dao.weights.p}</p>
              </div>
            </div>
          </section>

          {/* 5. La différence avec une assurance */}
          <section>
            <p className="q">{t.insurance.question}</p>
            <h2>{t.insurance.title}</h2>
            <table>
              <thead>
                <tr><td />{t.insurance.columns.map((c) => <th scope="col" key={c}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {t.insurance.rows.map(([label, ...cells]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {cells.map((c, i) => <td data-h={t.insurance.columns[i]} key={c}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="duo after">
              <p className="p">{t.insurance.note}</p>
              {schema("payment")}
            </div>
          </section>

          {/* 6. Farm for Real, l'outil de simulation */}
          <section className="ffr">
            <div>
              <p className="q">{t.game.question}</p>
              <h2>{t.game.title}</h2>
              <p className="p">{t.game.p}</p>
              <button type="button" className="off" disabled>{t.game.button}</button>
            </div>
            <div>
              <h3>{t.game.learn.h}</h3>
              <ul>{t.game.learn.items.map((x) => <li key={x}>{x}</li>)}</ul>
              <p className="n">{t.game.note}</p>
            </div>
          </section>

          {/* 7. Les étapes et la participation */}
          <section id="join">
            <p className="q">{t.stages.question}</p>
            <h2>{t.stages.title}</h2>
            <ol className="steps">
              {t.stages.steps.map((s) => <li key={s.h}><small>{s.when}</small><h3>{s.h}</h3><p>{s.p}</p>{s.link && <Link href="/essais">{s.link}</Link>}</li>)}
            </ol>
            <p className="fin">{t.stages.call}</p>
            <a className="cta" href={LINKS.discord} target="_blank" rel="noopener noreferrer">{t.cta}</a>
          </section>
        </main>

        <footer>Aratea · {t.eyebrow}</footer>
      </div>
    </div>
  );
}
