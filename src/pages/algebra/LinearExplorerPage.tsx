/**
 * @file LinearExplorerPage.tsx
 * @description `/algebra/linear` — interactive y = mx + b explorer.
 */

import { useState } from "react";
import type { ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { FunctionPlot } from "../../components/calculus/FunctionPlot";
import { AlgebraBreadcrumb, AlgebraRelated } from "../../components/algebra/ToolChrome";
import { formatNumber } from "../../utils/polynomial";

export function LinearExplorerPage(): ReactElement {
  const [m, setM] = useState<number>(1);
  const [b, setB] = useState<number>(0);

  const xIntercept = Math.abs(m) < 1e-12 ? null : -b / m;

  const steps: string[] = [
    `Start with the slope-intercept form: y = m·x + b.`,
    `Your line: y = ${formatNumber(m)}x + ${formatNumber(b)}.`,
    `y-intercept: set x = 0 → y = ${formatNumber(b)}.`,
    xIntercept === null
      ? "Slope is zero, so the line is horizontal — no single x-intercept."
      : `x-intercept: set y = 0 → x = −b/m = ${formatNumber(xIntercept)}.`,
    `Any two points on the line, e.g. (0, ${formatNumber(b)}) and (1, ${formatNumber(m + b)}), give slope (y₂ − y₁) / (x₂ − x₁) = ${formatNumber(m)}.`,
  ];

  return (
    <>
      <SeoHead
        title="Linear function explorer — y = mx + b"
        description="Drag the gradient and y-intercept sliders to see the line redraw. Free interactive exploration of the slope-intercept form."
        path="/algebra/linear"
        keywords="linear function, slope intercept form, y mx plus b, interactive graph, algebra"
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <AlgebraBreadcrumb current="Linear" />
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Linear function explorer
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Move the sliders and watch y = mx + b update in real time.
            </p>
          </header>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Slider label={`m (slope) = ${formatNumber(m)}`} min={-5} max={5} step={0.1} value={m} onChange={setM} />
              <Slider label={`b (y-intercept) = ${formatNumber(b)}`} min={-10} max={10} step={0.5} value={b} onChange={setB} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <FunctionPlot
              xMin={-10}
              xMax={10}
              yMin={-10}
              yMax={10}
              height={320}
              ariaLabel="Graph of linear function"
              curves={[{ fn: (x) => m * x + b, color: "#7c3aed", width: 2 }]}
              markers={[
                { x: 0, y: b, color: "#ef4444", label: `y-intercept (0, ${formatNumber(b)})` },
                ...(xIntercept !== null
                  ? [{ x: xIntercept, y: 0, color: "#0ea5e9", label: `x-intercept (${formatNumber(xIntercept)}, 0)` }]
                  : []),
              ]}
              caption={`y = ${formatNumber(m)}x + ${formatNumber(b)}`}
            />
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">Walkthrough</h2>
            <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-600 dark:text-slate-300 font-mono">
              {steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>

          <AlgebraRelated current="linear" />
        </div>
      </div>
    </>
  );
}

interface SliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}

/** Styled slider used across the algebra and trig tools. */
export function Slider({ label, min, max, step, value, onChange }: SliderProps): ReactElement {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 font-mono">
        {label}
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-violet-600"
      />
    </div>
  );
}
