/**
 * @file SubtractionPractice.tsx
 * @description Subtraction drill (minuend 1–20, non-negative results).
 */

import { useCallback } from "react";
import type { ReactElement } from "react";

import { SeoHead } from "../components/SeoHead";
import {
  ArithmeticDrill,
  type ArithmeticProblem,
} from "../components/drill/ArithmeticDrill";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { getSiteUrl } from "../seo/siteMeta";

/** Available difficulty ranges. Larger max → harder problems. */
const MAX_OPTIONS = [10, 15, 20, 30] as const;

type MaxOption = (typeof MAX_OPTIONS)[number];

/** Generate a non-negative subtraction problem with `a >= b`, both ≤ max. */
function generate(max: number): ArithmeticProblem {
  const a = Math.floor(Math.random() * max) + 1;
  const b = Math.floor(Math.random() * (a + 1));
  return { a, b, answer: a - b };
}

export function SubtractionPractice(): ReactElement {
  const [max, setMax] = useLocalStorage<MaxOption>("sub-max", 20, (v) => {
    const n = Number(v);
    return (MAX_OPTIONS as readonly number[]).includes(n) ? (n as MaxOption) : 20;
  });

  const gen = useCallback((): ArithmeticProblem => generate(max), [max]);

  const header = (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:bg-slate-900 dark:border-slate-700/50">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Biggest number
        </p>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {MAX_OPTIONS.map((opt) => {
          const active = opt === max;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setMax(opt)}
              className={[
                "rounded-xl py-2 text-sm font-semibold transition-colors",
                active
                  ? "bg-violet-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-500 hover:border-violet-300 hover:text-violet-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:border-violet-600",
              ].join(" ")}
            >
              ≤ {opt}
            </button>
          );
        })}
      </div>
    </div>
  );

  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Subtraction practice game",
    url: `${base}/subtraction`,
    applicationCategory: "EducationalApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
    description:
      "Free online subtraction drill with configurable difficulty from 1 to 30 and instant feedback.",
  };

  return (
    <>
      <SeoHead
        title="Subtraction practice (1–30)"
        description="Free online subtraction practice for kids. Pick the maximum value and type the difference — instant feedback, fastest-times leaderboard, no sign-up."
        path="/subtraction"
        keywords="subtraction practice, subtraction game, online subtraction, primary maths, mental maths"
        jsonLd={jsonLd}
      />
      <ArithmeticDrill
        operator="−"
        domain="sub"
        generate={gen}
        storageKey="sub"
        header={header}
        title="Subtraction Practice"
        subtitle={`Non-negative subtraction up to ${max} — type the answer, no button needed`}
      />
    </>
  );
}
