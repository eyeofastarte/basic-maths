/**
 * @file SineCosineRulePage.tsx
 * @description `/trigonometry/sine-cosine-rule` — a triangle with
 * draggable vertices. The tool spells out the sine or cosine rule that
 * applies to whatever side/angle the user wants to compute.
 */

import { useRef, useState } from "react";
import type { PointerEvent, ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { TrigBreadcrumb, TrigRelated } from "../../components/trigonometry/ToolChrome";

interface Point {
  x: number;
  y: number;
}

const SIZE = 420;

function dist(p: Point, q: Point): number {
  return Math.hypot(p.x - q.x, p.y - q.y);
}

function angleAt(vertex: Point, p: Point, q: Point): number {
  const v1 = { x: p.x - vertex.x, y: p.y - vertex.y };
  const v2 = { x: q.x - vertex.x, y: q.y - vertex.y };
  const dot = v1.x * v2.x + v1.y * v2.y;
  const n1 = Math.hypot(v1.x, v1.y);
  const n2 = Math.hypot(v2.x, v2.y);
  if (n1 === 0 || n2 === 0) return 0;
  return (Math.acos(Math.max(-1, Math.min(1, dot / (n1 * n2)))) * 180) / Math.PI;
}

export function SineCosineRulePage(): ReactElement {
  const svgRef = useRef<SVGSVGElement>(null);
  const [A, setA] = useState<Point>({ x: 80, y: 320 });
  const [B, setB] = useState<Point>({ x: 340, y: 320 });
  const [C, setC] = useState<Point>({ x: 210, y: 80 });
  const [drag, setDrag] = useState<"A" | "B" | "C" | null>(null);

  function toSvgCoords(e: PointerEvent<SVGSVGElement>): Point | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * SIZE,
      y: ((e.clientY - rect.top) / rect.height) * SIZE,
    };
  }

  function handleMove(e: PointerEvent<SVGSVGElement>): void {
    if (!drag) return;
    const p = toSvgCoords(e);
    if (!p) return;
    if (drag === "A") setA(p);
    if (drag === "B") setB(p);
    if (drag === "C") setC(p);
  }

  // Sides are the length opposite the corresponding vertex.
  // a = BC, b = AC, c = AB
  const a = dist(B, C);
  const b = dist(A, C);
  const c = dist(A, B);
  const angleA = angleAt(A, B, C);
  const angleB = angleAt(B, A, C);
  const angleC = angleAt(C, A, B);

  const toRad = (d: number): number => (d * Math.PI) / 180;

  const sineRule = `a / sin A = ${(a / Math.sin(toRad(angleA))).toFixed(2)},  b / sin B = ${(b / Math.sin(toRad(angleB))).toFixed(2)},  c / sin C = ${(c / Math.sin(toRad(angleC))).toFixed(2)}`;
  const cosineRuleA = `a² = b² + c² − 2bc·cos A  →  ${(a * a).toFixed(2)} ≈ ${(b * b + c * c - 2 * b * c * Math.cos(toRad(angleA))).toFixed(2)}`;

  return (
    <>
      <SeoHead
        title="Sine and cosine rule calculators"
        description="Drag any triangle's vertices and see both the sine rule and cosine rule laid out with the computed values. Free interactive trigonometry tool."
        path="/trigonometry/sine-cosine-rule"
        keywords="sine rule, cosine rule, law of sines, law of cosines, oblique triangle"
      />
      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <TrigBreadcrumb current="Sine / cosine rule" />
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Sine and cosine rules
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Drag vertices of the triangle. Both rules update in real time.
            </p>
          </header>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                className="w-full h-auto touch-none select-none"
                role="img"
                aria-label="Triangle with draggable vertices"
                onPointerMove={handleMove}
                onPointerUp={() => setDrag(null)}
                onPointerLeave={() => setDrag(null)}
              >
                <polygon
                  points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`}
                  fill="#ede9fe"
                  className="dark:fill-violet-950/40"
                  stroke="#7c3aed"
                  strokeWidth={2}
                />
                {(
                  [
                    ["A", A, "#f59e0b"],
                    ["B", B, "#0ea5e9"],
                    ["C", C, "#10b981"],
                  ] as const
                ).map(([label, p, color]) => (
                  <g key={label}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={12}
                      fill={color}
                      stroke="white"
                      strokeWidth={2}
                      onPointerDown={(e) => {
                        (e.target as Element).setPointerCapture?.(e.pointerId);
                        setDrag(label);
                      }}
                      className="cursor-grab"
                    />
                    <text
                      x={p.x}
                      y={p.y + 4}
                      textAnchor="middle"
                      fontSize={12}
                      fill="white"
                      fontFamily="ui-monospace, monospace"
                      fontWeight="bold"
                    >
                      {label}
                    </text>
                  </g>
                ))}
                <text x={(B.x + C.x) / 2} y={(B.y + C.y) / 2 - 8} fontSize={11} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200" fontFamily="ui-monospace, monospace">a = {a.toFixed(1)}</text>
                <text x={(A.x + C.x) / 2 - 16} y={(A.y + C.y) / 2} fontSize={11} className="fill-slate-700 dark:fill-slate-200" fontFamily="ui-monospace, monospace">b = {b.toFixed(1)}</text>
                <text x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 + 16} fontSize={11} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200" fontFamily="ui-monospace, monospace">c = {c.toFixed(1)}</text>
              </svg>
            </div>

            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-2">
                <AngleBadge letter="A" deg={angleA} color="amber" />
                <AngleBadge letter="B" deg={angleB} color="sky" />
                <AngleBadge letter="C" deg={angleC} color="emerald" />
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
                  Sine rule
                </p>
                <p className="font-mono text-sm text-slate-700 dark:text-slate-200">
                  {sineRule}
                </p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Use the sine rule when you know a side / opposite-angle pair and either another
                  angle or another side opposite a known angle.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
                  Cosine rule (for A)
                </p>
                <p className="font-mono text-sm text-slate-700 dark:text-slate-200">
                  {cosineRuleA}
                </p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Use the cosine rule when you know all three sides, or two sides and the included
                  angle.
                </p>
              </div>
            </div>
          </div>

          <TrigRelated current="sine-cosine-rule" />
        </div>
      </div>
    </>
  );
}

function AngleBadge({ letter, deg, color }: { letter: string; deg: number; color: "amber" | "sky" | "emerald" }): ReactElement {
  const colors: Record<typeof color, string> = {
    amber: "text-amber-600 dark:text-amber-400",
    sky: "text-sky-600 dark:text-sky-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
  };
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
        {letter}
      </p>
      <p className={`mt-1 text-xl font-bold tabular-nums ${colors[color]}`}>
        {deg.toFixed(1)}°
      </p>
    </div>
  );
}
