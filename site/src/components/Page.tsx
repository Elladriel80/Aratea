import Link from "next/link";
import type { ReactNode } from "react";

import Nav from "@/components/Nav";
import type { Dictionary, Locale } from "@/lib/i18n";
import { LINKS } from "@/lib/links";

/** Décor, menu et pied de page communs à toutes les pages du site. */
export default function Page({ dict, locale, children }: { dict: Dictionary; locale: Locale; children: ReactNode }) {
  return (
    <>
      <div className="aurora" aria-hidden="true">
        <span className="a1" />
        <span className="a2" />
        <span className="a3" />
      </div>
      <div className="grain" aria-hidden="true" />

      <Nav locale={locale} nav={dict.nav} wallet={dict.wallet} />

      <main className="wrap">
        {children}
        <footer>
          <div className="foot-links">
            <Link href="/roadmap">{dict.footer.roadmap}</Link>
            {locale === "fr" && <a href="/campings-artisans">Campings et artisans</a>}
            <Link href="/hiver">{dict.footer.winter}</Link>
            <a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={LINKS.discord} target="_blank" rel="noopener noreferrer">Discord</a>
            <a href={LINKS.dashboard} target="_blank" rel="noopener noreferrer">Dashboard</a>
            <a href={LINKS.notion[locale]} target="_blank" rel="noopener noreferrer">{dict.footer.whitepaper}</a>
          </div>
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
