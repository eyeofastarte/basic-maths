/**
 * @file WaveExplorerPage.tsx
 * @description `/trigonometry/wave` — y = A·sin(B(x − C)) + D slider explorer.
 */

import { useState } from "react";
import type { ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { FunctionPlot } from "../../components/calculus/FunctionPlot";
import { TrigBreadcrumb, TrigRelated } from "../../components/trigonometry/ToolChrome";
import { Slider } from "../algebra/LinearExplorerPage";
import { formatNumber } from "../../utils/polynomial";

export function WaveExplorerPage(): ReactElement {
  const [A, setA] = useState<number>(1);
  const [B, setB] = useState<number>(1);
  const [C, setC] = useState<number>(0);
  const [D, setD] = useState<number>(0);

  const f = (x: number): number => A * Math.sin(B * (x - C)) + D;
  const period = Math.abs(B) < 1e-9 ? Infinity : (2 * Math.PI) / Math.abs(B);

  return (
    <>
      <SeoHead
        title="Wave explorer — y = A sin(B(x − C)) + D"
        description="Interactive sine wave with amplitude, period, phase shift and vertical shift sliders. See how each parameter transforms the graph."
        path="/trigonometry/wave"
        keywords="sine wave, amplitude period phase shift, trig transformations, wave graph"
      />
      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <TrigBreadcrumb current="Wave explorer" />
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Wave explorer
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Drag A, B, C, D sliders and watch the sine wave transform.
            </p>
          </header>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <div className="grid gap-4 sm:grid-cols-4">
              <Slider label={`A (amplitude) = ${formatNumber(A)}`} min={-4} max={4} step={0.1} value={A} onChange={setA} />
              <Slider label={`B (period factor) = ${formatNumber(B)}`} min={-4} max={4} step={0.1} value={B} onChange={setB} />
              <Slider label={`C (phase shift) = ${formatNumber(C)}`} min={-3.14} max={3.14} step={0.05} value={C} onChange={setC} />
              <Slider label={`D (vertical shift) = ${formatNumber(D)}`} min={-4} max={4} step={0.1} value={D} onChange={setD} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <FunctionPlot
              xMin={-6.28}
              xMax={6.28}
              yMin={-6}
              yMax={6}
              height={320}
              ariaLabel="Transformed sine wave"
              curves={[
                { fn: f, color: "#7c3aed", width: 2, label: "y = A sin(B(x − C)) + D" },
                { fn: Math.sin, color: "#94a3b8", width: 1.5, dash: "4 4", label: "y = sin x" },
              ]}
              caption={`Amplitude ${Math.abs(A).toFixed(2)}, period ${period === Infinity ? "∞" : period.toFixed(3)}, phase shift ${C.toFixed(2)}, vertical shift ${D.toFixed(2)}.`}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <Stat label="Amplitude" value={Math.abs(A).toFixed(2)} />
            <Stat label="Period" value={period === Infinity ? "∞" : period.toFixed(3)} />
            <Stat label="Phase shift" value={C.toFixed(2)} />
            <Stat label="Vertical shift" value={D.toFixed(2)} />
          </div>

          <TrigRelated current="wave" />
        </div>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }): ReactElement {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-xl font-bold font-mono tabular-nums text-violet-600 dark:text-violet-400">
        {value}
      </p>
    </div>
  );
}
