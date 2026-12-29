import data from "./world-pool.json";
import type { Locale } from "./i18n";

export type Kind = 0 | 1 | 2; // champ, chantier, camping

export type Firm = {
  id: number;
  lon: number;
  lat: number;
  kind: Kind;
  /** Capital garanti, en dollars. */
  cover: number;
  /** Cotisation annuelle, en dollars. */
  dues: number;
  /** Rang dans `world.regions` du dictionnaire. */
  region: number;
  country: [string, string];
  town: [string, string];
  /** Distance à la ville, en km ; -1 si aucune ville connue dans le pays. */
  km: number;
  /** Pluie habituelle de la saison, en mm (moyenne 1982-2003). */
  normal: number;
  /** Une case par année, 2004 en premier. */
  hits: boolean[];
  /** Écart à la pluie habituelle, en %, une case par année. */
  gaps: number[];
};

type Row = [number, number, Kind, number, number, number, number, number, number, number, number, string, number[]];

export const FIRMS: Firm[] = (data.firms as unknown as Row[]).map((r, id) => ({
  id,
  lon: r[0],
  lat: r[1],
  kind: r[2],
  cover: r[3],
  dues: r[4],
  region: r[5],
  country: data.countries[r[6]] as [string, string],
  town: data.towns[r[7]] as [string, string],
  km: r[8],
  normal: r[10],
  hits: [...r[11]].map((c) => c === "1"),
  gaps: r[12],
}));

export const YEARS = data.years;
export const LAND = data.land;
export const CONTRIBUTION_PCT = data.contributionPct;
export const COLLECTED = data.collected;

/** « d'Oviedo » mais « de Bangalore ». */
export const de = (name: string) => (/^[aeiouyàâäéèêëîïôöùûüœh]/i.test(name) ? `d'${name}` : `de ${name}`);

export function place(f: Firm, locale: Locale): string {
  const i = locale === "fr" ? 0 : 1;
  if (f.km < 0) return f.country[i];
  if (locale === "fr") return `${f.km > 60 ? `à ${f.km} km ${de(f.town[0])}` : `près ${de(f.town[0])}`}, ${f.country[0]}`;
  return `${f.km > 60 ? `${f.km} km from ${f.town[1]}` : `near ${f.town[1]}`}, ${f.country[1]}`;
}

export function money(n: number, locale: Locale): string {
  const s = Math.round(n).toLocaleString(locale === "fr" ? "fr-FR" : "en-GB").replace(/\u202f/g, "\u00a0");
  return locale === "fr" ? `${s}\u00a0$` : `$${s}`;
}

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));

export const received = (f: Firm) => f.hits.reduce((sum, hit, y) => sum + (hit ? (f.cover * YEARS[y].paid) / 100 : 0), 0);

/** Moyennes d'un groupe : cotisation pour 100 $ garantis, et part des années touchées. */
export function averages(kind: Kind, region: number) {
  const group = FIRMS.filter((f) => f.kind === kind && f.region === region);
  const mean = (g: (f: Firm) => number) => group.reduce((s, f) => s + g(f), 0) / group.length;
  return {
    count: group.length,
    rate: mean((f) => f.dues / f.cover),
    hit: mean((f) => f.hits.filter(Boolean).length / f.hits.length),
  };
}
