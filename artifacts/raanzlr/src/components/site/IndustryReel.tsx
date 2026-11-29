import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import { useLang } from "../../contexts/LanguageContext";
import { EASE_OUT, SPRING_SCROLL } from "../../lib/motion";

/**
 * IndustryReel: a pinned, sideways-travelling row of cards, the pattern of
 * the home page's services gallery made reusable for any list.
 *
 * On wide and tall enough screens (64rem by 700px) the section pins to the
 * viewport and vertical scrolling drives the row sideways. Each card rises in
 * as it enters the frame, the row leans a degree or two with the speed of the
 * scroll, and a hairline with a counter under the row shows how far along you
 * are. Moving keyboard focus to a card that is out of frame scrolls the page
 * to bring it in.
 *
 * On narrow screens, short viewports and under reduced motion nothing pins:
 * the same cards are an ordinary swipeable row with snap points. That plain
 * row is also what the prerender writes, so the content never depends on the
 * scroll effect.
 *
 *   <IndustryReel items={industries} itemKey={(i) => i.key} label="Industries">
 *     {(item, index, drift) => <Poster item={item} drift={drift} />}
 *   </IndustryReel>
 *
 * Props
 * - items      the list
 * - children   (item, index, drift) => node. The content of one card. `drift`
 *              is a motion value (a percentage string) for moving a picture
 *              a little inside its frame as the row travels: set it as `x` on
 *              a picture that is wider than its frame
 * - itemKey    (item, index) => React key (default: the index)
 * - label      accessible name for the list
 * - head       optional heading block shown above the row
 * - id         id for the section
 * - className  classes for the section, for example a border or background
 */
export interface IndustryReelProps<T> {
  items: readonly T[];
  children: (item: T, index: number, drift: MotionValue<string>) => React.ReactNode;
  itemKey?: (item: T, index: number) => React.Key;
  label: string;
  head?: React.ReactNode;
  id?: string;
  className?: string;
}

const two = (n: number) => String(n).padStart(2, "0");

export default function IndustryReel<T>({
  items,
  children,
  itemKey,
  label,
  head,
  id,
  className = "",
}: IndustryReelProps<T>) {
  const { isAr } = useLang();
  const reduce = useReducedMotion() ?? false;

  const sectionRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  const [pinned, setPinned] = useState(false);
  const [travel, setTravel] = useState(0);
  const [current, setCurrent] = useState(0);
  // The transforms below read these through a ref, so they always see the
  // current values without being re-created.
  const live = useRef({ pinned: false, travel: 0, rtl: isAr });
  live.current = { pinned, travel, rtl: isAr };

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 700px)");
    const update = () => {
      const on = mq.matches && !reduce;
      setPinned(on);
      const track = trackRef.current;
      const view = viewRef.current;
      if (on && track && view) setTravel(Math.max(0, track.scrollWidth - view.clientWidth));
    };
    update();
    const observer = new ResizeObserver(update);
    if (trackRef.current) observer.observe(trackRef.current);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [reduce]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, SPRING_SCROLL);
  const x = useTransform(progress, (p) => {
    const { pinned: on, travel: distance, rtl } = live.current;
    return on ? (rtl ? 1 : -1) * p * distance : 0;
  });
  // Each picture drifts inside its frame as the row travels.
  const drift = useTransform(progress, (p) => {
    const { pinned: on, rtl } = live.current;
    return on ? `${(rtl ? -1 : 1) * (p - 0.5) * 9}%` : "0%";
  });
  // The row leans into the direction of travel, by at most two degrees.
  const velocity = useVelocity(progress);
  const lean = useSpring(
    useTransform(velocity, (v) => {
      const { pinned: on, travel: distance, rtl } = live.current;
      if (!on) return 0;
      const degrees = Math.max(-2, Math.min(2, (-v * distance) / 1400));
      return rtl ? -degrees : degrees;
    }),
    { stiffness: 220, damping: 44 },
  );

  useMotionValueEvent(progress, "change", (p) => {
    const last = items.length - 1;
    const next = Math.max(0, Math.min(last, Math.round(p * last)));
    setCurrent((prev) => (prev === next ? prev : next));
  });

  /** Keyboard focus on a card that is out of frame: scroll until it is in. */
  const reveal = (e: React.FocusEvent<HTMLLIElement>) => {
    const { pinned: on, travel: distance, rtl } = live.current;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!on || !section || !track) return;
    if (!(e.target instanceof HTMLElement) || !e.target.matches(":focus-visible")) return;
    const row = track.getBoundingClientRect();
    const card = e.currentTarget.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(track).paddingInlineStart) || 0;
    const offset = (rtl ? row.right - card.right : card.left - row.left) - pad;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + Math.max(0, Math.min(distance, offset)), behavior: "smooth" });
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`relative scroll-mt-fib-89 ${className}`}
      style={pinned ? { height: `calc(100svh + ${travel}px)` } : undefined}
    >
      <div
        className={
          pinned
            ? "sticky top-0 flex h-[100svh] flex-col justify-center overflow-clip pb-fib-34 pt-fib-89"
            : "py-[calc(var(--section-gap)*0.786)]"
        }
      >
        {head ? <div className="shell mb-fib-34">{head}</div> : null}

        <div
          ref={viewRef}
          className={
            pinned
              ? ""
              : "snap-x snap-mandatory scroll-px-[var(--gutter)] overflow-x-auto overscroll-x-contain pb-fib-13"
          }
        >
          <motion.ul
            ref={trackRef}
            aria-label={label}
            className="flex w-max gap-fib-21 px-[max(var(--gutter),calc((100vw-80rem)/2))] lg:gap-fib-34"
            style={{ x, skewX: lean }}
          >
            {items.map((item, i) => (
              <motion.li
                key={itemKey ? itemKey(item, i) : i}
                onFocus={reveal}
                className="flex-none snap-start"
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                transition={
                  reduce
                    ? { y: { duration: 0 }, opacity: { duration: 0.2 } }
                    : { duration: 0.9, ease: EASE_OUT, delay: i < 4 ? i * 0.08 : 0 }
                }
              >
                {children(item, i, drift)}
              </motion.li>
            ))}
          </motion.ul>
        </div>

        {/* how far along the row */}
        {pinned ? (
          <div aria-hidden className="shell mt-fib-34 flex items-center gap-fib-21">
            <span dir="ltr" className="t-data flex-none text-ink-3">
              <span className="text-signal-text">{two(current + 1)}</span>
              {` / ${two(items.length)}`}
            </span>
            <div className="h-px flex-1 bg-rule-strong">
              <motion.div className="h-px origin-left bg-signal rtl:origin-right" style={{ scaleX: progress }} />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
