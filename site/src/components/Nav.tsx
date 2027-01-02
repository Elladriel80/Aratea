"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import LocaleToggle from "./LocaleToggle";
import WalletButton from "./WalletButton";
import type { Dictionary, Locale } from "@/lib/i18n";

export default function Nav({
  locale,
  nav,
  wallet,
}: {
  locale: Locale;
  nav: Dictionary["nav"];
  wallet: Dictionary["wallet"];
}) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const link = (href: string, label: string) => (
    <Link href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
  );

  return (
    <nav className={scrolled ? "nav nav-scrolled" : "nav"}>
      <Link className="brand" href="/" aria-label={`Aratea, ${nav.home}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mark" src="/logo.svg" alt="" width={30} height={30} />
        <span className="name">Aratea</span>
      </Link>
      <div className="nav-links">
        {link("/", nav.home)}
        {link("/simulation", nav.simulation)}
        {link("/essais", nav.tests)}
        {link("/projet", nav.project)}
        {link("/contribuer", nav.contribute)}
      </div>
      <div className="nav-right">
        {path === "/contribuer" && <WalletButton labels={wallet} />}
        <LocaleToggle locale={locale} />
      </div>
    </nav>
  );
}
