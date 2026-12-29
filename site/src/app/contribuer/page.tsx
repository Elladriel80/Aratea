import type { Metadata } from "next";

import Page from "@/components/Page";
import ContributorAccount from "@/components/ContributorAccount";
import Reveal from "@/components/Reveal";
import { getDictAndLocale } from "@/lib/i18n";
import { readSession } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "Compte contributeur — Aratea",
  description:
    "Lie ton compte GitHub à ton adresse Ethereum, de façon prouvée, pour devenir éligible au mint des tokens contributeurs.",
};

export default async function ContribuerPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; step?: string }>;
}) {
  const { dict, locale } = await getDictAndLocale();
  const t = dict.account;
  const [session, sp] = await Promise.all([readSession(), searchParams]);

  return (
    <Page dict={dict} locale={locale}>
      {/* CONTRIBUTE */}
      <section className="sec" style={{ paddingBottom: 0 }}>
        <Reveal>
          <div className="band">
            <h1>{dict.contribute.title}</h1>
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
          </div>
        </Reveal>
      </section>

      <header id="account" className="sec">
        <div className="sec-label">{t.eyebrow}</div>
        <h2 className="sec-title">{t.title}</h2>
        <p className="sec-intro">{t.intro}</p>
      </header>

      <section className="sec" style={{ paddingTop: 0 }}>
        <ContributorAccount
          t={t}
          initialLogin={session?.login ?? null}
          initialError={sp?.error ?? null}
        />
      </section>
    </Page>
  );
}
