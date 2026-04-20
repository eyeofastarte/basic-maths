/**
 * @file UnitCirclePage.tsx
 * @description `/trigonometry/unit-circle` — draggable point around a unit
 * circle that lights up sine, cosine, and tangent as side lengths.
 */

import { useRef, useState } from "react";
import type { PointerEvent, ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { TrigBreadcrumb, TrigRelated } from "../../components/trigonometry/ToolChrome";

const SIZE = 360;
const CENTRE = SIZE / 2;
const RADIUS = (SIZE / 2) * 0.85;

function formatDeg(rad: number): string {
  const deg = ((rad * 180) / Math.PI) % 360;
  const normalised = deg < 0 ? deg + 360 : deg;
  return `${normalised.toFixed(1)}°`;
}

function formatRad(rad: number): string {
  const normalised = ((rad % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return `${(normalised / Math.PI).toFixed(3)}π`;
}

export function UnitCirclePage(): ReactElement {
  const [theta, setTheta] = useState<number>(Math.PI / 4);
  const [mode, setMode] = useState<"radians" | "degrees">("radians");
  const svgRef = useRef<SVGSVGElement>(null);

  function pointerTheta(e: PointerEvent<SVGSVGElement>): number | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * SIZE - CENTRE;
    const y = CENTRE - ((e.clientY - rect.top) / rect.height) * SIZE;
    const angle = Math.atan2(y, x);
    return angle;
  }

  function handlePointer(e: PointerEvent<SVGSVGElement>): void {
    if (e.buttons !== 1 && e.type !== "pointerdown") return;
    const a = pointerTheta(e);
    if (a === null) return;
    setTheta(a);
  }

  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const tan = Math.tan(theta);
  const px = CENTRE + cos * RADIUS;
  const py = CENTRE - sin * RADIUS;

  const snapAngles = [0, Math.PI / 6, Math.PI / 4, Math.PI / 3, Math.PI / 2];

  return (
    <>
      <SeoHead
        title="Interactive unit circle"
        description="Drag a point around the unit circle and see sine, cosine, and tangent appear as side lengths. Radian and degree modes. Free interactive trigonometry tool."
        path="/trigonometry/unit-circle"
        keywords="unit circle, sine cosine, radians degrees, interactive trigonometry"
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <TrigBreadcrumb current="Unit circle" />

          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Interactive unit circle
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Drag the point to change the angle. sin θ, cos θ, and tan θ appear as side
              lengths.
            </p>
          </header>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                className="w-full h-auto touch-none select-none"
                role="img"
                aria-label="Unit circle with draggable angle"
                onPointerDown={(e) => {
                  (e.target as Element).setPointerCapture?.(e.pointerId);
                  handlePointer(e);
                }}
                onPointerMove={handlePointer}
              >
                {/* Axes */}
                <line x1={0} x2={SIZE} y1={CENTRE} y2={CENTRE} className="stroke-slate-200 dark:stroke-slate-700" />
                <line x1={CENTRE} x2={CENTRE} y1={0} y2={SIZE} className="stroke-slate-200 dark:stroke-slate-700" />
                <circle cx={CENTRE} cy={CENTRE} r={RADIUS} fill="none" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth={1.25} />

                {/* Angle arc */}
                <path
                  d={arcPath(CENTRE, CENTRE, 28, 0, -theta)}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth={2}
                />
                <text x={CENTRE + 36} y={CENTRE - 6} fontSize={12} className="fill-amber-600 dark:fill-amber-400" fontFamily="ui-monospace, monospace">
                  θ
                </text>

                {/* cos side (horizontal from centre to foot of perpendicular) */}
                <line x1={CENTRE} y1={CENTRE} x2={px} y2={CENTRE} stroke="#7c3aed" strokeWidth={3} />
                <text x={(CENTRE + px) / 2} y={CENTRE + 16} textAnchor="middle" fontSize={12} className="fill-violet-600 dark:fill-violet-400" fontFamily="ui-monospace, monospace">
                  cos θ
                </text>

                {/* sin side (vertical from foot to point) */}
                <line x1={px} y1={CENTRE} x2={px} y2={py} stroke="#0ea5e9" strokeWidth={3} />
                <text x={px + 8} y={(CENTRE + py) / 2} fontSize={12} className="fill-sky-600 dark:fill-sky-400" fontFamily="ui-monospace, monospace">
                  sin θ
                </text>

                {/* hypotenuse */}
                <line x1={CENTRE} y1={CENTRE} x2={px} y2={py} stroke="#ef4444" strokeWidth={2} />

                {/* Tangent segment along the x = 1 line, from the circle to the x-axis.
                    Length = |tan θ|. Scaled to the radius. */}
                {Number.isFinite(tan) && Math.abs(tan) < 8 ? (
                  <>
                    <line
                      x1={CENTRE + RADIUS}
                      y1={CENTRE}
                      x2={CENTRE + RADIUS}
                      y2={CENTRE - tan * RADIUS}
                      stroke="#10b981"
                      strokeWidth={3}
                      strokeDasharray="6 3"
                    />
                    <text
                      x={CENTRE + RADIUS + 8}
                      y={CENTRE - (tan * RADIUS) / 2}
                      fontSize={12}
                      className="fill-emerald-600 dark:fill-emerald-400"
                      fontFamily="ui-monospace, monospace"
                    >
                      tan θ
                    </text>
                  </>
                ) : null}

                {/* Draggable point */}
                <circle cx={px} cy={py} r={9} fill="#ef4444" className="stroke-white dark:stroke-slate-900" strokeWidth={2} />
              </svg>

              <div className="flex flex-wrap gap-1.5 mt-3">
                {snapAngles.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setTheta(a)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-mono text-slate-600 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:border-slate-700/60 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-violet-700/60 dark:hover:bg-violet-950/30 dark:hover:text-violet-300"
                  >
                    {a === 0 ? "0" : `${(a / Math.PI).toFixed(3)}π`.replace(/\.?0+π/, "π")}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 w-fit">
                {(["radians", "degrees"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={[
                      "px-3 py-1 text-xs font-semibold rounded-md transition-colors",
                      mode === m
                        ? "bg-white text-violet-700 shadow-sm dark:bg-slate-900 dark:text-violet-400"
                        : "text-slate-500 dark:text-slate-400",
                    ].join(" ")}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <ValueCard label="θ" value={mode === "radians" ? formatRad(theta) : formatDeg(theta)} accent="amber" />
              <ValueCard label="sin θ" value={sin.toFixed(4)} accent="sky" />
              <ValueCard label="cos θ" value={cos.toFixed(4)} accent="violet" />
              <ValueCard label="tan θ" value={Number.isFinite(tan) && Math.abs(tan) < 1e8 ? tan.toFixed(4) : "undefined"} accent="emerald" />
            </div>
          </div>

          <TrigRelated current="unit-circle" />
        </div>
      </div>
    </>
  );
}

/** Produce an SVG arc path from angle a0 to a1 (positive = counter-clockwise). */
function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const sx = cx + r * Math.cos(a0);
  const sy = cy + r * Math.sin(a0);
  const ex = cx + r * Math.cos(a1);
  const ey = cy + r * Math.sin(a1);
  const largeArc = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
  const sweep = a1 > a0 ? 1 : 0;
  return `M ${sx} ${sy} A ${r} ${r} 0 ${largeArc} ${sweep} ${ex} ${ey}`;
}

function ValueCard({ label, value, accent }: { label: string; value: string; accent: "amber" | "sky" | "violet" | "emerald" }): ReactElement {
  const colors: Record<typeof accent, string> = {
    amber: "text-amber-600 dark:text-amber-400",
    sky: "text-sky-600 dark:text-sky-400",
    violet: "text-violet-600 dark:text-violet-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
  };
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
        {label}
      </p>
      <p className={`mt-1 text-2xl font-bold font-mono tabular-nums ${colors[accent]}`}>{value}</p>
    </div>
  );
}
