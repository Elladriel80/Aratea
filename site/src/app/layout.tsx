import type { Metadata, Viewport } from "next";
import { getLocale } from "@/lib/i18n";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aratea : s'entraider face au climat, partout dans le monde",
  description:
    "Une caisse commune mondiale face à la sécheresse et aux excès de pluie, testée avec 1 000 entreprises simulées et de la vraie pluie. Projet de recherche ouvert, sans argent réel.",
  metadataBase: new URL("https://aratea.vercel.app"),
  openGraph: {
    title: "Aratea : s'entraider face au climat, partout dans le monde",
    description: "Une caisse commune mondiale, testée avec 1 000 entreprises simulées et de la vraie pluie. Projet de recherche ouvert.",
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
    <html lang={locale}>
      <head>
        <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
