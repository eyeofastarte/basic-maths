import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

import { MathToolLayout } from "../../components/MathToolLayout";
import { MATH_TOOL_BY_SLUG } from "../../content/mathTools";

const _pctTool = MATH_TOOL_BY_SLUG.get("percentage-calculator");
if (!_pctTool) {
  throw new Error("Missing percentage-calculator tool definition");
}
const tool = _pctTool;

function roundDisplay(n: number): string {
  if (!Number.isFinite(n)) {
    return "—";
  }
  const rounded = Math.round(n * 1e6) / 1e6;
  return String(rounded);
}

/**
 * Percent-of, ratio-to-percent, and percent change calculators.
 *
 * @returns Percentage tool page.
 */
export function PercentageCalculatorPage(): ReactElement {
  const [part, setPart] = useState<string>("15");
  const [whole, setWhole] = useState<string>("60");
  const [percentOf, setPercentOf] = useState<string>("20");
  const [baseOf, setBaseOf] = useState<string>("80");
  const [oldVal, setOldVal] = useState<string>("50");
  const [newVal, setNewVal] = useState<string>("65");

  const [msgPart, setMsgPart] = useState<string>("");
  const [msgOf, setMsgOf] = useState<string>("");
  const [msgChange, setMsgChange] = useState<string>("");

  const onPartOfWhole = (e: FormEvent): void => {
    e.preventDefault();
    const p = Number(part);
    const w = Number(whole);
    if (!Number.isFinite(p) || !Number.isFinite(w) || w === 0) {
      setMsgPart("Enter two valid numbers; the whole must not be zero.");
      return;
    }
    const pct = (p / w) * 100;
    setMsgPart(`${p} is ${roundDisplay(pct)}% of ${w}.`);
  };

  const onPercentOfNumber = (e: FormEvent): void => {
    e.preventDefault();
    const pct = Number(percentOf);
    const b = Number(baseOf);
    if (!Number.isFinite(pct) || !Number.isFinite(b)) {
      setMsgOf("Enter valid numbers.");
      return;
    }
    const value = (pct / 100) * b;
    setMsgOf(`${pct}% of ${b} is ${roundDisplay(value)}.`);
  };

  const onPercentChange = (e: FormEvent): void => {
    e.preventDefault();
    const o = Number(oldVal);
    const n = Number(newVal);
    if (!Number.isFinite(o) || !Number.isFinite(n) || o === 0) {
      setMsgChange("Enter two valid numbers; the original value must not be zero.");
      return;
    }
    const change = ((n - o) / o) * 100;
    const dir = change >= 0 ? "increase" : "decrease";
    setMsgChange(`From ${o} to ${n} is a ${roundDisplay(Math.abs(change))}% ${dir}.`);
  };

  return (
    <MathToolLayout tool={tool}>
      <div className="space-y-10">
        <section aria-labelledby="pct-part-heading">
          <h2 id="pct-part-heading" className="text-lg font-semibold text-violet-800">
            What percent is A of B?
          </h2>
          <form onSubmit={onPartOfWhole} className="mt-4 grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pct-part" className="block text-sm font-medium text-gray-700 mb-1">
                Part (A)
              </label>
              <input
                id="pct-part"
                type="number"
                inputMode="decimal"
                value={part}
                onChange={(e) => setPart(e.target.value)}
                className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
              />
            </div>
            <div>
              <label htmlFor="pct-whole" className="block text-sm font-medium text-gray-700 mb-1">
                Whole (B)
              </label>
              <input
                id="pct-whole"
                type="number"
                inputMode="decimal"
                value={whole}
                onChange={(e) => setWhole(e.target.value)}
                className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-2xl bg-violet-600 px-6 py-3 text-white font-semibold hover:bg-violet-700 transition-colors"
              >
                Calculate percent
              </button>
            </div>
          </form>
          {msgPart ? (
            <p className="mt-3 text-gray-800 font-medium" aria-live="polite">
              {msgPart}
            </p>
          ) : null}
        </section>

        <section className="pt-10 border-t border-violet-100" aria-labelledby="pct-of-heading">
          <h2 id="pct-of-heading" className="text-lg font-semibold text-violet-800">
            Find P% of a number
          </h2>
          <form onSubmit={onPercentOfNumber} className="mt-4 grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pct-p" className="block text-sm font-medium text-gray-700 mb-1">
                Percent (P)
              </label>
              <input
                id="pct-p"
                type="number"
                inputMode="decimal"
                value={percentOf}
                onChange={(e) => setPercentOf(e.target.value)}
                className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
              />
            </div>
            <div>
              <label htmlFor="pct-base" className="block text-sm font-medium text-gray-700 mb-1">
                Of this number
              </label>
              <input
                id="pct-base"
                type="number"
                inputMode="decimal"
                value={baseOf}
                onChange={(e) => setBaseOf(e.target.value)}
                className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-2xl border-2 border-violet-200 bg-white px-6 py-3 text-violet-700 font-semibold hover:bg-violet-50 transition-colors"
              >
                Calculate value
              </button>
            </div>
          </form>
          {msgOf ? (
            <p className="mt-3 text-gray-800 font-medium" aria-live="polite">
              {msgOf}
            </p>
          ) : null}
        </section>

        <section className="pt-10 border-t border-violet-100" aria-labelledby="pct-chg-heading">
          <h2 id="pct-chg-heading" className="text-lg font-semibold text-violet-800">
            Percentage increase or decrease
          </h2>
          <form onSubmit={onPercentChange} className="mt-4 grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pct-old" className="block text-sm font-medium text-gray-700 mb-1">
                Original value
              </label>
              <input
                id="pct-old"
                type="number"
                inputMode="decimal"
                value={oldVal}
                onChange={(e) => setOldVal(e.target.value)}
                className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
              />
            </div>
            <div>
              <label htmlFor="pct-new" className="block text-sm font-medium text-gray-700 mb-1">
                New value
              </label>
              <input
                id="pct-new"
                type="number"
                inputMode="decimal"
                value={newVal}
                onChange={(e) => setNewVal(e.target.value)}
                className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-2xl border-2 border-violet-200 bg-white px-6 py-3 text-violet-700 font-semibold hover:bg-violet-50 transition-colors"
              >
                Calculate change
              </button>
            </div>
          </form>
          {msgChange ? (
            <p className="mt-3 text-gray-800 font-medium" aria-live="polite">
              {msgChange}
            </p>
          ) : null}
        </section>
      </div>
    </MathToolLayout>
  );
}
