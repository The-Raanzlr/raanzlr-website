import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  CalendarCheck,
  Database,
  Headphones,
  ListChecks,
  MessageSquare,
  MessageSquareText,
  Timer,
  UserCheck,
  UserRound,
} from "lucide-react";
import Words from "../motion/Words";
import Schematic, { type SchematicSpec } from "./Schematic";
import { EASE_OUT, IN_VIEW } from "../../lib/motion";

/**
 * "Why teams choose us": four reasons, one pinned stage.
 *
 * On wide screens the reasons scroll past on one side while a stage stays
 * pinned on the other and redraws itself for whichever reason is at the
 * centre of the screen. Each drawing is made from that reason's own claim:
 *
 *   1. time back        a tangle of manual work goes in, an even rhythm comes out
 *   2. real work        a message is answered, qualified, booked or handed to a person
 *   3. business results four measures, each moving onto its target mark
 *   4. any language     the same layout re-flowing left-to-right and right-to-left
 *
 * Under 64rem nothing pins: each reason carries its own drawing above it.
 * The drawings are wordless on purpose, so they need no translation and make
 * no claim the copy does not. In Arabic the drawings mirror (flow follows the
 * reading direction) but icons and the emblem are flipped back, never mirrored.
 */

interface Feature {
  title: string;
  desc: string;
}

interface DrawingProps {
  reduce: boolean;
  flip: boolean;
}

const STAGE_W = 480;
const STAGE_H = 340;

const mirror = (flip: boolean): React.CSSProperties | undefined =>
  flip ? { transform: "scaleX(-1)" } : undefined;
/** Flips a group back around the vertical line x = cx. */
const unmirror = (flip: boolean, cx: number) =>
  flip ? `translate(${2 * cx} 0) scale(-1 1)` : undefined;

// ── 1 · time back ───────────────────────────────────────────────────────────

const TANGLE =
  "M 22 170 C 58 170 62 96 96 100 C 138 105 132 214 98 208 C 62 202 74 122 122 128 " +
  "C 172 134 160 236 128 232 C 96 228 112 148 158 152 C 190 155 192 170 216 170";

function DiagramTimeBack({ reduce, flip }: DrawingProps) {
  return (
    <svg
      viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
      className="h-full w-full"
      aria-hidden="true"
      focusable="false"
      style={mirror(flip)}
    >
      {/* the tangle: repetitive manual work */}
      <motion.path
        d={TANGLE}
        fill="none"
        stroke="var(--ink-3)"
        strokeWidth={1.5}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.3, ease: EASE_OUT }}
      />
      {/* the system */}
      <motion.g
        initial={reduce ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.7 }}
      >
        <rect x={216} y={148} width={44} height={44} rx={11} fill="var(--plate)" stroke="var(--signal)" strokeWidth={1.25} />
        <g transform={unmirror(flip, 238)}>
          <image href="/logo-raanzlr-80.webp" x={224} y={162} width={28} height={16} />
        </g>
      </motion.g>
      {/* what comes out: one line, an even beat */}
      <motion.path
        d="M 260 170 H 458"
        fill="none"
        stroke="var(--signal)"
        strokeWidth={1.5}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: EASE_OUT, delay: 1.0 }}
      />
      {[300, 340, 380, 420].map((x, i) => (
        <motion.path
          key={x}
          d={`M ${x} 162 V 178`}
          stroke="var(--signal)"
          strokeWidth={1.5}
          strokeLinecap="round"
          initial={reduce ? false : { opacity: 0, scaleY: 0.2 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ duration: 0.35, ease: EASE_OUT, delay: 1.35 + i * 0.16 }}
        />
      ))}
    </svg>
  );
}

// ── 2 · real work ───────────────────────────────────────────────────────────

const REAL_WORK: SchematicSpec = {
  width: STAGE_W,
  height: STAGE_H,
  nodes: [
    { id: "msg", x: 52, y: 170, icon: MessageSquare },
    { id: "core", x: 166, y: 170, kind: "emblem" },
    { id: "answer", x: 300, y: 82, icon: MessageSquareText },
    { id: "qualify", x: 300, y: 170, icon: ListChecks },
    { id: "book", x: 300, y: 258, icon: CalendarCheck },
    { id: "human", x: 424, y: 170, icon: UserRound, kind: "signal" },
  ],
  wires: [
    { from: "msg", to: "core" },
    { from: "core", to: "answer" },
    { from: "core", to: "qualify" },
    { from: "core", to: "book" },
    { from: "qualify", to: "human" },
  ],
};

// ── 3 · business results ────────────────────────────────────────────────────

const MEASURES = [
  { Icon: Timer, y: 74, from: 404, to: 214 }, // response time: comes down
  { Icon: Database, y: 138, from: 150, to: 352 }, // data quality: goes up
  { Icon: Headphones, y: 202, from: 420, to: 250 }, // support load: comes down
  { Icon: UserCheck, y: 266, from: 132, to: 322 }, // lead quality: goes up
];

function DiagramResults({ reduce, flip }: DrawingProps) {
  return (
    <svg
      viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
      className="h-full w-full"
      aria-hidden="true"
      focusable="false"
      style={mirror(flip)}
    >
      {MEASURES.map(({ Icon, y, from, to }, i) => {
        const delay = 0.15 + i * 0.14;
        return (
          <g key={y}>
            <g transform={unmirror(flip, 44)}>
              <Icon x={34} y={y - 10} width={20} height={20} strokeWidth={1.5} color="var(--ink-2)" />
            </g>
            <motion.path
              d={`M 82 ${y} H 446`}
              stroke="var(--rule-strong)"
              strokeWidth={1.25}
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay }}
            />
            {/* the target mark, lit once the measure reaches it */}
            <path d={`M ${to} ${y - 11} V ${y + 11}`} stroke="var(--ink-3)" strokeWidth={1.5} strokeLinecap="round" />
            <motion.path
              d={`M ${to} ${y - 11} V ${y + 11}`}
              stroke="var(--signal)"
              strokeWidth={2}
              strokeLinecap="round"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: delay + 1.25 }}
            />
            <motion.circle
              cy={y}
              r={5.5}
              fill="var(--signal)"
              initial={reduce ? false : { cx: from, opacity: 0 }}
              animate={{ cx: to, opacity: 1 }}
              transition={{
                cx: { duration: 1.1, ease: EASE_OUT, delay: delay + 0.3 },
                opacity: { duration: 0.2, delay: delay + 0.3 },
              }}
            />
          </g>
        );
      })}
    </svg>
  );
}

// ── 4 · any language ────────────────────────────────────────────────────────

const SCRIPTS = [
  { glyph: "A", rtl: false, font: "var(--app-font-display)" },
  { glyph: "ع", rtl: true, font: '"Cairo", "Tajawal", sans-serif' },
  { glyph: "Ş", rtl: false, font: "var(--app-font-display)" },
];
const BARS = [226, 264, 188, 240];

function DiagramLanguages({ reduce }: { reduce: boolean }) {
  const [step, setStep] = useState(0);

  // Walks English → Arabic → Turkish twice and comes to rest. Finite on
  // purpose: nothing on the page loops forever without being asked to.
  useEffect(() => {
    if (reduce) return;
    let count = 0;
    const id = window.setInterval(() => {
      count += 1;
      setStep((s) => (s + 1) % SCRIPTS.length);
      if (count >= SCRIPTS.length * 2) window.clearInterval(id);
    }, 1900);
    return () => window.clearInterval(id);
  }, [reduce]);

  const rtl = SCRIPTS[step].rtl;
  const move = { duration: 0.75, ease: EASE_OUT };

  return (
    <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} className="h-full w-full" aria-hidden="true" focusable="false">
      {/* the page's edge, which the text aligns to */}
      <motion.path
        d="M 0 62 V 278"
        stroke="var(--signal)"
        strokeWidth={1.5}
        strokeLinecap="round"
        initial={false}
        animate={{ x: rtl ? 442 : 38 }}
        transition={move}
      />
      {SCRIPTS.map((s, i) => (
        <motion.text
          key={s.glyph}
          y={212}
          textAnchor="middle"
          fontFamily={s.font}
          fontWeight={700}
          fontSize={132}
          fill="var(--ink)"
          initial={false}
          animate={{ x: s.rtl ? 370 : 110, opacity: i === step ? 1 : 0 }}
          transition={{ x: move, opacity: { duration: 0.3 } }}
        >
          {s.glyph}
        </motion.text>
      ))}
      {BARS.map((width, i) => (
        <motion.rect
          key={i}
          y={104 + i * 40}
          width={width}
          height={10}
          rx={5}
          fill={i === 0 ? "var(--ink-2)" : "var(--rule-strong)"}
          initial={false}
          animate={{ x: rtl ? 290 - width : 190 }}
          transition={{ ...move, delay: i * 0.05 }}
        />
      ))}
    </svg>
  );
}

// ── stage ───────────────────────────────────────────────────────────────────

function Drawing({ index, reduce, flip }: DrawingProps & { index: number }) {
  if (index === 0) return <DiagramTimeBack reduce={reduce} flip={flip} />;
  if (index === 1) return <Schematic spec={REAL_WORK} flip={flip} className="h-full w-full" />;
  if (index === 2) return <DiagramResults reduce={reduce} flip={flip} />;
  return <DiagramLanguages reduce={reduce} />;
}

/**
 * The stage is a dark island in both themes: a picture for atmosphere, a
 * scrim to quiet it, and the drawing crisp on top.
 */
const stageFrame =
  "dark relative aspect-[1.272/1] w-full overflow-clip rounded-3xl border border-rule bg-canvas";

/** One picture per reason, in order. */
const PICTURES = [
  "/services/workflow-automation.webp",
  "/services/ai-chatbots.webp",
  "/services/ui-ux.webp",
  "/about-hero-global.webp",
];

/** A drawing that waits until it is on screen, so its entrance is seen. */
function InlineStage({ index, reduce, flip }: DrawingProps & { index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -18% 0px" });
  return (
    <div ref={ref} className={`${stageFrame} mb-fib-34 lg:hidden`}>
      <img
        src={PICTURES[index]}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-canvas/70" />
      <div className="absolute inset-0">{seen && <Drawing index={index} reduce={reduce} flip={flip} />}</div>
    </div>
  );
}

function Panel({
  feature,
  index,
  active,
  onActive,
  reduce,
  flip,
}: DrawingProps & {
  feature: Feature;
  index: number;
  active: boolean;
  onActive: (i: number) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  // A thin band across the middle of the screen: whichever panel crosses it
  // is the one the stage draws.
  const centred = useInView(ref, { margin: "-48% 0px -48% 0px" });
  useEffect(() => {
    if (centred) onActive(index);
  }, [centred, index, onActive]);

  return (
    <li
      ref={ref}
      className={`flex flex-col justify-center py-fib-34 transition-opacity duration-500 ease-out lg:min-h-[61.8svh] lg:py-0 ${
        active ? "lg:opacity-100" : "lg:opacity-40"
      }`}
    >
      <InlineStage index={index} reduce={reduce} flip={flip} />
      <h3 className="t-title lg:text-3xl">{feature.title}</h3>
      <p className="t-body mt-fib-13 max-w-[26.7rem] text-lg">{feature.desc}</p>
    </li>
  );
}

export default function WhyPinned({
  title,
  sub,
  features,
  isAr,
}: {
  title: string;
  sub: string;
  features: readonly Feature[];
  isAr: boolean;
}) {
  const reduce = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);

  return (
    <section id="why" className="section-pad relative">
      <div className="shell">
        <div className="max-w-[43.2rem]">
          <Words as="h2" text={title} className="t-section" />
          <motion.p
            className="t-lead mt-fib-21 max-w-[34rem]"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={IN_VIEW}
            transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.15 }}
          >
            {sub}
          </motion.p>
        </div>

        <div className="mt-fib-34 lg:mt-0 lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
          {/* The pin: a full-screen-tall column that sticks, with the stage
              centred in it, so the stage sits mid-screen at any viewport. */}
          <div className="hidden lg:col-span-8 lg:block">
            <div className="sticky top-0 flex h-[100svh] items-center">
              <div className={stageFrame}>
                {/* Pictures are stacked in order; each one wipes up over the
                    last as its reason arrives, and wipes back down on the way up. */}
                {PICTURES.map((src, i) => (
                  <motion.img
                    key={src}
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                    initial={false}
                    animate={
                      reduce
                        ? { opacity: i === active ? 1 : 0 }
                        : {
                            clipPath: i <= active ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
                            scale: i === active ? 1.03 : 1.16,
                          }
                    }
                    transition={{ duration: 0.95, ease: EASE_OUT }}
                  />
                ))}
                <div className="absolute inset-0 bg-canvas/60" />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.3, delay: 0.25 } }}
                    exit={{ opacity: 0, transition: { duration: 0.16 } }}
                  >
                    <Drawing index={active} reduce={reduce} flip={isAr} />
                  </motion.div>
                </AnimatePresence>
                {/* which reason the stage is on */}
                <div aria-hidden className="absolute bottom-5 start-6 flex gap-fib-5">
                  {features.map((_, i) => (
                    <span
                      key={i}
                      className={`h-[3px] w-7 rounded-full transition-colors duration-500 ${
                        i === active ? "bg-signal" : "bg-ink/25"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <ul className="divide-y divide-rule lg:col-span-5 lg:col-start-9 lg:divide-y-0 lg:py-[14.6svh]">
            {features.map((f, i) => (
              <Panel
                key={i}
                feature={f}
                index={i}
                active={i === active}
                onActive={setActive}
                reduce={reduce}
                flip={isAr}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
