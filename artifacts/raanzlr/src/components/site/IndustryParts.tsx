import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "../LocalizedLink";
import Words from "../motion/Words";
import AccordionRow from "./AccordionRow";
import Flag, { type FlagProps } from "./Flag";
import Rise from "./Rise";
import { EASE_OUT, IN_VIEW } from "../../lib/motion";

/**
 * IndustryParts: the small pieces the industry, market and solution scenario
 * pages share, so the three families are drawn by the same hand.
 *
 * - BackLink      the "back to the hub" link for the slot above a PageHero heading
 * - ArrowLink     a text link with the site's up-and-out arrow
 * - Pill          a Flag that keeps the copy's own capitals (GCC, AI, CRM)
 * - TickList      a list whose ticks draw themselves as each line arrives
 * - NumberedCell  a numbered title and text; its top rule lights under the pointer
 * - PicturePanel  a dark island with a picture drifting behind its content
 * - StepDial      a drawing for PictureStage: the step number inside a ring
 *                 that fills as the sequence advances
 * - FaqSection    a pinned heading beside AccordionRows (answers always in the HTML)
 *
 * Everything follows the kit's rules: token colours only, transforms and
 * opacity only, a reduced-motion path, hidden states as framer-motion
 * `initial` values with `opacity: 0`.
 */

const arrowUp =
  "ease-move h-4 w-4 flex-none text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

/** The back link that sits above a detail page's heading. */
export function BackLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="focus-ring group inline-flex min-h-11 items-center gap-fib-8 text-base font-medium text-ink-2 hover:text-ink"
    >
      <ArrowLeft
        aria-hidden
        className="ease-move h-4 w-4 [--ease-ms:300ms] group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5"
      />
      <span className="link-draw">{children}</span>
    </Link>
  );
}

/** A text link with the up-and-out arrow, as SectionHead's trailing link. */
export function ArrowLink({
  to,
  children,
  className = "",
}: {
  to: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={`focus-ring group inline-flex min-h-11 items-center gap-fib-8 text-base font-semibold text-ink ${className}`}
    >
      <span className="link-draw">{children}</span>
      <ArrowUpRight className={arrowUp} aria-hidden />
    </Link>
  );
}

/**
 * A Flag for copy that carries its own capitals. Flag sets its label in
 * sentence case, which would turn GCC into Gcc and AI into Ai; this keeps the
 * string exactly as it is written.
 */
export function Pill({ className = "", ...rest }: FlagProps) {
  return <Flag {...rest} className={`[&>span]:normal-case ${className}`} />;
}

/** One line of a TickList: it settles in and its tick draws itself. */
function TickRow({
  children,
  index,
  ruled,
}: {
  children: React.ReactNode;
  index: number;
  ruled: "top" | "bottom";
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLLIElement>(null);
  const seen = useInView(ref, IN_VIEW);
  const delay = Math.min(index, 6) * 0.08;
  return (
    <motion.li
      ref={ref}
      className={`flex items-start gap-fib-13 border-rule py-fib-21 ${ruled === "top" ? "border-t" : "border-b"}`}
      initial={{ opacity: 0, y: 14 }}
      animate={seen ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      transition={
        reduce
          ? { y: { duration: 0 }, opacity: { duration: 0.2 } }
          : { duration: 0.7, ease: EASE_OUT, delay }
      }
    >
      <svg viewBox="0 0 24 24" className="mt-fib-2 h-6 w-6 flex-none" aria-hidden="true" focusable="false">
        <circle cx={12} cy={12} r={10.25} fill="none" stroke="var(--rule-strong)" strokeWidth={1.5} />
        <motion.path
          d="M7.5 12.4l3.1 3.1 5.9-6.6"
          fill="none"
          stroke="var(--signal)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: seen ? 1 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay: delay + 0.3 }}
        />
      </svg>
      <span className="text-lg font-medium leading-snug text-ink">{children}</span>
    </motion.li>
  );
}

/**
 * TickList: a list of plain statements. Each line rises in and its tick
 * draws once it is on screen.
 *
 * Props
 * - items      the statements
 * - columns    1 (default, a ruled column), 2 or 3 (a ruled grid from 40rem up)
 * - className  classes for the list, for example a top margin
 */
export function TickList({
  items,
  columns = 1,
  className = "",
}: {
  items: readonly string[];
  columns?: 1 | 2 | 3;
  className?: string;
}) {
  const grid =
    columns === 3
      ? "grid gap-x-fib-34 sm:grid-cols-2 lg:grid-cols-3"
      : columns === 2
        ? "grid gap-x-fib-34 sm:grid-cols-2"
        : "border-t border-rule";
  return (
    <ul className={`${grid} ${className}`}>
      {items.map((item, i) => (
        <TickRow key={i} index={columns === 1 ? i : i % columns} ruled={columns === 1 ? "bottom" : "top"}>
          {item}
        </TickRow>
      ))}
    </ul>
  );
}

/**
 * NumberedCell: one numbered entry of a list (a service, a capability). The
 * number is decorative; the title is a real <h3>.
 *
 * Props
 * - index     position in the list, from 0
 * - title     the entry's title
 * - children  the entry's text
 * - variant   "ruled" (default: a hairline above, which lights under the
 *             pointer) or "panel" (a bordered paper surface)
 * - as        "li" (default) or "div", for when something else wraps it
 * - delay     seconds to wait before it rises in
 */
export function NumberedCell({
  index,
  title,
  children,
  variant = "ruled",
  as = "li",
  delay = 0,
}: {
  index: number;
  title: string;
  children: React.ReactNode;
  variant?: "ruled" | "panel";
  as?: "li" | "div";
  delay?: number;
}) {
  const panel = variant === "panel";
  return (
    <Rise
      as={as}
      delay={delay}
      className={
        panel
          ? "group relative h-full overflow-clip rounded-2xl border border-rule bg-paper p-fib-21 hover:border-rule-strong sm:p-fib-34"
          : "group relative border-t border-rule py-fib-34"
      }
    >
      <span
        aria-hidden
        className={`ease-move absolute inset-x-0 h-px origin-left scale-x-0 bg-signal group-hover:scale-x-100 rtl:origin-right ${
          panel ? "top-0" : "-top-px"
        }`}
      />
      <span aria-hidden className="t-data text-signal-text">
        {String(index + 1).padStart(2, "0")}
      </span>
      <h3 className="t-title mt-fib-13 text-xl">{title}</h3>
      <p className="t-body mt-fib-8">{children}</p>
    </Rise>
  );
}

/**
 * PicturePanel: a dark island (in both themes) with a picture behind its
 * content. The picture is quieted by a scrim and drifts a few percent as the
 * panel crosses the screen. Put headings and lists straight inside it; they
 * read the dark tokens.
 *
 * Props
 * - src        picture src
 * - width      intrinsic width of the picture in px (default 1600)
 * - height     intrinsic height of the picture in px (default 893)
 * - className  classes for the panel, usually its padding
 * - children   the panel's content
 */
export function PicturePanel({
  src,
  width = 1600,
  height = 893,
  className = "",
  children,
}: {
  src: string;
  width?: number;
  height?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Switched on after mount, so the prerendered markup carries no offset.
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <div
      ref={ref}
      className={`dark relative isolate overflow-clip rounded-3xl border border-rule bg-canvas text-ink ${className}`}
    >
      <div aria-hidden className="absolute inset-0 -z-10 overflow-clip">
        <motion.img
          src={src}
          alt=""
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover"
          style={live && !reduce ? { y } : undefined}
        />
        <div className="absolute inset-0 bg-canvas/80" />
        <div className="noise absolute inset-0" />
      </div>
      {children}
    </div>
  );
}

const DIAL_W = 480;
const DIAL_H = 340;
const DIAL_CX = DIAL_W / 2;
const DIAL_CY = DIAL_H / 2;
const DIAL_R = 116;

/**
 * StepDial: a wordless drawing for the stage of a PinnedSequence. The number
 * of the step being read sits inside a ring; the ring fills by one share per
 * step and a mark on it lights as each step is reached. It is drawn from the
 * count alone, so it says nothing the copy does not. In Arabic the ring runs
 * the other way round and the numeral is flipped back.
 *
 * Props
 * - count   how many steps there are
 * - active  index of the step being read
 * - flip    mirror for right-to-left reading (pass `isAr`)
 */
export function StepDial({ count, active, flip = false }: { count: number; active: number; flip?: boolean }) {
  const reduce = useReducedMotion() ?? false;
  const total = Math.max(1, count);
  const step = Math.max(0, Math.min(active, total - 1));
  const from = step / total;
  const to = (step + 1) / total;

  return (
    <svg
      viewBox={`0 0 ${DIAL_W} ${DIAL_H}`}
      className="h-full w-full"
      aria-hidden="true"
      focusable="false"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <circle cx={DIAL_CX} cy={DIAL_CY} r={DIAL_R} fill="none" stroke="var(--rule-strong)" strokeWidth={1.5} />
      {/* the share already read, growing to include this step */}
      <g transform={`rotate(-90 ${DIAL_CX} ${DIAL_CY})`}>
        <motion.circle
          cx={DIAL_CX}
          cy={DIAL_CY}
          r={DIAL_R}
          fill="none"
          stroke="var(--signal)"
          strokeWidth={2.5}
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: from }}
          animate={{ pathLength: to }}
          transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.1 }}
        />
      </g>
      {/* one mark per step, at the point where that step's share ends */}
      {Array.from({ length: total }, (_, i) => {
        const angle = (2 * Math.PI * (i + 1)) / total;
        const x = DIAL_CX + DIAL_R * Math.sin(angle);
        const y = DIAL_CY - DIAL_R * Math.cos(angle);
        const reached = i < step;
        if (i === step) {
          return (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r={6}
              fill="var(--signal)"
              initial={reduce ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.75 }}
            />
          );
        }
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={4}
            fill={reached ? "var(--signal)" : "var(--paper-2)"}
            stroke={reached ? "var(--signal)" : "var(--rule-strong)"}
            strokeWidth={1.5}
          />
        );
      })}
      {/* flipped back so the numerals never read mirrored */}
      <g transform={flip ? `translate(${DIAL_W} 0) scale(-1 1)` : undefined}>
        <motion.g
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
        >
          <text
            x={DIAL_CX}
            y={DIAL_CY + 24}
            textAnchor="middle"
            fontFamily="var(--app-font-display)"
            fontWeight={700}
            fontSize={92}
            fill="var(--ink)"
            direction="ltr"
          >
            {String(step + 1).padStart(2, "0")}
          </text>
          <text
            x={DIAL_CX}
            y={DIAL_CY + 58}
            textAnchor="middle"
            fontFamily="var(--app-font-mono)"
            fontSize={14}
            fill="var(--ink-2)"
            direction="ltr"
          >
            {`/ ${String(total).padStart(2, "0")}`}
          </text>
        </motion.g>
      </g>
    </svg>
  );
}

/**
 * FaqSection: the questions block of a detail page. The heading holds on
 * wide screens while the questions scroll; every answer is in the HTML
 * whether its row is open or not (see AccordionRow), which is what crawlers
 * and answer engines read and what makes FAQPage structured data legitimate.
 *
 * Props
 * - title      the section heading
 * - faqs       the questions: { q, a }
 * - className  extra classes for the section, for example a background
 */
export function FaqSection({
  title,
  faqs,
  className = "",
}: {
  title: string;
  faqs: ReadonlyArray<{ q: string; a: string }>;
  className?: string;
}) {
  if (!faqs.length) return null;
  return (
    <section className={`section-pad border-t border-rule ${className}`}>
      <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Words as="h2" className="t-section" text={title} />
          </div>
        </div>
        <Rise className="mt-fib-34 border-t border-rule lg:col-span-8 lg:col-start-6 lg:mt-0" delay={0.1}>
          {faqs.map((item, i) => (
            <AccordionRow key={item.q} question={item.q} answer={item.a} defaultOpen={i === 0} />
          ))}
        </Rise>
      </div>
    </section>
  );
}
