import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PostChartSpec } from "../../lib/posts";
import { EASE_OUT } from "../../lib/motion";
import { localized, renderRich } from "./ArticleRich";

/**
 * ArticleChart: a chart inside an article (recharts), drawn on the site
 * tokens so it reads in the light theme as well as the dark one.
 *
 * Forms
 * - bar    one series or several side by side. Long or many category names
 *          turn the columns into horizontal bars, so no name is ever dropped
 * - line   one series or several
 * - area   one series, the fill a light wash of the signal colour
 * - pie    a ring, with every slice named and valued beside it
 *
 * What stays the same in every form
 * - Colour comes only from the tokens. The first series is the signal colour;
 *   the others are the violet, the amber and the ink of the same palette,
 *   an order checked for colour-blind separation on both themes. Text never
 *   wears a series colour.
 * - Two or more series always get a legend; a few values are also written on
 *   the marks; every value is in the tooltip and in a table for screen
 *   readers and crawlers, which is also what the prerendered page carries.
 * - The plot is always left to right (`dir="ltr"`), in both languages.
 * - The plot is drawn in once, when it scrolls into view, with a clip-path
 *   wipe along the direction the marks grow (the ring turns into place).
 *   Under reduced motion it fades.
 * - The source line sits under the plot.
 *
 * Props
 * - chart  the PostChartSpec from the post
 * - isAr   Arabic labels and the Arabic title and source
 */
export interface ArticleChartProps {
  chart: PostChartSpec;
  isAr: boolean;
}

/**
 * Series colours in fixed order, all derived from the theme tokens. They are
 * declared once on the figure as custom properties, so every mark, swatch
 * and tooltip dot refers to them with a plain `var()`.
 */
const SERIES_VARS = {
  "--chart-1": "var(--signal)",
  "--chart-2": "color-mix(in oklab, var(--violet) 75%, var(--ink))",
  "--chart-3": "var(--warn)",
  "--chart-4": "var(--ink)",
  "--chart-5": "color-mix(in oklab, var(--ink-3) 50%, var(--paper-3))",
} as React.CSSProperties;
const SERIES = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;
const colorAt = (i: number) => SERIES[i % SERIES.length];

const AXIS = { fill: "var(--ink-3)", fontSize: 12 } as const;
const GRID = "var(--rule)";
const BASELINE = "var(--rule-strong)";
/** The panel the chart sits on; used for the gap between touching marks. */
const SURFACE = "var(--paper-2)";

type Row = { label: string } & Record<string, number | string>;

interface TipEntry {
  name: string;
  value: number;
  color: string;
}

/** The hover card. Values lead, names follow, the swatch carries identity. */
function Tip({ heading, entries, fmt }: { heading?: string; entries: TipEntry[]; fmt: (v: number) => string }) {
  return (
    <div className="rounded-xl border border-rule-strong bg-paper px-fib-13 py-fib-8 text-start text-xs leading-snug text-ink shadow-lg">
      {heading ? (
        <p dir="auto" className="font-semibold">
          {heading}
        </p>
      ) : null}
      <ul className={heading ? "mt-fib-5 space-y-fib-5" : "space-y-fib-5"}>
        {entries.map((entry, i) => (
          <li key={i} className="flex items-center gap-fib-8">
            <span
              aria-hidden
              className="h-2 w-2 flex-none rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name ? (
              <span dir="auto" className="text-ink-2">
                {entry.name}
              </span>
            ) : null}
            <span className="ms-auto ps-fib-13 font-semibold tabular-nums">{fmt(entry.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ArticleChart({ chart, isAr }: ArticleChartProps) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });

  // The plot width, for how much room a category name may take. It starts
  // from a desktop guess and is measured after mount (the plot itself is only
  // drawn on the client, so this never changes the prerendered markup).
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth || 640));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Several series side by side (bar or line): points arrive as
  // `{ label, values: { [series]: n } }` and are flattened to the
  // `{ label, [series]: n }` rows recharts expects.
  const multi = Boolean(chart?.series?.length) && (chart.type === "bar" || chart.type === "line");
  const series = multi ? (chart.series ?? []).filter(Boolean) : [];
  const multiRows: Row[] = multi
    ? (chart.data ?? []).filter((d) => d && d.values).map((d) => ({ label: d.label, ...d.values }))
    : [];
  const singleRows: Row[] = multi
    ? []
    : (Array.isArray(chart?.data) ? chart.data : [])
        .filter((d) => d && typeof d.value === "number")
        .map((d) => ({ label: d.label, value: d.value as number }));

  if (multi ? series.length === 0 || multiRows.length === 0 : singleRows.length === 0) return null;

  const rows = multi ? multiRows : singleRows;
  const keys = multi ? series : ["value"];
  const type = multi ? chart.type : chart.type || "bar";
  const title = localized(chart.title, isAr);
  const source = localized(chart.source, isAr);
  const unit = chart.unit || "";
  const fmt = (v: number) => `${v}${unit}`;

  const values = rows.flatMap((r) => keys.map((k) => Number(r[k])).filter((n) => Number.isFinite(n)));
  const peak = values.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const longest = rows.reduce((m, r) => Math.max(m, String(r.label ?? "").length), 0);
  const marks = rows.length * keys.length;

  const isBar = type === "bar";
  const isPie = type === "pie";
  // Horizontal bars when the names are long or many: they then read in full
  // on a phone, where columns would have to drop or overlap them.
  const sideways = isBar && (rows.length > 5 || longest > 14);
  const labelled = isBar && marks <= 14;
  const valueRoom = fmt(Math.round(peak)).length * 7.5 + 16;
  const yWidth = Math.min(88, Math.max(44, valueRoom));
  const nameWidth = Math.round(Math.min(150, Math.max(64, longest * 6.6 + 14), width * 0.38));
  const tickWidth = Math.max(40, Math.floor((width - yWidth - 24) / rows.length) - 10);
  const lastIndex = rows.length - 1;

  const plotStyle: React.CSSProperties | undefined = sideways
    ? { height: rows.length * (multi ? keys.length * 19 + 20 : 40) + 44 }
    : undefined;

  const colorOfSeries = (name: string) => colorAt(Math.max(0, keys.indexOf(name)));

  const tooltip = (
    <Tooltip
      isAnimationActive={!reduce}
      cursor={
        isBar
          ? { fill: "var(--signal)", fillOpacity: 0.08 }
          : { stroke: BASELINE, strokeWidth: 1 }
      }
      content={(props: any) => {
        if (!props?.active || !props.payload?.length) return null;
        const entries: TipEntry[] = props.payload.map((p: any) => ({
          name: multi ? String(p.name ?? "") : isPie ? String(p.name ?? "") : "",
          value: Number(p.value),
          color: isPie
            ? colorAt(Math.max(0, rows.findIndex((r) => r.label === p.name)))
            : colorOfSeries(String(p.dataKey ?? "")),
        }));
        return <Tip heading={isPie ? undefined : String(props.label ?? "")} entries={entries} fmt={fmt} />;
      }}
    />
  );

  /** The value written at the end of a single line or area. */
  const EndValue = (props: any) => {
    const { x, y, value, index } = props;
    if (index !== lastIndex || x == null || y == null) return null;
    return (
      <text x={Number(x) + 10} y={Number(y)} dy={4} fill="var(--ink)" fontSize={12} fontWeight={600}>
        {fmt(Number(value))}
      </text>
    );
  };

  const dot = (color: string) =>
    rows.length > 14 ? false : { r: 4, fill: color, stroke: SURFACE, strokeWidth: 2 };
  const activeDot = (color: string) => ({ r: 6, fill: color, stroke: SURFACE, strokeWidth: 2 });

  const categoryAxis = sideways ? (
    <YAxis
      type="category"
      dataKey="label"
      width={nameWidth}
      interval={0}
      tick={{ ...AXIS, width: nameWidth - 12 }}
      tickLine={false}
      axisLine={{ stroke: BASELINE }}
    />
  ) : (
    <XAxis
      dataKey="label"
      tick={isBar ? { ...AXIS, width: tickWidth } : AXIS}
      interval={isBar ? 0 : "preserveStartEnd"}
      minTickGap={12}
      height={isBar && longest > 8 ? 50 : 32}
      tickMargin={8}
      tickLine={false}
      axisLine={{ stroke: BASELINE }}
    />
  );
  const valueAxis = sideways ? (
    <XAxis type="number" tick={AXIS} tickFormatter={fmt} tickLine={false} axisLine={false} />
  ) : (
    <YAxis tick={AXIS} tickFormatter={fmt} width={yWidth} tickLine={false} axisLine={false} />
  );
  const grid = <CartesianGrid stroke={GRID} vertical={sideways} horizontal={!sideways} />;

  let plot: React.ReactElement;
  if (isPie) {
    plot = (
      <PieChart>
        {tooltip}
        <Pie
          data={rows}
          dataKey="value"
          nameKey="label"
          cx="50%"
          cy="50%"
          innerRadius="58%"
          outerRadius="92%"
          paddingAngle={1}
          stroke={SURFACE}
          strokeWidth={2}
          isAnimationActive={false}
        >
          {rows.map((_, i) => (
            <Cell key={i} fill={colorAt(i)} />
          ))}
        </Pie>
      </PieChart>
    );
  } else if (type === "line") {
    const endRoom = multi ? 14 : fmt(Number(rows[lastIndex]?.value ?? 0)).length * 7.5 + 18;
    plot = (
      <LineChart data={rows} margin={{ top: 14, right: endRoom, left: 0, bottom: 0 }}>
        {grid}
        {categoryAxis}
        {valueAxis}
        {tooltip}
        {keys.map((key, i) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={colorAt(i)}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            dot={dot(colorAt(i))}
            activeDot={activeDot(colorAt(i))}
            isAnimationActive={false}
          >
            {multi ? null : <LabelList dataKey={key} content={EndValue} />}
          </Line>
        ))}
      </LineChart>
    );
  } else if (type === "area") {
    const endRoom = fmt(Number(rows[lastIndex]?.value ?? 0)).length * 7.5 + 18;
    plot = (
      <AreaChart data={rows} margin={{ top: 14, right: endRoom, left: 0, bottom: 0 }}>
        {grid}
        {categoryAxis}
        {valueAxis}
        {tooltip}
        <Area
          type="monotone"
          dataKey="value"
          stroke={colorAt(0)}
          strokeWidth={2}
          fill={colorAt(0)}
          fillOpacity={0.12}
          dot={dot(colorAt(0))}
          activeDot={activeDot(colorAt(0))}
          isAnimationActive={false}
        >
          <LabelList dataKey="value" content={EndValue} />
        </Area>
      </AreaChart>
    );
  } else {
    plot = (
      <BarChart
        data={rows}
        layout={sideways ? "vertical" : "horizontal"}
        margin={{ top: labelled && !sideways ? 22 : 8, right: sideways ? (labelled ? valueRoom : 12) : 8, left: 0, bottom: 0 }}
        barGap={3}
        barCategoryGap="22%"
      >
        {grid}
        {categoryAxis}
        {valueAxis}
        {tooltip}
        {keys.map((key, i) => (
          <Bar
            key={key}
            dataKey={key}
            fill={colorAt(i)}
            radius={sideways ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            maxBarSize={sideways ? 16 : 26}
            isAnimationActive={false}
          >
            {labelled ? (
              <LabelList
                dataKey={key}
                position={sideways ? "right" : "top"}
                formatter={(v: number) => fmt(Number(v))}
                fill="var(--ink-2)"
                fontSize={11}
                fontWeight={600}
              />
            ) : null}
          </Bar>
        ))}
      </BarChart>
    );
  }

  // The wipe follows the way the marks grow: columns rise, everything else
  // runs from the left (the plot is always left to right).
  const closed = isBar && !sideways ? "inset(100% 0% 0% 0%)" : "inset(0% 100% 0% 0%)";
  const reveal = isPie
    ? {
        initial: { opacity: 0, scale: 0.9, rotate: -24 },
        animate: seen ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.9, rotate: -24 },
        transition: reduce
          ? { scale: { duration: 0 }, rotate: { duration: 0 }, opacity: { duration: 0.3 } }
          : { duration: 1.1, ease: EASE_OUT, opacity: { duration: 0.4 } },
      }
    : {
        initial: { opacity: 0, clipPath: closed },
        animate: seen
          ? { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }
          : { opacity: 0, clipPath: closed },
        transition: reduce
          ? { clipPath: { duration: 0 }, opacity: { duration: 0.3 } }
          : { clipPath: { duration: 1.3, ease: EASE_OUT, delay: 0.1 }, opacity: { duration: 0.25 } },
      };

  const plotLabel = title || (isAr ? "رسم بياني" : "Chart");
  const valueHeading = title || unit || (isAr ? "القيمة" : "Value");

  return (
    <figure
      className="my-fib-34 rounded-3xl border border-rule bg-paper-2/80 p-fib-21 sm:p-fib-34"
      style={SERIES_VARS}
    >
      {title ? (
        <figcaption className="t-title text-lg sm:text-xl">{title}</figcaption>
      ) : null}

      {/* identity for two or more series is never colour alone */}
      {multi && keys.length > 1 ? (
        <ul className="mt-fib-13 flex flex-wrap gap-x-fib-21 gap-y-fib-8">
          {keys.map((key, i) => (
            <li key={key} className="inline-flex items-center gap-fib-8 text-sm text-ink-2">
              <span
                aria-hidden
                className="h-2.5 w-2.5 flex-none rounded-[3px]"
                style={{ backgroundColor: colorAt(i) }}
              />
              {key}
            </li>
          ))}
        </ul>
      ) : null}

      <div className={isPie ? "mt-fib-21 grid items-center gap-x-fib-34 gap-y-fib-21 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]" : "mt-fib-21"}>
        <div
          ref={ref}
          dir="ltr"
          role="img"
          aria-label={plotLabel}
          className={`relative ${
            isPie ? "mx-auto aspect-square w-full max-w-[16.5rem]" : sideways ? "w-full" : "h-72 w-full sm:h-80"
          }`}
          style={plotStyle}
        >
          <motion.div className={`absolute inset-0 ${isPie ? "" : "reveal-clip"}`} {...reveal}>
            <ResponsiveContainer width="100%" height="100%">
              {plot}
            </ResponsiveContainer>
          </motion.div>
        </div>

        {isPie ? (
          <ul className="border-t border-rule">
            {rows.map((row, i) => (
              <li
                key={i}
                className="flex items-center gap-fib-13 border-b border-rule py-fib-8 text-base text-ink-2"
              >
                <span
                  aria-hidden
                  className="h-2.5 w-2.5 flex-none rounded-[3px]"
                  style={{ backgroundColor: colorAt(i) }}
                />
                <span className="min-w-0">{row.label}</span>
                <span dir="ltr" className="ms-auto ps-fib-13 font-semibold tabular-nums text-ink">
                  {fmt(Number(row.value))}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* The same numbers as a table: what a screen reader and a crawler read. */}
      <table className="sr-only">
        <caption>{plotLabel}</caption>
        <thead>
          <tr>
            <td />
            {keys.map((key) => (
              <th key={key} scope="col">
                {multi ? key : valueHeading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              <th scope="row">{row.label}</th>
              {keys.map((key) => (
                <td key={key}>{Number.isFinite(Number(row[key])) ? fmt(Number(row[key])) : ""}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {source ? (
        <p className="mt-fib-21 border-t border-rule pt-fib-13 text-xs leading-relaxed text-ink-3">
          {isAr ? "المصدر: " : "Source: "}
          {renderRich(source)}
        </p>
      ) : null}
    </figure>
  );
}
