"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import type { HomeText } from "@/lib/home";

type Words = HomeText["words"];
export type SchemaId = keyof HomeText["schemas"];

/** Un point qui suit un chemin pendant une étape, avec un décalage de départ entre 0 et 1. */
type Flow = { d: string; step: number; color: string; shift: number };

const C = { teal: "#5eead4", sky: "#56b6f7", violet: "#a78bfa", amber: "#fbbf24", red: "#fb7185", grey: "#8496a8", line: "rgba(255,255,255,.2)", box: "#1c2937", fund: "#0d2a35" };
const STEP_MS = 4200;
const LAP_MS = 1700;

const show = (on: boolean) => ({ opacity: on ? 1 : 0 });
const spread = (n: number) => Array.from({ length: n }, (_, i) => i / n);

// Douze entreprises en cercle autour du fonds. Coordonnées arrondies : le serveur et le navigateur doivent écrire les mêmes.
const round = (n: number) => Math.round(n * 10) / 10;
const FIRMS = Array.from({ length: 12 }, (_, i) => {
  const a = ((i * 30 - 75) * Math.PI) / 180;
  return { x: round(200 + 150 * Math.cos(a)), y: round(150 + 118 * Math.sin(a)) };
});
const HIT = [0, 1, 2];
const edge = (p: { x: number; y: number }) => `${round(200 + (p.x - 200) * 0.3)} ${round(150 + (p.y - 150) * 0.38)}`;

const FLOWS: Record<SchemaId, Flow[]> = {
  region: [
    ...FIRMS.map((p, i) => ({ d: `M${p.x} ${p.y}L${edge(p)}`, step: 0, color: C.teal, shift: i * 0.08 })),
    ...HIT.flatMap((i) => spread(3).map((shift) => ({ d: `M${edge(FIRMS[i])}L${FIRMS[i].x} ${FIRMS[i].y}`, step: 2, color: C.amber, shift }))),
  ],
  flows: [
    ...spread(4).map((shift) => ({ d: "M95 52V112H150", step: 0, color: C.teal, shift })),
    ...spread(3).map((shift) => ({ d: "M305 52V112H250", step: 1, color: C.violet, shift })),
    ...spread(4).map((shift) => ({ d: "M165 178V206H95V222", step: 2, color: C.amber, shift })),
    ...spread(3).map((shift) => ({ d: "M235 178V206H315V222", step: 3, color: C.violet, shift })),
  ],
  vote: [],
  payment: [],
};

function Region({ step, w }: { step: number; w: Words }) {
  const hit = step === 1 || step === 2;
  return (
    <>
      {FIRMS.map((p, i) => <path key={i} d={`M${p.x} ${p.y}L200 150`} stroke={C.line} />)}
      <ellipse className="t" cx="300" cy="88" rx="86" ry="76" fill={C.red} style={{ opacity: hit ? 0.16 : 0 }} />
      <circle cx="200" cy="150" r="42" fill={C.fund} stroke={C.teal} strokeWidth="2" />
      <circle className="t" cx="200" cy="150" r="34" fill={C.teal} style={{ opacity: [0.35, 0.6, 0.3, 0.45][step] }} />
      <text className="m" x="200" y="155">{w.fund}</text>
      {FIRMS.map((p, i) => <circle className="t" key={i} cx={p.x} cy={p.y} r="11" style={{ fill: hit && HIT.includes(i) ? C.red : C.sky }} />)}
      <text className="t m" x="318" y="8" style={show(hit)}>{w.region}</text>
    </>
  );
}

function Box({ x, y, width, label, color }: { x: number; y: number; width: number; label: string; color: string }) {
  return (
    <>
      <rect x={x} y={y} width={width} height="40" rx="10" fill={C.box} stroke={color} />
      <text className="m" x={x + width / 2} y={y + 25}>{label}</text>
    </>
  );
}

function Flows({ step, w }: { step: number; w: Words }) {
  const level = [46, 76, 34, 16, 3][step];
  return (
    <>
      <path d="M95 52V112H150M305 52V112H250M165 178V206H95V222M235 178V206H315V222" fill="none" stroke={C.line} strokeWidth="2" />
      <Box x={30} y={12} width={130} label={w.members} color={C.teal} />
      <Box x={240} y={12} width={130} label={w.lenders} color={C.violet} />
      <rect x="150" y="82" width="100" height="96" rx="12" fill={C.fund} stroke={C.teal} strokeWidth="2" />
      <rect className="t" x="154" width="92" rx="8" fill={C.teal} opacity=".4" style={{ y: `${174 - level}px`, height: `${level}px` }} />
      <text className="m" x="200" y="135">{w.fund}</text>
      <g className="t" style={show(step !== 4)}>
        <Box x={20} y={222} width={150} label={w.hit} color={C.amber} />
        <Box x={250} y={222} width={130} label={w.lenders} color={C.violet} />
      </g>
      <g className="t" style={show(step === 4)}>
        {[52, 162, 272].map((x) => (
          <g key={x}>
            <rect x={x} y="222" width="76" height="14" rx="4" fill="none" stroke={C.line} />
            <rect x={x} y="222" width="49" height="14" rx="4" fill={C.amber} />
            <text className="m d" x={x + 38} y="254">{w.paid}</text>
          </g>
        ))}
        <text className="m" x="200" y="284">{w.same}</text>
      </g>
    </>
  );
}

function Vote({ step, w }: { step: number; w: Words }) {
  const colors = [C.teal, C.violet, C.amber];
  const voices = [[34, 20, 10], [14, 44, 12], [20, 6, 46], [26, 12, 14]];
  const counted = step > 1;
  return (
    <>
      <rect x="50" y="14" width="300" height="58" rx="12" fill={C.box} stroke={C.sky} />
      <text className="d" x="68" y="37">{w.proposal}</text>
      <text x="68" y="58">{w.setting}</text>
      <g className="t" style={show(step === 3)}>
        <rect x="309" y="40" width="24" height="19" rx="4" fill={C.teal} />
        <path d="M314 40v-6a7 7 0 0 1 14 0v6" fill="none" stroke={C.teal} strokeWidth="3" />
      </g>
      <g className="t" style={show(step === 0)}>
        {[60, 130, 200, 270, 340].map((x) => (
          <g key={x} fill={C.sky}>
            <circle cx={x} cy="150" r="11" />
            <path d={`M${x - 19} 192a19 19 0 0 1 38 0z`} />
          </g>
        ))}
        <text className="m" x="200" y="222">{w.members}</text>
      </g>
      <g className="t" style={show(step === 1)}>
        {voices.map((v, i) => v.map((n, k) => (
          <rect key={`${i}${k}`} x={30 + i * 60} y={206 - v.slice(0, k + 1).reduce((a, b) => a + b)} width="36" height={n - 2} rx="3" fill={colors[k]} />
        )))}
        <path d="M24 208H252" stroke={C.line} />
        {[w.contr, w.cap, w.time].map((label, i) => (
          <g key={label}>
            <rect x="268" y={122 + i * 28} width="12" height="12" rx="3" fill={colors[i]} />
            <text className="d" x="286" y={133 + i * 28}>{label}</text>
          </g>
        ))}
      </g>
      <g className="t" style={show(counted)}>
        {[{ label: w.yes, color: C.teal, width: 204 }, { label: w.no, color: C.grey, width: 96 }].map((v, i) => (
          <g key={v.label}>
            <text x="50" y={122 + i * 52}>{v.label}</text>
            <rect x="50" y={130 + i * 52} width="300" height="16" rx="5" fill={C.box} />
            <rect className="t" x="50" y={130 + i * 52} height="16" rx="5" fill={v.color} style={{ width: counted ? `${v.width}px` : "0px" }} />
          </g>
        ))}
      </g>
      <text className="t m" x="200" y="262" style={show(step === 3)}>{w.locked}</text>
    </>
  );
}

function Payment({ step, w }: { step: number; w: Words }) {
  return (
    <>
      <path d="M40 24V232H372" fill="none" stroke={C.line} strokeWidth="2" />
      <path d="M40 232L250 62" stroke={C.grey} strokeWidth="2" strokeDasharray="5 6" />
      <text className="e d" x="240" y="52">{w.normal}</text>
      <path d="M40 232L250 122" stroke={C.amber} strokeWidth="2" />
      <text x="258" y="120" style={{ fill: C.amber }}>{w.thr}</text>
      <path className="measure" d="M40 232L70 206L96 198L122 176L150 172L182 168L214 166L250 164" fill="none" stroke={C.sky} strokeWidth="4"
        strokeLinejoin="round" strokeLinecap="round" pathLength={100} strokeDasharray="100" style={{ strokeDashoffset: step === 0 ? 36 : 0 }} />
      <text className="t" x="258" y="168" style={{ fill: C.sky, ...show(step > 0) }}>{w.meas}</text>
      <circle className="t" cx="188" cy="168" r="10" fill="none" stroke={C.red} strokeWidth="3" style={show(step > 0)} />
      <g className="t" style={show(step > 1)}>
        <rect x="256" y="186" width="116" height="34" rx="8" fill={C.box} stroke={C.violet} />
        <text className="m" x="314" y="208">{w.review}</text>
      </g>
      <g className="t" style={show(step > 2)}>
        <rect x="180" y="244" width="192" height="40" rx="10" fill={C.teal} />
        <text className="m" x="276" y="269" style={{ fill: "#042521", fontWeight: 600 }}>{w.pay}</text>
      </g>
      <text className="d" x="40" y="254">{w.start}</text>
    </>
  );
}

const DRAW: Record<SchemaId, (p: { step: number; w: Words }) => ReactNode> = { region: Region, flows: Flows, vote: Vote, payment: Payment };

/** Schéma animé : il avance seul quand il est à l'écran, et s'arrête au bouton ou si l'appareil demande moins de mouvement. */
export default function Schema({ id, text, words }: { id: SchemaId; text: { title: string; steps: string[] }; words: Words }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const dots = useRef<(SVGCircleElement | null)[]>([]);
  const elapsed = useRef(0);
  const flows = FLOWS[id];
  const count = text.steps.length;
  const Draw = DRAW[id];

  const place = useCallback((lap: number) => {
    flows.forEach((f, i) => {
      const path = paths.current[i];
      if (f.step !== step || !path) return;
      const p = path.getPointAtLength(((lap + f.shift) % 1) * path.getTotalLength());
      dots.current[i]?.setAttribute("cx", String(p.x));
      dots.current[i]?.setAttribute("cy", String(p.y));
    });
  }, [flows, step]);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const watcher = new IntersectionObserver((entries) => setVisible(entries[0].isIntersecting), { threshold: 0.35 });
    if (figure.current) watcher.observe(figure.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) {
      place(elapsed.current ? (elapsed.current / LAP_MS) % 1 : 0.5);
      return;
    }
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      // Au plus 60 ms par image : l'étape reprend où elle en était quand l'onglet revient.
      elapsed.current += Math.min(60, Math.max(0, now - last));
      last = now;
      if (elapsed.current > STEP_MS) {
        elapsed.current = 0;
        setStep((s) => (s + 1) % count);
        return;
      }
      place((elapsed.current / LAP_MS) % 1);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, place, count]);

  function go(i: number) {
    elapsed.current = 0;
    setPlaying(false);
    setStep(i);
  }

  return (
    <figure ref={figure}>
      <h3>{text.title}</h3>
      <svg viewBox="0 -8 400 308" role="img" aria-label={text.title}>
        <Draw step={step} w={words} />
        {flows.map((f, i) => (
          <g key={i}>
            <path ref={(el) => { paths.current[i] = el; }} d={f.d} fill="none" />
            <circle ref={(el) => { dots.current[i] = el; }} r="5" fill={f.color} style={show(f.step === step)} />
          </g>
        ))}
      </svg>
      <figcaption>{text.steps[step]}</figcaption>
      <div className="ctl">
        <button type="button" className="pp" onClick={() => setPlaying(!playing)}>{playing ? words.pause : words.play}</button>
        {text.steps.map((label, i) => (
          <button type="button" key={label} aria-label={`${words.step} ${i + 1}`} aria-current={i === step ? "step" : undefined} onClick={() => go(i)}><i /></button>
        ))}
        <small>{words.illu}</small>
      </div>
    </figure>
  );
}
