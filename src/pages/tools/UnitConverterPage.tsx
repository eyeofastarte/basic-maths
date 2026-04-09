import { useMemo, useState } from "react";
import type { FormEvent, ReactElement } from "react";
import convert from "convert-units";

import { MathToolLayout } from "../../components/MathToolLayout";
import { MATH_TOOL_BY_SLUG } from "../../content/mathTools";

const _unitTool = MATH_TOOL_BY_SLUG.get("unit-converter");
if (!_unitTool) {
  throw new Error("Missing unit-converter tool definition");
}
const tool = _unitTool;

interface CategoryOption {
  id: string;
  label: string;
  /** Example from-unit for defaults */
  defaultFrom: string;
  /** Example to-unit */
  defaultTo: string;
}

const CATEGORIES: readonly CategoryOption[] = [
  { id: "length", label: "Length", defaultFrom: "km", defaultTo: "mi" },
  { id: "mass", label: "Mass", defaultFrom: "kg", defaultTo: "lb" },
  { id: "volume", label: "Volume", defaultFrom: "l", defaultTo: "gal" },
  { id: "temperature", label: "Temperature", defaultFrom: "C", defaultTo: "F" },
  { id: "time", label: "Time", defaultFrom: "h", defaultTo: "min" },
] as const;

/**
 * Unit conversion UI backed by the convert-units package.
 *
 * @returns Unit converter page.
 */
export function UnitConverterPage(): ReactElement {
  const [category, setCategory] = useState<string>("length");
  const [amount, setAmount] = useState<string>("1");
  const [fromUnit, setFromUnit] = useState<string>("km");
  const [toUnit, setToUnit] = useState<string>("mi");
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState<string>("");

  const unitsForCategory = useMemo((): string[] => {
    try {
      return convert(0).possibilities(category);
    } catch {
      return [];
    }
  }, [category]);

  const onCategoryChange = (id: string): void => {
    setCategory(id);
    const cat = CATEGORIES.find((c) => c.id === id);
    if (cat) {
      setFromUnit(cat.defaultFrom);
      setToUnit(cat.defaultTo);
    }
    setResult("");
    setError("");
  };

  const onConvert = (e: FormEvent): void => {
    e.preventDefault();
    const n = Number(amount);
    if (!Number.isFinite(n)) {
      setError("Enter a valid number.");
      setResult("");
      return;
    }
    try {
      const out = convert(n).from(fromUnit).to(toUnit);
      const rounded = Math.round(out * 1e9) / 1e9;
      setResult(`${n} ${fromUnit} = ${rounded} ${toUnit}`);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not convert. Pick compatible units for this category."
      );
      setResult("");
    }
  };

  return (
    <MathToolLayout tool={tool}>
      <form onSubmit={onConvert} className="space-y-6">
        <div>
          <span className="block text-sm font-medium text-gray-700 mb-2">Category</span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onCategoryChange(c.id)}
                className={[
                  "rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                  category === c.id
                    ? "bg-violet-600 text-white"
                    : "border border-violet-200 bg-white text-violet-700 hover:bg-violet-50",
                ].join(" ")}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="unit-amount" className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <input
            id="unit-amount"
            type="number"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full max-w-xs rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="unit-from" className="block text-sm font-medium text-gray-700 mb-1">
              From
            </label>
            <select
              id="unit-from"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
            >
              {unitsForCategory.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="unit-to" className="block text-sm font-medium text-gray-700 mb-1">
              To
            </label>
            <select
              id="unit-to"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
            >
              {unitsForCategory.map((u) => (
                <option key={`to-${u}`} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="rounded-2xl bg-violet-600 px-6 py-3 text-white font-semibold hover:bg-violet-700 transition-colors"
        >
          Convert
        </button>
      </form>

      <div
        className="mt-8 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm min-h-[4rem]"
        aria-live="polite"
      >
        {error ? <p className="text-red-600 text-sm font-medium">{error}</p> : null}
        {result && !error ? <p className="text-lg font-mono text-gray-900">{result}</p> : null}
        {!result && !error ? (
          <p className="text-gray-400 text-sm">Choose units and tap Convert.</p>
        ) : null}
      </div>
    </MathToolLayout>
  );
}
