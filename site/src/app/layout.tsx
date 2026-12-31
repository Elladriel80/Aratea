import type { Metadata, Viewport } from "next";
import { home } from "@/lib/home";
import { getLocale } from "@/lib/i18n";
import "./fonts.css";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { titleA, titleB, lede } = home[await getLocale()];
  const title = `Aratea · ${titleA} ${titleB}`;
  return {
    title,
    description: lede,
    metadataBase: new URL("https://aratea.vercel.app"),
    openGraph: { title, description: lede, type: "website" },
    icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
  };
}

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
