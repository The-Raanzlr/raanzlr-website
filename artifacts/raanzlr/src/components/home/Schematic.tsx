import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { EASE_OUT } from "../../lib/motion";

/**
 * Node-and-flow schematics: the brand's replacement for stock "AI" imagery.
 *
 * A schematic is data (nodes on a grid and the wires between them), so every
 * diagram on the site is drawn by the same hand: hairline wires, rounded
 * nodes, 1.5px icons, one node in the signal colour. On entry the nodes settle
 * in and the wires draw; then a dash travels each wire a few times to show
 * which way the work flows, and stops. Hovering or re-entering replays it.
 *
 * Icons are never mirrored. In RTL the layout mirrors (flow follows reading
 * direction) and each node's contents are flipped back.
 */

export type NodeKind = "plain" | "signal" | "emblem";

export interface SNode {
  id: string;
  x: number;
  y: number;
  kind?: NodeKind;
  icon?: LucideIcon;
  /** Short Latin token such as CRM or API. Stays Latin in Arabic, like any tech name. */
  text?: string;
  w?: number;
  h?: number;
}

export interface SWire {
  from: string;
  to: string;
  /** h/v: straight. hvh/vhv: one dog-leg through the midpoint. */
  via?: "h" | "v" | "hvh" | "vhv";
}

export interface SchematicSpec {
  width: number;
  height: number;
  nodes: SNode[];
  wires: SWire[];
}

const NODE = 44;
const CORNER = 9;

/** Polyline to an SVG path with rounded corners. */
function roundedPath(points: Array<[number, number]>, r: number) {
  if (points.length < 2) return "";
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const [nx, ny] = points[i + 1];
    const inLen = Math.hypot(cx - px, cy - py);
    const outLen = Math.hypot(nx - cx, ny - cy);
    if (!inLen || !outLen) continue;
    const rr = Math.min(r, inLen / 2, outLen / 2);
    const ax = cx - ((cx - px) / inLen) * rr;
    const ay = cy - ((cy - py) / inLen) * rr;
    const bx = cx + ((nx - cx) / outLen) * rr;
    const by = cy + ((ny - cy) / outLen) * rr;
    d += ` L ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`;
  }
  const last = points[points.length - 1];
  return `${d} L ${last[0]} ${last[1]}`;
}

function wirePath(a: SNode, b: SNode, via: SWire["via"]) {
  const aw = (a.w ?? NODE) / 2;
  const ah = (a.h ?? NODE) / 2;
  const bw = (b.w ?? NODE) / 2;
  const bh = (b.h ?? NODE) / 2;
  const sx = Math.sign(b.x - a.x) || 1;
  const sy = Math.sign(b.y - a.y) || 1;
  const route = via ?? (a.y === b.y ? "h" : a.x === b.x ? "v" : "hvh");

  if (route === "h") return roundedPath([[a.x + sx * aw, a.y], [b.x - sx * bw, b.y]], 0);
  if (route === "v") return roundedPath([[a.x, a.y + sy * ah], [b.x, b.y - sy * bh]], 0);
  if (route === "hvh") {
    const start = a.x + sx * aw;
    const end = b.x - sx * bw;
    const mid = (start + end) / 2;
    return roundedPath([[start, a.y], [mid, a.y], [mid, b.y], [end, b.y]], CORNER);
  }
  const start = a.y + sy * ah;
  const end = b.y - sy * bh;
  const mid = (start + end) / 2;
  return roundedPath([[a.x, start], [a.x, mid], [b.x, mid], [b.x, end]], CORNER);
}

interface SchematicProps {
  spec: SchematicSpec;
  /** Mirror the layout for right-to-left reading. */
  flip?: boolean;
  className?: string;
  /** Seconds before the entrance starts. */
  delay?: number;
}

export default function Schematic({ spec, flip = false, className = "", delay = 0 }: SchematicProps) {
  const reduce = useReducedMotion();
  const byId = new Map(spec.nodes.map((n) => [n.id, n]));

  return (
    <svg
      viewBox={`0 0 ${spec.width} ${spec.height}`}
      className={className}
      aria-hidden="true"
      focusable="false"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      {/* wires */}
      {spec.wires.map((wire, i) => {
        const a = byId.get(wire.from);
        const b = byId.get(wire.to);
        if (!a || !b) return null;
        const d = wirePath(a, b, wire.via);
        const start = delay + 0.25 + i * 0.07;
        return (
          <g key={`${wire.from}-${wire.to}`} fill="none" strokeLinecap="round">
            <motion.path
              d={d}
              stroke="var(--rule-strong)"
              strokeWidth={1.25}
              initial={reduce ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: start }}
            />
            {/* The travelling dash. The path is normalised to length 100 and the
                dash starts and ends just outside it, so nothing is left parked
                on the wire when the run is over. */}
            {!reduce && (
              <path
                d={d}
                pathLength={100}
                stroke="var(--signal)"
                strokeWidth={1.75}
                strokeDasharray="10 100"
                style={{
                  strokeDashoffset: 10,
                  animation: `wire-flow 1.7s linear ${start + 0.6 + i * 0.22}s 4 both`,
                }}
              />
            )}
          </g>
        );
      })}

      {/* nodes */}
      {spec.nodes.map((n, i) => {
        const w = n.w ?? NODE;
        const h = n.h ?? NODE;
        const kind = n.kind ?? "plain";
        const Icon = n.icon;
        const stroke = kind === "plain" ? "var(--rule-strong)" : "var(--signal)";
        const fill =
          kind === "emblem" ? "var(--plate)" : kind === "signal" ? "var(--signal-soft)" : "var(--paper-2)";
        const inkColor = kind === "signal" ? "var(--signal-text)" : "var(--ink-2)";
        return (
          <motion.g
            key={n.id}
            initial={reduce ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT, delay: delay + i * 0.06 }}
          >
            <rect
              x={n.x - w / 2}
              y={n.y - h / 2}
              width={w}
              height={h}
              rx={11}
              fill={fill}
              stroke={stroke}
              strokeWidth={1.25}
            />
            {/* contents are flipped back so icons and text never read mirrored */}
            <g transform={flip ? `translate(${2 * n.x} 0) scale(-1 1)` : undefined}>
              {kind === "emblem" && (
                <image
                  href="/logo-raanzlr-80.webp"
                  x={n.x - 14}
                  y={n.y - 8}
                  width={28}
                  height={16}
                  preserveAspectRatio="xMidYMid meet"
                />
              )}
              {Icon && kind !== "emblem" && (
                <Icon
                  x={n.x - 10}
                  y={n.y - 10}
                  width={20}
                  height={20}
                  strokeWidth={1.5}
                  color={inkColor}
                />
              )}
              {n.text && (
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  fontFamily="var(--app-font-mono)"
                  fontSize={11.5}
                  fontWeight={500}
                  fill={inkColor}
                  direction="ltr"
                >
                  {n.text}
                </text>
              )}
            </g>
          </motion.g>
        );
      })}
    </svg>
  );
}
