/**
 * @file polynomial.ts
 * @description Single-variable polynomial helpers used by the algebra tools.
 *
 * Polynomials are represented as coefficient arrays from lowest to highest
 * power, e.g. `[3, -2, 1]` = `1·x² − 2x + 3`.
 *
 * Intentionally lean: we only implement what the algebra tools need —
 * normalisation, arithmetic, rational-root factoring, and pretty-printing.
 */

export type Poly = number[];

/** Strip trailing zeros and keep at least one coefficient. */
export function trim(p: Poly): Poly {
  const out = [...p];
  while (out.length > 1 && Math.abs(out[out.length - 1]) < 1e-12) out.pop();
  return out;
}

/** Degree of a polynomial (after trimming). */
export function degree(p: Poly): number {
  const t = trim(p);
  return t.length - 1;
}

/** Evaluate the polynomial at `x`. */
export function evalPoly(p: Poly, x: number): number {
  let acc = 0;
  for (let i = p.length - 1; i >= 0; i--) acc = acc * x + p[i];
  return acc;
}

/** Subtract b from a (coefficient-wise, with padding). */
export function sub(a: Poly, b: Poly): Poly {
  const n = Math.max(a.length, b.length);
  const out: Poly = Array.from({ length: n }, (_, i) => (a[i] ?? 0) - (b[i] ?? 0));
  return trim(out);
}

/** Add two polynomials. */
export function add(a: Poly, b: Poly): Poly {
  const n = Math.max(a.length, b.length);
  const out: Poly = Array.from({ length: n }, (_, i) => (a[i] ?? 0) + (b[i] ?? 0));
  return trim(out);
}

/**
 * Divide polynomial `p` by `(x - r)` assuming `r` is a root (synthetic
 * division). Returns the quotient, or `null` if the remainder is too
 * large (i.e. `r` isn't really a root).
 */
export function divideByRoot(p: Poly, r: number): Poly | null {
  const coeffs = [...p];
  const n = coeffs.length;
  if (n < 2) return null;
  const out = new Array<number>(n - 1).fill(0);
  let carry = coeffs[n - 1];
  out[n - 2] = carry;
  for (let i = n - 2; i >= 1; i--) {
    carry = coeffs[i] + carry * r;
    out[i - 1] = carry;
  }
  const remainder = coeffs[0] + carry * r;
  if (Math.abs(remainder) > 1e-6) return null;
  return trim(out);
}

/** Integer factors of `Math.abs(n)`, including 1 and |n|. Returns a sorted array. */
function integerFactors(n: number): number[] {
  const abs = Math.round(Math.abs(n));
  if (abs === 0) return [0];
  const out: number[] = [];
  for (let i = 1; i <= abs; i++) if (abs % i === 0) out.push(i);
  return out;
}

/**
 * Try to find all rational roots of an integer-coefficient polynomial via
 * the rational-root theorem. Returns a multiset of rational roots (with
 * multiplicity) in ascending order, plus the polynomial remaining after
 * factoring them out. Non-integer / irrational roots are not returned.
 */
export function rationalRoots(
  p: Poly
): { roots: { num: number; den: number }[]; remaining: Poly } {
  let work = trim(p);
  const found: { num: number; den: number }[] = [];
  if (degree(work) < 1) return { roots: found, remaining: work };

  // Require integer (or near-integer) coefficients.
  const isInt = work.every((c) => Math.abs(c - Math.round(c)) < 1e-8);
  if (!isInt) return { roots: found, remaining: work };
  work = work.map((c) => Math.round(c));

  let changed = true;
  while (changed && degree(work) >= 1) {
    changed = false;
    const lead = Math.round(work[work.length - 1]);
    let constant = Math.round(work[0]);
    if (constant === 0) {
      // x is a root
      found.push({ num: 0, den: 1 });
      work = work.slice(1);
      changed = true;
      continue;
    }
    const ps = integerFactors(constant);
    const qs = integerFactors(lead === 0 ? 1 : lead);
    outer: for (const q of qs) {
      for (const pp of ps) {
        for (const sign of [1, -1]) {
          const num = sign * pp;
          const den = q;
          const r = num / den;
          if (Math.abs(evalPoly(work, r)) < 1e-6) {
            // Divide out (x - r), then as rational root we store (num/den).
            const quot = divideByRoot(work, r);
            if (quot) {
              found.push({ num: sign * pp, den: q });
              work = quot;
              changed = true;
              break outer;
            }
          }
        }
      }
    }
    constant = Math.round(work[0]);
  }

  found.sort((a, b) => a.num / a.den - b.num / b.den);
  return { roots: found, remaining: work };
}

/** Format a rational as "p/q" or "p" (integer). */
export function formatRational(r: { num: number; den: number }): string {
  if (r.den === 1) return String(r.num);
  if (r.num === 0) return "0";
  const g = gcd(Math.abs(r.num), Math.abs(r.den));
  return `${r.num / g}/${r.den / g}`;
}

function gcd(a: number, b: number): number {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a || 1;
}

/** Format a coefficient polynomial as `"a·x^n + …"` using pretty notation. */
export function formatPoly(p: Poly, variable: string = "x"): string {
  const t = trim(p);
  if (t.length === 1 && t[0] === 0) return "0";
  const parts: string[] = [];
  for (let i = t.length - 1; i >= 0; i--) {
    const c = t[i];
    if (Math.abs(c) < 1e-12) continue;
    const sign = c < 0 ? "−" : parts.length === 0 ? "" : "+";
    const mag = Math.abs(c);
    const coefStr = mag === 1 && i !== 0 ? "" : formatNumber(mag);
    let term: string;
    if (i === 0) term = coefStr || "0";
    else if (i === 1) term = `${coefStr}${variable}`;
    else term = `${coefStr}${variable}^${i}`;
    parts.push(`${sign}${parts.length === 0 ? "" : " "}${term}`.trim());
  }
  return parts.join(" ");
}

/** Pretty-print a number, stripping trailing zeros and using a short form. */
export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return n > 0 ? "∞" : "-∞";
  if (Math.abs(n) < 1e-12) return "0";
  const rounded = Math.round(n * 1e6) / 1e6;
  if (Math.abs(rounded - Math.round(rounded)) < 1e-9) return String(Math.round(rounded));
  return rounded
    .toFixed(4)
    .replace(/0+$/, "")
    .replace(/\.$/, "");
}
