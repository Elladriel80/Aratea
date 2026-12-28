import type { Metadata, Viewport } from "next";
import { Inter, Fraunces, JetBrains_Mono } from "next/font/google";
import { getLocale } from "@/lib/i18n";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  // The size-adjusted Arial fallback can ghost-paint next to Inter and
  // make the last letter of a word look doubled (discordd, statusus).
  adjustFontFallback: false,
});
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  weight: ["400", "500", "600"],
  adjustFontFallback: false,
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Aratea — Le vrai prix du risque climatique",
  description:
    "Combien coûte vraiment une protection contre la sécheresse ? Aratea le calcule à partir de la pluie déjà tombée et publie tout le calcul. Projet de recherche ouvert, sans argent réel.",
  metadataBase: new URL("https://aratea.vercel.app"),
  openGraph: {
    title: "Aratea — Le vrai prix du risque climatique",
    description: "Le prix d'une protection contre la sécheresse, calculé à partir de la pluie mesurée. Projet de recherche ouvert.",
    type: "website",
  },
  icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#0a0e13",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${inter.variable} ${fraunces.variable} ${mono.variable}`}>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
