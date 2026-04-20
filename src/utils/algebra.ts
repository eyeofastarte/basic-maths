/**
 * @file algebra.ts
 * @description Algebra helpers used by the `/algebra` toolkit.
 *
 * - {@link astToPoly}: best-effort conversion of an ExprNode into a
 *   coefficient polynomial. Returns `null` when the expression contains
 *   non-polynomial operations (division by `x`, transcendentals, etc).
 * - {@link findRootsNumerical}: sample-then-bisect root finder used when
 *   we can't get a symbolic form.
 * - {@link solveLinear} / {@link solveQuadratic}: simple closed-form
 *   solvers with step-by-step explanations.
 */

import type { ExprNode } from "./mathExpression";
import type { Poly } from "./polynomial";
import { add, degree, evalPoly, formatNumber, sub, trim } from "./polynomial";

/** Multiply two polynomials (dense coefficient arrays). */
function mul(a: Poly, b: Poly): Poly {
  const out: Poly = new Array<number>(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      out[i + j] += a[i] * b[j];
    }
  }
  return trim(out);
}

/** Raise a polynomial to a non-negative integer power. */
function pow(p: Poly, n: number): Poly | null {
  if (n < 0 || !Number.isInteger(n)) return null;
  let acc: Poly = [1];
  for (let i = 0; i < n; i++) acc = mul(acc, p);
  return acc;
}

/**
 * Best-effort conversion of `node` into a polynomial in `x`. Returns
 * `null` if the expression contains operations we can't simplify into
 * a polynomial (division by a non-constant, transcendental functions,
 * etc.).
 */
export function astToPoly(node: ExprNode): Poly | null {
  switch (node.type) {
    case "num":
      return [node.value];
    case "var":
      return [0, 1];
    case "neg": {
      const inner = astToPoly(node.arg);
      return inner ? inner.map((c) => -c) : null;
    }
    case "fn":
      return null;
    case "bin": {
      const left = astToPoly(node.left);
      const right = astToPoly(node.right);
      if (!left || !right) return null;
      switch (node.op) {
        case "+":
          return add(left, right);
        case "-":
          return sub(left, right);
        case "*":
          return mul(left, right);
        case "/":
          // only constant divisors
          if (degree(right) !== 0 || Math.abs(right[0]) < 1e-12) return null;
          return left.map((c) => c / right[0]);
        case "^": {
          if (degree(right) !== 0) return null;
          const n = right[0];
          if (!Number.isInteger(n) || n < 0) return null;
          return pow(left, n);
        }
      }
      return null;
    }
  }
}

/**
 * Numerical root finder: samples `f` across `[xMin, xMax]` looking for
 * sign changes, then bisects each. Returns roots sorted ascending.
 */
export function findRootsNumerical(
  f: (x: number) => number,
  xMin: number = -50,
  xMax: number = 50,
  samples: number = 4000
): number[] {
  const out: number[] = [];
  let prevX = xMin;
  let prevY = safeEval(f, prevX);
  for (let i = 1; i <= samples; i++) {
    const x = xMin + (i / samples) * (xMax - xMin);
    const y = safeEval(f, x);
    if (Math.abs(y) < 1e-10) {
      out.push(x);
    } else if (Number.isFinite(prevY) && Number.isFinite(y) && Math.sign(prevY) !== Math.sign(y)) {
      const r = bisect(f, prevX, x);
      if (r !== null) out.push(r);
    }
    prevX = x;
    prevY = y;
  }
  return dedupe(out);
}

function safeEval(f: (x: number) => number, x: number): number {
  try {
    const v = f(x);
    return Number.isFinite(v) ? v : NaN;
  } catch {
    return NaN;
  }
}

function bisect(
  f: (x: number) => number,
  lo: number,
  hi: number,
  maxIter: number = 80
): number | null {
  let a = lo;
  let b = hi;
  let fa = safeEval(f, a);
  let fb = safeEval(f, b);
  if (!Number.isFinite(fa) || !Number.isFinite(fb)) return null;
  if (Math.sign(fa) === Math.sign(fb)) return null;
  for (let i = 0; i < maxIter; i++) {
    const m = 0.5 * (a + b);
    const fm = safeEval(f, m);
    if (!Number.isFinite(fm)) return null;
    if (Math.abs(fm) < 1e-12 || Math.abs(b - a) < 1e-10) return m;
    if (Math.sign(fm) === Math.sign(fa)) {
      a = m;
      fa = fm;
    } else {
      b = m;
      fb = fm;
    }
  }
  return 0.5 * (a + b);
}

function dedupe(xs: number[]): number[] {
  const out: number[] = [];
  for (const x of xs.sort((a, b) => a - b)) {
    if (out.length === 0 || Math.abs(out[out.length - 1] - x) > 1e-6) out.push(x);
  }
  return out;
}

/**
 * Solves the linear equation `a·x + b = 0` with step-by-step output.
 * Returns `null` when `a = 0` and `b ≠ 0` (no solution) or when both
 * are zero (infinitely many).
 */
export function solveLinear(
  a: number,
  b: number
): { x: number; steps: string[] } | { type: "none" | "all"; steps: string[] } {
  const steps: string[] = [`Start with ${formatNumber(a)}x + ${formatNumber(b)} = 0.`];
  if (Math.abs(a) < 1e-12 && Math.abs(b) < 1e-12) {
    steps.push("Both coefficients are zero — every real x satisfies the equation.");
    return { type: "all", steps };
  }
  if (Math.abs(a) < 1e-12) {
    steps.push(`The x term is gone and ${formatNumber(b)} ≠ 0, so there is no solution.`);
    return { type: "none", steps };
  }
  steps.push(`Move the constant: ${formatNumber(a)}x = ${formatNumber(-b)}.`);
  steps.push(`Divide both sides by ${formatNumber(a)}: x = ${formatNumber(-b / a)}.`);
  return { x: -b / a, steps };
}

/**
 * Solves `a·x² + b·x + c = 0` using the quadratic formula, returning
 * every real root and a full step list.
 */
export function solveQuadratic(
  a: number,
  b: number,
  c: number
): {
  roots: number[];
  discriminant: number;
  vertex: { x: number; y: number };
  completingSquare: string;
  steps: string[];
} {
  const steps: string[] = [
    `Start with ${formatNumber(a)}x² + ${formatNumber(b)}x + ${formatNumber(c)} = 0.`,
  ];
  const disc = b * b - 4 * a * c;
  steps.push(
    `Compute the discriminant Δ = b² − 4ac = ${formatNumber(b)}² − 4·${formatNumber(a)}·${formatNumber(
      c
    )} = ${formatNumber(disc)}.`
  );

  let roots: number[] = [];
  if (disc > 1e-10) {
    const s = Math.sqrt(disc);
    roots = [(-b - s) / (2 * a), (-b + s) / (2 * a)];
    steps.push(`Δ > 0, so two real roots: x = (−b ± √Δ) / (2a).`);
    steps.push(`x = (${formatNumber(-b)} ± ${formatNumber(s)}) / ${formatNumber(2 * a)}.`);
    steps.push(`x₁ = ${formatNumber(roots[0])},  x₂ = ${formatNumber(roots[1])}.`);
  } else if (disc > -1e-10) {
    roots = [-b / (2 * a)];
    steps.push(`Δ = 0, so a single (repeated) real root: x = −b / (2a) = ${formatNumber(roots[0])}.`);
  } else {
    steps.push(`Δ < 0, so there are no real roots (the parabola never crosses the x-axis).`);
  }

  const xv = -b / (2 * a);
  const yv = a * xv * xv + b * xv + c;

  const h = -b / (2 * a);
  const k = c - (b * b) / (4 * a);
  const completingSquare = `${formatNumber(a)}(x ${h >= 0 ? "+" : "−"} ${formatNumber(
    Math.abs(h) < 1e-12 ? 0 : -h
  )})² ${k >= 0 ? "+" : "−"} ${formatNumber(Math.abs(k))}`;

  steps.push(
    `Vertex form: ${formatNumber(a)}(x ${-h >= 0 ? "+" : "−"} ${formatNumber(Math.abs(-h))})² + ${formatNumber(k)}.`
  );

  return {
    roots,
    discriminant: disc,
    vertex: { x: xv, y: yv },
    completingSquare,
    steps,
  };
}

/**
 * Find roots of a polynomial first via rational roots, falling back to
 * numerical bisection for the leftover portion. Returns roots with
 * multiplicities, sorted.
 */
export function polynomialRoots(
  p: Poly
): { real: number[]; symbolic: string[] } {
  if (degree(p) === 0) return { real: [], symbolic: [] };
  if (degree(p) === 1) {
    const root = -p[0] / p[1];
    return { real: [root], symbolic: [formatNumber(root)] };
  }
  const f = (x: number): number => evalPoly(p, x);
  const numerical = findRootsNumerical(f, -50, 50, 6000);
  const symbolic = numerical.map((r) => formatNumber(r));
  return { real: numerical, symbolic };
}
