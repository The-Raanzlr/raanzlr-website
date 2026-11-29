import React, { useEffect, useRef, useState } from "react";
import { useLite } from "../../lib/perf";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "../LocalizedLink";
import { useLang } from "../../contexts/LanguageContext";
import { toIsoDateTime } from "../../lib/date";
import { EASE_OUT } from "../../lib/motion";
import { InsightTag, formatInsightDate, readTimeLabel } from "./InsightCard";

/**
 * InsightLead: the featured article at the top of the Insights archive, as
 * one large picture with the words set over it. The whole block is one link.
 *
 * It is a dark stage in both themes (class `dark`), like the heroes: the
 * cover fills the frame under a scrim, and the tag, title, excerpt and facts
 * sit at its foot. The frame takes its height from the words, so a long
 * title or an Arabic one is never cut off.
 *
 * Motion
 * - the frame wipes open from the bottom when it scrolls into view while the
 *   cover settles from a slight scale, and the words follow
 * - after that the cover drifts a few percent against the scroll
 * - hover or keyboard focus pushes the cover in a touch, draws a signal line
 *   along the foot of the frame and the underline of the title
 * Under reduced motion the frame fades in and nothing drifts.
 *
 * Props
 * - to         link target, for example `/insights/${post.slug}`
 * - title      article title (rendered as an <h2>)
 * - excerpt    article excerpt
 * - tag        topic
 * - flag       optional second pill, for example "Featured"
 * - image      cover picture src
 * - date       the article's date string, as stored
 * - readTime   minutes
 * - cta        text of the "read" line
 */
export interface InsightLeadProps {
  to: string;
  title: string;
  excerpt: string;
  tag?: string;
  flag?: string;
  image: string;
  date: string;
  readTime: number;
  cta: string;
}

const OPEN = "inset(0% 0% 0% 0%)";
const CLOSED = "inset(100% 0% 0% 0%)";

const arrow =
  "ease-move h-4 w-4 [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

export default function InsightLead({
  to,
  title,
  excerpt,
  tag,
  flag,
  image,
  date,
  readTime,
  cta,
}: InsightLeadProps) {
  const { isAr } = useLang();
  const prefersReduced = useReducedMotion();
  // Lite mode (src/lib/perf.ts) stills the same things reduced motion does.
  const lite = useLite();
  const reduce = prefersReduced || lite;
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });

  // The drift is switched on after mount, so the prerendered markup carries
  // no scroll-dependent transform.
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);

  /** Entrance for the words, after the frame has opened. */
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: seen ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
    transition: reduce
      ? { y: { duration: 0 }, opacity: { duration: 0.2 } }
      : { duration: 0.8, ease: EASE_OUT, delay },
  });

  return (
    <div ref={ref}>
      <Link
        to={to}
        className="group block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
      >
        <motion.div
          className="reveal-clip dark relative isolate overflow-clip rounded-3xl border border-rule bg-canvas text-ink"
          initial={{ opacity: 0, clipPath: CLOSED }}
          animate={seen ? { opacity: 1, clipPath: OPEN } : { opacity: 0, clipPath: CLOSED }}
          transition={
            reduce
              ? { clipPath: { duration: 0 }, opacity: { duration: 0.3 } }
              : { clipPath: { duration: 1.2, ease: EASE_OUT }, opacity: { duration: 0.25 } }
          }
        >
          {/* the cover and its scrims */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <motion.div
              className="absolute inset-x-0 -top-[8%] h-[116%]"
              style={live && !reduce ? { y } : undefined}
            >
              {image ? (
                <motion.img
                  src={image}
                  alt=""
                  width={1600}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="ease-move h-full w-full object-cover [--ease-ms:1200ms] group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
                  initial={{ scale: 1.12 }}
                  animate={{ scale: seen ? 1 : 1.12 }}
                  transition={reduce ? { duration: 0 } : { duration: 1.7, ease: EASE_OUT }}
                />
              ) : null}
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/70 via-45% to-canvas/10" />
            <div className="absolute inset-0 hidden bg-gradient-to-r from-canvas/70 to-transparent to-65% lg:block rtl:bg-gradient-to-l" />
            <div className="noise absolute inset-0" />
          </div>

          <div className="flex min-h-[30rem] flex-col justify-end p-fib-21 sm:min-h-[34rem] sm:p-fib-34 lg:min-h-[38rem] lg:p-fib-55">
            {tag || flag ? (
              <motion.div className="flex flex-wrap items-center gap-fib-8" {...enter(0.35)}>
                {tag ? <InsightTag tone="signal">{tag}</InsightTag> : null}
                {flag ? <InsightTag>{flag}</InsightTag> : null}
              </motion.div>
            ) : null}
            <motion.h2
              className="t-section mt-fib-21 max-w-[55rem] text-[length:clamp(1.75rem,1.15rem_+_2.3vw,3.125rem)]"
              {...enter(0.45)}
            >
              <span className="link-draw group-hover:[background-size:100%_2px] group-focus-visible:[background-size:100%_2px]">
                {title}
              </span>
            </motion.h2>
            <motion.p className="t-lead mt-fib-21 max-w-[43.2rem]" {...enter(0.55)}>
              {excerpt}
            </motion.p>
            <motion.div
              className="mt-fib-34 flex flex-wrap items-center justify-between gap-x-fib-34 gap-y-fib-13 border-t border-rule-strong pt-fib-13"
              {...enter(0.65)}
            >
              <p className="flex flex-wrap items-center gap-x-fib-8 gap-y-fib-5 text-base text-ink-2">
                <time dateTime={toIsoDateTime(date)} suppressHydrationWarning>
                  {formatInsightDate(date, isAr)}
                </time>
                <span aria-hidden className="h-1 w-1 flex-none rounded-full bg-ink-3" />
                <span>{readTimeLabel(readTime, isAr)}</span>
              </p>
              <span className="inline-flex min-h-11 items-center gap-fib-8 text-base font-semibold text-signal-text">
                {cta}
                <ArrowUpRight className={arrow} aria-hidden />
              </span>
            </motion.div>
          </div>

          <span
            aria-hidden
            className="ease-move absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-signal [--ease-ms:800ms] group-hover:scale-x-100 group-focus-visible:scale-x-100 rtl:origin-right"
          />
        </motion.div>
      </Link>
    </div>
  );
}
