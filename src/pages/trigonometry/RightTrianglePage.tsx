/**
 * @file RightTrianglePage.tsx
 * @description `/trigonometry/right-triangle` — SOHCAHTOA solver.
 *
 * User enters any two of { a, b, c, A, B } where:
 *   - a is the side opposite angle A
 *   - b is the side opposite angle B
 *   - c is the hypotenuse
 *   - angles are in degrees, C is always 90°
 *
 * If enough is known we solve the triangle and show the working.
 */

import { useMemo, useState } from "react";
import type { ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { TrigBreadcrumb, TrigRelated } from "../../components/trigonometry/ToolChrome";

interface Inputs {
  a: string;
  b: string;
  c: string;
  A: string;
  B: string;
}

interface Solution {
  a: number;
  b: number;
  c: number;
  A: number;
  B: number;
  steps: string[];
}

const toRad = (deg: number): number => (deg * Math.PI) / 180;
const toDeg = (rad: number): number => (rad * 180) / Math.PI;

function parseNum(s: string): number | null {
  if (!s.trim()) return null;
  const n = parseFloat(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function solve(inp: Inputs): { result: Solution | null; error: string | null } {
  const a = parseNum(inp.a);
  const b = parseNum(inp.b);
  const c = parseNum(inp.c);
  const A = parseNum(inp.A);
  const B = parseNum(inp.B);
  const vals = { a, b, c, A, B };
  const known = Object.entries(vals).filter(([, v]) => v !== null);
  if (known.length < 2) {
    return { result: null, error: "Enter any two values to solve." };
  }
  const steps: string[] = [];

  const out: Solution = {
    a: a ?? NaN,
    b: b ?? NaN,
    c: c ?? NaN,
    A: A ?? NaN,
    B: B ?? NaN,
    steps,
  };

  // If angle given, the other non-right angle follows immediately.
  if (A !== null) {
    out.B = 90 - A;
    steps.push(`B = 90° − ${A}° = ${out.B}°.`);
  }
  if (B !== null) {
    out.A = 90 - B;
    steps.push(`A = 90° − ${B}° = ${out.A}°.`);
  }

  // Two sides known → Pythagoras / inverse trig
  if (a !== null && b !== null) {
    out.c = Math.sqrt(a * a + b * b);
    out.A = toDeg(Math.atan(a / b));
    out.B = 90 - out.A;
    steps.push(`Pythagoras: c = √(${a}² + ${b}²) = ${out.c.toFixed(4)}.`);
    steps.push(`tan A = a/b = ${a}/${b} → A = ${out.A.toFixed(2)}°, B = ${out.B.toFixed(2)}°.`);
    return { result: out, error: null };
  }
  if (a !== null && c !== null) {
    if (a >= c) return { result: null, error: "Side a must be less than hypotenuse c." };
    out.b = Math.sqrt(c * c - a * a);
    out.A = toDeg(Math.asin(a / c));
    out.B = 90 - out.A;
    steps.push(`b = √(c² − a²) = √(${c}² − ${a}²) = ${out.b.toFixed(4)}.`);
    steps.push(`sin A = a/c = ${a}/${c} → A = ${out.A.toFixed(2)}°.`);
    steps.push(`B = 90° − A = ${out.B.toFixed(2)}°.`);
    return { result: out, error: null };
  }
  if (b !== null && c !== null) {
    if (b >= c) return { result: null, error: "Side b must be less than hypotenuse c." };
    out.a = Math.sqrt(c * c - b * b);
    out.B = toDeg(Math.asin(b / c));
    out.A = 90 - out.B;
    steps.push(`a = √(c² − b²) = √(${c}² − ${b}²) = ${out.a.toFixed(4)}.`);
    steps.push(`sin B = b/c = ${b}/${c} → B = ${out.B.toFixed(2)}°.`);
    steps.push(`A = 90° − B = ${out.A.toFixed(2)}°.`);
    return { result: out, error: null };
  }

  // One side + one non-right angle
  const angleA = A ?? (B !== null ? 90 - B : null);
  if (angleA !== null && (a !== null || b !== null || c !== null)) {
    const aRad = toRad(angleA);
    if (a !== null) {
      out.c = a / Math.sin(aRad);
      out.b = a / Math.tan(aRad);
      steps.push(`c = a / sin A = ${a} / sin(${angleA}°) = ${out.c.toFixed(4)}.`);
      steps.push(`b = a / tan A = ${a} / tan(${angleA}°) = ${out.b.toFixed(4)}.`);
    } else if (b !== null) {
      out.a = b * Math.tan(aRad);
      out.c = b / Math.cos(aRad);
      steps.push(`a = b · tan A = ${b} · tan(${angleA}°) = ${out.a.toFixed(4)}.`);
      steps.push(`c = b / cos A = ${b} / cos(${angleA}°) = ${out.c.toFixed(4)}.`);
    } else if (c !== null) {
      out.a = c * Math.sin(aRad);
      out.b = c * Math.cos(aRad);
      steps.push(`a = c · sin A = ${c} · sin(${angleA}°) = ${out.a.toFixed(4)}.`);
      steps.push(`b = c · cos A = ${c} · cos(${angleA}°) = ${out.b.toFixed(4)}.`);
    }
    out.A = angleA;
    out.B = 90 - angleA;
    return { result: out, error: null };
  }
  return { result: null, error: "Provide at least one side." };
}

export function RightTrianglePage(): ReactElement {
  const [inp, setInp] = useState<Inputs>({ a: "3", b: "4", c: "", A: "", B: "" });

  const { result, error } = useMemo(() => solve(inp), [inp]);

  return (
    <>
      <SeoHead
        title="Right-triangle solver — SOHCAHTOA"
        description="Free online right-angled triangle solver. Enter any two sides or a side and an angle; the tool finishes the triangle and shows the working."
        path="/trigonometry/right-triangle"
        keywords="right triangle solver, sohcahtoa, pythagoras, trig ratios"
      />
      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <TrigBreadcrumb current="Right triangle" />
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Right-triangle solver
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              C is always 90°. Enter any two values in degrees / units.
            </p>
          </header>

          <div className="grid gap-4 sm:grid-cols-5 mb-6">
            <Field label="Side a" value={inp.a} onChange={(v) => setInp({ ...inp, a: v })} />
            <Field label="Side b" value={inp.b} onChange={(v) => setInp({ ...inp, b: v })} />
            <Field label="Hyp c" value={inp.c} onChange={(v) => setInp({ ...inp, c: v })} />
            <Field label="Angle A°" value={inp.A} onChange={(v) => setInp({ ...inp, A: v })} />
            <Field label="Angle B°" value={inp.B} onChange={(v) => setInp({ ...inp, B: v })} />
          </div>

          {error ? (
            <p className="text-sm text-rose-500 dark:text-rose-400">{error}</p>
          ) : result ? (
            <>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                  Triangle
                </h2>
                <TriangleSvg a={result.a} b={result.b} c={result.c} A={result.A} B={result.B} />
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                  Working
                </h2>
                <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-600 dark:text-slate-300 font-mono">
                  {result.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            </>
          ) : null}

          <TrigRelated current="right-triangle" />
        </div>
      </div>
    </>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }): ReactElement {
  return (
    <label className="flex flex-col text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono gap-1">
      {label}
      <input
        type="number"
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-50"
      />
    </label>
  );
}

function TriangleSvg({ a, b, c, A, B }: { a: number; b: number; c: number; A: number; B: number }): ReactElement {
  if (![a, b, c].every((v) => Number.isFinite(v) && v > 0)) {
    return <p className="text-sm text-slate-400 dark:text-slate-500">Enter enough info to draw.</p>;
  }
  const max = Math.max(a, b);
  const scale = 280 / max;
  const bs = b * scale;
  const as = a * scale;
  const pad = 30;
  const w = bs + pad * 2;
  const h = as + pad * 2;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto max-w-xl mx-auto">
      <polygon
        points={`${pad},${h - pad} ${pad + bs},${h - pad} ${pad},${h - pad - as}`}
        fill="#ede9fe"
        className="dark:fill-violet-950/40"
        stroke="#7c3aed"
        strokeWidth={2}
      />
      <text x={pad + bs / 2} y={h - pad + 16} textAnchor="middle" fontSize={12} className="fill-slate-700 dark:fill-slate-200" fontFamily="ui-monospace, monospace">
        b = {b.toFixed(2)}
      </text>
      <text x={pad - 8} y={h - pad - as / 2} textAnchor="end" fontSize={12} className="fill-slate-700 dark:fill-slate-200" fontFamily="ui-monospace, monospace">
        a = {a.toFixed(2)}
      </text>
      <text x={pad + bs / 2 + 8} y={h - pad - as / 2 - 4} fontSize={12} className="fill-slate-700 dark:fill-slate-200" fontFamily="ui-monospace, monospace">
        c = {c.toFixed(2)}
      </text>
      <text x={pad + bs - 6} y={h - pad - 6} textAnchor="end" fontSize={10} className="fill-sky-600 dark:fill-sky-400" fontFamily="ui-monospace, monospace">
        B = {B.toFixed(1)}°
      </text>
      <text x={pad + 6} y={h - pad - as + 12} fontSize={10} className="fill-amber-600 dark:fill-amber-400" fontFamily="ui-monospace, monospace">
        A = {A.toFixed(1)}°
      </text>
    </svg>
  );
}
