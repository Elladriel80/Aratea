"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from "react";

import type { Dictionary, Locale } from "@/lib/i18n";
import { FIRMS, LAND, YEARS, fill, money, place, received, type Firm } from "@/lib/pool";

type View = { x: number; y: number; w: number };

const RATIO = 124 / 350;
const WORLD: View = { x: -170, y: -73, w: 350 };
// Cadrage de chaque continent, dans l'ordre de `t.regions`.
const REGIONS: View[] = [
  { x: -50, y: -39, w: 135 },
  { x: 32, y: -58, w: 170 },
  { x: -37, y: -67, w: 100 },
  { x: -160, y: -60, w: 145 },
  { x: 95, y: 2, w: 125 },
  { x: -130, y: -14, w: 140 },
];
const CLOSEST = 14;
const BUSIEST = YEARS.reduce((best, y, i) => (y.dry + y.wet > YEARS[best].dry + YEARS[best].wet ? i : best), 0);
const MOST = YEARS[BUSIEST].dry + YEARS[BUSIEST].wet;

function fit(v: View): View {
  const w = Math.min(WORLD.w, Math.max(CLOSEST, v.w));
  const inside = (n: number, from: number, size: number, own: number) => Math.min(from + size - own, Math.max(from, n));
  return { w, x: inside(v.x, WORLD.x, WORLD.w, w), y: inside(v.y, WORLD.y, WORLD.w * RATIO, w * RATIO) };
}
const around = (lon: number, lat: number, w: number) => fit({ w, x: lon - w / 2, y: -lat - (w * RATIO) / 2 });
const box = (v: View) => `${v.x} ${v.y} ${v.w} ${v.w * RATIO}`;
const seen = (f: Firm, v: View) => f.lon >= v.x && f.lon <= v.x + v.w && -f.lat >= v.y && -f.lat <= v.y + v.w * RATIO;

/** Carte des 1 000 entreprises simulées, rejouée année par année sur la pluie mesurée. */
export default function WorldPool({ t, locale }: { t: Dictionary["world"]; locale: Locale }) {
  const [at, setAt] = useState(BUSIEST);
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useState(WORLD);
  const [picked, setPicked] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const shown = useRef(WORLD);
  const drag = useRef<{ x: number; y: number; from: View; moved: boolean } | null>(null);
  const year = YEARS[at];
  const zoomed = view.w < WORLD.w;
  const firm = picked === null ? null : FIRMS[picked];

  useEffect(() => {
    if (!playing) return;
    if (at === YEARS.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setAt(at + 1), 900);
    return () => clearTimeout(timer);
  }, [playing, at]);

  // Glisse vers la vue demandée. Les points gardent la même taille à l'écran.
  useEffect(() => {
    const node = svg.current;
    if (!node) return;
    const from = shown.current;
    const still = drag.current !== null || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const p = still ? 1 : Math.min(1, (now - start) / 450);
      const k = 1 - (1 - p) ** 3;
      const v = { x: from.x + (view.x - from.x) * k, y: from.y + (view.y - from.y) * k, w: from.w + (view.w - from.w) * k };
      shown.current = v;
      node.setAttribute("viewBox", box(v));
      node.style.setProperty("--z", String((v.w / WORLD.w) ** 0.8));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    step(start);
    return () => cancelAnimationFrame(frame);
  }, [view]);

  const zone = useMemo(
    () => (zoomed ? FIRMS.filter((f) => seen(f, view)).sort((a, b) => Number(b.hits[at]) - Number(a.hits[at]) || b.cover - a.cover) : []),
    [zoomed, view, at],
  );

  function toggle() {
    if (!playing && at === YEARS.length - 1) setAt(0);
    setPlaying(!playing);
  }

  function pick(f: Firm) {
    setPicked(f.id);
    setView(around(f.lon, f.lat, Math.min(view.w, 60)));
  }

  function zoom(factor: number) {
    const cx = firm ? firm.lon : view.x + view.w / 2;
    const cy = firm ? -firm.lat : view.y + (view.w * RATIO) / 2;
    setView(around(cx, -cy, view.w * factor));
  }

  function show(v: View) {
    setPicked(null);
    setView(fit(v));
  }

  function onClick(e: MouseEvent<SVGSVGElement>) {
    const moved = drag.current?.moved;
    drag.current = null;
    if (moved) return;
    const r = e.currentTarget.getBoundingClientRect();
    const v = shown.current;
    const unit = v.w / r.width;
    const x = v.x + (e.clientX - r.left) * unit;
    const y = v.y + (e.clientY - r.top) * unit;
    let best: Firm | null = null;
    let near = 22 * unit; // zone de toucher, en pixels
    for (const f of FIRMS) {
      const d = Math.hypot(f.lon - x, -f.lat - y);
      if (d < near) [best, near] = [f, d];
    }
    if (best) pick(best);
    else setView(around(x, -y, Math.min(view.w, 100)));
  }

  function onMove(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current;
    if (!d || !(e.buttons & 1) || d.from.w >= WORLD.w) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    const unit = d.from.w / e.currentTarget.getBoundingClientRect().width;
    setView(fit({ ...d.from, x: d.from.x - dx * unit, y: d.from.y - dy * unit }));
  }

  return (
    <div className="world">
      <div className="hc-head">
        <span className="hc-title">{t.title}</span>
        <span className="hc-legend">
          <span><i className="dry" />{t.dry}</span>
          <span><i />{t.wet}</span>
          <span><i className="calm" />{t.calm}</span>
        </span>
      </div>

      <div className="world-zones" role="group" aria-label={t.zonesLabel}>
        <button type="button" aria-pressed={!zoomed} onClick={() => show(WORLD)}>{t.world}</button>
        {t.regions.map((name, i) => (
          <button type="button" key={name} aria-pressed={view === REGIONS[i]} onClick={() => { setPicked(null); setView(REGIONS[i]); }}>{name}</button>
        ))}
      </div>

      <div className="world-frame">
        <svg
          ref={svg}
          className={zoomed ? "world-map zoomed" : "world-map"}
          viewBox={box(WORLD)}
          role="img"
          aria-label={t.mapLabel}
          onClick={onClick}
          onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, from: view, moved: false }; }}
          onPointerMove={onMove}
        >
          <path d={LAND} transform="scale(.01)" />
          {FIRMS.map((f) => (
            <circle
              key={f.id}
              cx={f.lon}
              cy={-f.lat}
              r={f.hits[at] ? 1.5 : 0.75}
              className={`${f.hits[at] ? (f.kind === 0 ? "dry" : "wet") : ""}${f.id === picked ? " picked" : ""}`}
            />
          ))}
        </svg>
        <div className="world-zoom">
          <button type="button" aria-label={t.zoomIn} onClick={() => zoom(0.5)} disabled={view.w <= CLOSEST}>+</button>
          <button type="button" aria-label={t.zoomOut} onClick={() => zoom(2)} disabled={!zoomed}>−</button>
        </div>
      </div>

      {zoomed && (
        <div className="world-zone">
          <div className="zone-firm">
            {firm ? <FirmCard f={firm} at={at} t={t} locale={locale} /> : <p className="zone-hint">{t.pickHint}</p>}
          </div>
          <div>
            <h3>{fill(t.zoneCount, { n: zone.length, hit: zone.filter((f) => f.hits[at]).length, year: year.year })}</h3>
            <ul className="zone-list">
              {zone.slice(0, 80).map((f) => (
                <li key={f.id}>
                  <button type="button" aria-pressed={f.id === picked} onClick={() => pick(f)}>
                    <i className={f.hits[at] ? (f.kind === 0 ? "dry" : "wet") : ""} />
                    <span>{t.kinds[f.kind]} {place(f, locale)}</span>
                    <b>{gap(f.gaps[at], locale)}</b>
                  </button>
                </li>
              ))}
            </ul>
            {zone.length > 80 && <p className="zone-hint">{t.zoomForMore}</p>}
          </div>
        </div>
      )}

      <div className="world-say">
        <span className="world-year">{year.year}</span>
        <p aria-live={playing ? "off" : "polite"}>
          {fill(t.touched, { n: year.dry + year.wet, dry: year.dry, wet: year.wet })}{" "}
          <strong>{fill(t.paid, { pct: Math.round(year.paid) })}</strong>
        </p>
        <button type="button" className="btn btn-ghost" onClick={toggle}>{playing ? t.pause : t.play}</button>
      </div>

      <div className="world-years" role="group" aria-label={t.yearsLabel}>
        {YEARS.map((y, i) => (
          <button type="button" key={y.year} aria-pressed={i === at} aria-label={`${y.year} : ${y.dry + y.wet}`} onClick={() => { setPlaying(false); setAt(i); }}>
            <span className="bar">
              <i style={{ height: `${(y.wet / MOST) * 100}%` }} />
              <i className="dry" style={{ height: `${(y.dry / MOST) * 100}%` }} />
            </span>
            <span className="yr">{String(y.year).slice(2)}</span>
          </button>
        ))}
      </div>

      {!zoomed && <p className="hc-note">{t.note}</p>}
    </div>
  );
}

const gap = (n: number, locale: Locale) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}${locale === "fr" ? "\u00a0" : ""}%`;

function FirmCard({ f, at, t, locale }: { f: Firm; at: number; t: Dictionary["world"]; locale: Locale }) {
  const y = YEARS[at];
  const g = f.gaps[at];
  const paid = f.dues * YEARS.length;
  return (
    <>
      <h3>{t.kinds[f.kind]} {place(f, locale)}</h3>
      <p>
        {fill(g < 0 ? t.less : t.more, { year: y.year, pct: Math.abs(g) })}{" "}
        <strong>{f.hits[at] ? fill(t.firmHit, { aid: money((f.cover * y.paid) / 100, locale) }) : t.firmCalm}</strong>
      </p>
      <div className="firm-years" role="img" aria-label={fill(t.firmYears, { n: f.hits.filter(Boolean).length })}>
        {f.hits.map((hit, i) => <i key={i} className={`${hit ? (f.kind === 0 ? "dry" : "wet") : ""}${i === at ? " now" : ""}`} />)}
      </div>
      <p className="zone-hint">{fill(t.firmYears, { n: f.hits.filter(Boolean).length })}</p>
      <dl>
        <div><dt>{t.cover}</dt><dd>{money(f.cover, locale)}</dd></div>
        <div><dt>{t.dues}</dt><dd>{money(f.dues, locale)}</dd></div>
        <div><dt>{t.totalPaid}</dt><dd>{money(paid, locale)}</dd></div>
        <div><dt>{t.totalReceived}</dt><dd>{money(received(f), locale)}</dd></div>
      </dl>
    </>
  );
}
