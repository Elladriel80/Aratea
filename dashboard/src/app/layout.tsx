import type { Metadata } from "next";
import Link from "next/link";

import { LocaleToggle } from "@/components/LocaleToggle";
import { getDictAndLocale } from "@/lib/i18n";

import "./globals.css";

export const metadata: Metadata = {
  title: "Aratea dashboard",
  description: "Aratea: active tracks and on-chain state on the test network",
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { dict, locale } = await getDictAndLocale();

  return (
    <html lang={locale}>
      <body className="min-h-screen bg-bg text-text antialiased">
        <header className="border-b border-border">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 font-mono text-lg font-semibold tracking-tight"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="" width={28} height={28} />
              <span>
                aratea
                <span className="text-muted">.</span>
                <span className="text-accent">dashboard</span>
              </span>
            </Link>
            <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-mono">
              <a
                href="https://aratea.vercel.app"
                target="_blank"
                rel="noreferrer noopener"
                className="hover:text-accent text-muted"
                aria-label="Back to aratea.vercel.app"
              >
                ← site
              </a>
              <Link href="/" className="hover:text-accent">
                {dict.layout.nav.tracks}
              </Link>
              <Link href="/token" className="hover:text-accent">
                {dict.layout.nav.token}
              </Link>
              <Link href="/rounds" className="hover:text-accent">
                {dict.layout.nav.rounds}
              </Link>
              <Link href="/governance" className="hover:text-accent">
                {dict.layout.nav.governance}
              </Link>
              <Link href="/insurance" className="hover:text-accent">
                {dict.layout.nav.insurance}
              </Link>
              <Link href="/predictor" className="hover:text-accent text-muted">
                {dict.layout.nav.predictor}
              </Link>
              <a
                href="https://github.com/Elladriel80/aratea"
                target="_blank"
                rel="noreferrer noopener"
                className="hover:text-accent text-muted"
              >
                {dict.layout.nav.github}
              </a>
              <LocaleToggle current={locale} labels={dict.locale_toggle} />
            </nav>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
        <footer className="border-t border-border mt-12">
          <div className="max-w-5xl mx-auto px-4 py-4 text-xs text-muted font-mono">
            {dict.layout.footer}
          </div>
        </footer>
      </body>
    </html>
  );
}
