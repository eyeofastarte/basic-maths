/**
 * @file FunctionPlot.tsx
 * @description Lightweight SVG plotter used by every calculus tool.
 *
 * Given one or more curves (functions of a single variable), an x-window, and
 * an optional y-window, it draws gridlines, axes with tick labels, and each
 * curve sampled at a uniform resolution. The component is pure — it does not
 * depend on any state management and can be used inside any page.
 */

import type { ReactElement, ReactNode } from "react";
import { useMemo } from "react";

/** One curve to be drawn on the plot. */
export interface PlotCurve {
  /** Target function sampled across the x-window. */
  fn: (x: number) => number;
  /** Stroke colour (CSS colour string). */
  color: string;
  /** Stroke width in CSS pixels. Defaults to `2`. */
  width?: number;
  /** SVG `stroke-dasharray` value. */
  dash?: string;
  /** Optional human-readable name (for accessibility/labels). */
  label?: string;
}

/** A single marker (dot + optional label) rendered over the curves. */
export interface PlotMarker {
  x: number;
  y: number;
  color: string;
  label?: string;
  /** Radius in CSS pixels. Defaults to `5`. */
  radius?: number;
}

export interface FunctionPlotProps {
  curves: PlotCurve[];
  /** Visible x range. */
  xMin: number;
  xMax: number;
  /** Optional fixed y range. If omitted, auto-fits to the first curve. */
  yMin?: number;
  yMax?: number;
  /** Number of sample points per curve. Defaults to `401`. */
  samples?: number;
  /** Optional markers (dots) rendered on top of the curves. */
  markers?: PlotMarker[];
  /** Extra SVG content rendered inside the plot area (in data coords). */
  overlay?: (toSx: (x: number) => number, toSy: (y: number) => number) => ReactNode;
  /** CSS height of the SVG. Defaults to `320px`. */
  height?: number;
  /** Optional accessible title. */
  ariaLabel?: string;
  /** Optional caption rendered under the plot. */
  caption?: ReactNode;
}

/** Clamp utility (used to bound absurdly tall curves so they stay visible). */
function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Build an SVG path string from raw sample points, breaking at non-finite values. */
function buildPath(
  samples: Array<[number, number]>,
  toSx: (x: number) => number,
  toSy: (y: number) => number,
  yMin: number,
  yMax: number
): string {
  let d = "";
  let pen = false;
  const yLo = yMin - (yMax - yMin);
  const yHi = yMax + (yMax - yMin);
  for (const [x, y] of samples) {
    if (!Number.isFinite(y) || y < yLo || y > yHi) {
      pen = false;
      continue;
    }
    const sx = toSx(x);
    const sy = toSy(clamp(y, yLo, yHi));
    if (!pen) {
      d += `M ${sx.toFixed(2)} ${sy.toFixed(2)} `;
      pen = true;
    } else {
      d += `L ${sx.toFixed(2)} ${sy.toFixed(2)} `;
    }
  }
  return d;
}

/**
 * Generates nicely-rounded tick values between `min` and `max`.
 *
 * @param min - Lower bound.
 * @param max - Upper bound.
 * @param target - Approximate number of ticks. Defaults to `7`.
 */
function niceTicks(min: number, max: number, target: number = 7): number[] {
  const span = max - min;
  if (span <= 0) return [min];
  const raw = span / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  let step: number;
  if (norm < 1.5) step = 1 * mag;
  else if (norm < 3) step = 2 * mag;
  else if (norm < 7) step = 5 * mag;
  else step = 10 * mag;
  const start = Math.ceil(min / step) * step;
  const out: number[] = [];
  for (let v = start; v <= max + step * 1e-9; v += step) {
    out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  }
  return out;
}

/**
 * Pure SVG 2D plotter. Handles its own sampling, auto y-fitting (when
 * `yMin`/`yMax` not given), grid lines, tick labels, and curve clipping.
 *
 * @param props - See {@link FunctionPlotProps}.
 * @returns An `<svg>` element.
 */
export function FunctionPlot(props: FunctionPlotProps): ReactElement {
  const {
    curves,
    xMin,
    xMax,
    samples = 401,
    markers = [],
    overlay,
    height = 320,
    ariaLabel,
    caption,
  } = props;

  const { allSamples, yMin, yMax } = useMemo(() => {
    const perCurve: Array<Array<[number, number]>> = curves.map(() => []);
    let yLo = Number.POSITIVE_INFINITY;
    let yHi = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < samples; i++) {
      const x = xMin + (i / (samples - 1)) * (xMax - xMin);
      curves.forEach((curve, idx) => {
        let y: number;
        try {
          y = curve.fn(x);
        } catch {
          y = NaN;
        }
        perCurve[idx].push([x, y]);
        if (Number.isFinite(y)) {
          if (y < yLo) yLo = y;
          if (y > yHi) yHi = y;
        }
      });
    }
    if (!Number.isFinite(yLo) || !Number.isFinite(yHi)) {
      yLo = -1;
      yHi = 1;
    }
    let finalYMin: number;
    let finalYMax: number;
    if (props.yMin !== undefined && props.yMax !== undefined) {
      finalYMin = props.yMin;
      finalYMax = props.yMax;
    } else {
      const span = Math.max(yHi - yLo, 1e-6);
      const pad = span * 0.12;
      finalYMin = yLo - pad;
      finalYMax = yHi + pad;
      if (Math.abs(finalYMax - finalYMin) < 1e-9) {
        finalYMin -= 1;
        finalYMax += 1;
      }
    }
    return { allSamples: perCurve, yMin: finalYMin, yMax: finalYMax };
  }, [curves, xMin, xMax, samples, props.yMin, props.yMax]);

  const padLeft = 44;
  const padRight = 12;
  const padTop = 14;
  const padBottom = 28;
  const viewW = 640;
  const viewH = height;
  const innerW = viewW - padLeft - padRight;
  const innerH = viewH - padTop - padBottom;

  const toSx = (x: number): number =>
    padLeft + ((x - xMin) / (xMax - xMin)) * innerW;
  const toSy = (y: number): number =>
    padTop + innerH - ((y - yMin) / (yMax - yMin)) * innerH;

  const xTicks = niceTicks(xMin, xMax);
  const yTicks = niceTicks(yMin, yMax);

  const axisX0 = xMin <= 0 && xMax >= 0 ? toSx(0) : null;
  const axisY0 = yMin <= 0 && yMax >= 0 ? toSy(0) : null;

  return (
    <figure>
      <svg
        viewBox={`0 0 ${viewW} ${viewH}`}
        className="w-full h-auto block"
        role="img"
        aria-label={ariaLabel ?? "Function plot"}
      >
        {/* Plot background */}
        <rect
          x={padLeft}
          y={padTop}
          width={innerW}
          height={innerH}
          className="fill-white dark:fill-slate-900"
        />

        {/* Gridlines */}
        <g className="stroke-slate-200 dark:stroke-slate-700/60" strokeWidth={1}>
          {xTicks.map((t) => (
            <line key={`gx-${t}`} x1={toSx(t)} x2={toSx(t)} y1={padTop} y2={padTop + innerH} />
          ))}
          {yTicks.map((t) => (
            <line key={`gy-${t}`} y1={toSy(t)} y2={toSy(t)} x1={padLeft} x2={padLeft + innerW} />
          ))}
        </g>

        {/* Axes through origin */}
        <g className="stroke-slate-400 dark:stroke-slate-500" strokeWidth={1.25}>
          {axisY0 !== null ? (
            <line x1={padLeft} x2={padLeft + innerW} y1={axisY0} y2={axisY0} />
          ) : null}
          {axisX0 !== null ? (
            <line y1={padTop} y2={padTop + innerH} x1={axisX0} x2={axisX0} />
          ) : null}
        </g>

        {/* Tick labels */}
        <g className="fill-slate-500 dark:fill-slate-400" fontSize={10} fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
          {xTicks.map((t) => (
            <text key={`tx-${t}`} x={toSx(t)} y={padTop + innerH + 14} textAnchor="middle">
              {formatTick(t)}
            </text>
          ))}
          {yTicks.map((t) => (
            <text key={`ty-${t}`} x={padLeft - 6} y={toSy(t) + 3} textAnchor="end">
              {formatTick(t)}
            </text>
          ))}
        </g>

        {/* Frame */}
        <rect
          x={padLeft}
          y={padTop}
          width={innerW}
          height={innerH}
          fill="none"
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth={1}
        />

        {/* Overlay (data coordinates) */}
        {overlay ? (
          <g clipPath="url(#plot-clip)">
            <defs>
              <clipPath id="plot-clip">
                <rect x={padLeft} y={padTop} width={innerW} height={innerH} />
              </clipPath>
            </defs>
            {overlay(toSx, toSy)}
          </g>
        ) : null}

        {/* Curves */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {curves.map((curve, i) => {
            const d = buildPath(allSamples[i], toSx, toSy, yMin, yMax);
            return (
              <path
                key={i}
                d={d}
                stroke={curve.color}
                strokeWidth={curve.width ?? 2}
                strokeDasharray={curve.dash}
              >
                {curve.label ? <title>{curve.label}</title> : null}
              </path>
            );
          })}
        </g>

        {/* Markers */}
        <g>
          {markers.map((m, i) => (
            <g key={i}>
              <circle
                cx={toSx(m.x)}
                cy={toSy(m.y)}
                r={m.radius ?? 5}
                fill={m.color}
                className="stroke-white dark:stroke-slate-900"
                strokeWidth={2}
              />
              {m.label ? (
                <text
                  x={toSx(m.x) + 8}
                  y={toSy(m.y) - 8}
                  fontSize={11}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  className="fill-slate-700 dark:fill-slate-200"
                >
                  {m.label}
                </text>
              ) : null}
            </g>
          ))}
        </g>
      </svg>
      {caption ? (
        <figcaption className="mt-2 text-xs text-slate-500 dark:text-slate-400 text-center">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Formats a tick value for display. Strips trailing zeros and uses fixed decimal. */
function formatTick(v: number): string {
  if (v === 0) return "0";
  const abs = Math.abs(v);
  if (abs >= 1000 || abs < 0.01) return v.toExponential(1);
  const s = v.toFixed(abs < 1 ? 2 : abs < 10 ? 1 : 0);
  return s.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1");
}
