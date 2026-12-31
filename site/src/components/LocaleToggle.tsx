"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Locale } from "@/lib/i18n";

/** `single` : un seul bouton, qui porte le nom de l'autre langue. */
export default function LocaleToggle({ locale, single = false }: { locale: Locale; single?: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function set(next: Locale) {
    if (next === locale) return;
    document.cookie = `aratea-locale=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    startTransition(() => router.refresh());
  }

  if (single) {
    const next = locale === "fr" ? "en" : "fr";
    return (
      <button type="button" className="lang" lang={next} disabled={pending} onClick={() => set(next)}>
        {next === "fr" ? "Français" : "English"}
      </button>
    );
  }

  return (
    <div className="lang-toggle" role="group" aria-label="Language" data-pending={pending}>
      <button type="button" className={locale === "fr" ? "active" : ""} onClick={() => set("fr")} aria-pressed={locale === "fr"}>
        FR
      </button>
      <button type="button" className={locale === "en" ? "active" : ""} onClick={() => set("en")} aria-pressed={locale === "en"}>
        EN
      </button>
    </div>
  );
}
