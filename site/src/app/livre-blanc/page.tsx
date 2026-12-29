import type { Metadata } from "next";
import Link from "next/link";

import Markdown from "@/components/Markdown";
import Page from "@/components/Page";
import { getDictAndLocale, getLocale } from "@/lib/i18n";
import { whitepaper } from "@/lib/whitepaper";

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = whitepaper[await getLocale()];
  return { title, description, openGraph: { title, description, type: "article" } };
}

export default async function WhitePaperPage() {
  const { dict, locale } = await getDictAndLocale();
  const t = whitepaper[locale];

  return (
    <Page dict={dict} locale={locale}>
      <article className="article">
        <header className="hero sub">
          <Link className="rm-back" href="/projet">← {t.back}</Link>
          <h1 className="h1">{t.title}</h1>
        </header>
        <Markdown text={t.body} />
      </article>
    </Page>
  );
}
