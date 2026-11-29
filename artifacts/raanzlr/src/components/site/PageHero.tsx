import React, { useRef } from "react";
import { useLite } from "../../lib/perf";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Words from "../motion/Words";
import SignalBackdrop from "../home/SignalBackdrop";
import { EASE_OUT } from "../../lib/motion";

/**
 * PageHero: the opening stage of every inner page.
 *
 * A dark stage in both themes: its root carries class `dark`, so every token
 * inside resolves to the dark set, and the attribute `data-dark-hero`, which
 * is what the Navbar measures to know how long to stay in its dark dress.
 * Use exactly one per page, as the first thing after <SEO />, and follow it
 * with <PageSheet>.
 *
 * What it does
 * - A full-bleed picture that pushes in slowly once on load, then drifts and
 *   dims a little as the page scrolls (scale and translate only, never more
 *   than about 8 percent), under a scrim that keeps the words readable.
 * - The page's one real <h1>, set in `.t-display` and revealed word by word.
 * - A lead paragraph, a slot above the heading, a slot for actions and a slot
 *   at the foot of the stage.
 * - A soft pool of signal light follows the pointer on wide screens.
 * - With no picture it falls back to the signal lines on the dark canvas.
 * - Under reduced motion nothing pushes, drifts or follows; the words fade in.
 *
 * The picture is in the prerendered HTML, eager, with `fetchPriority="high"`
 * and explicit width and height, so it can be the page's largest paint.
 *
 * Props
 * - title          the <h1> text (plain string; it is split by word)
 * - lead           paragraph under the heading; a string or inline nodes
 * - image          picture src, for example "/services/custom-ai.webp"
 * - imagePosition  CSS object-position for the picture (default "50% 50%")
 * - imageWidth     intrinsic width of the picture in px (default 1400)
 * - imageHeight    intrinsic height of the picture in px (default 781)
 * - imageAlt       alt text; leave empty (default) when the heading already
 *                  names what the picture shows
 * - size           "full" (default, about 78svh) or "compact" (about 46svh,
 *                  for legal pages and the 404)
 * - above          slot above the heading: a breadcrumb, a back link, a flag
 * - children       slot under the lead: the action buttons
 * - foot           slot at the foot of the stage: an index, a row of facts
 * - className      extra classes for the section
 * - testId         data-testid for the section
 */
export interface PageHeroProps {
  title: string;
  lead?: React.ReactNode;
  image?: string;
  imagePosition?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  size?: "full" | "compact";
  above?: React.ReactNode;
  children?: React.ReactNode;
  foot?: React.ReactNode;
  className?: string;
  testId?: string;
}

/** Half the side of the pointer light, so it is centred on the cursor. */
const LIGHT_RADIUS = 288;

export default function PageHero({
  title,
  lead,
  image,
  imagePosition = "50% 50%",
  imageWidth = 1400,
  imageHeight = 781,
  imageAlt = "",
  size = "full",
  above,
  children,
  foot,
  className = "",
  testId,
}: PageHeroProps) {
  const prefersReduced = useReducedMotion();
  // Lite mode (src/lib/perf.ts) stills the same things reduced motion does.
  const lite = useLite();
  const reduce = prefersReduced || lite;
  const ref = useRef<HTMLElement>(null);

  // 0 at the top of the page, 1 once the stage has scrolled away. Every value
  // below is neutral at 0, so the prerendered markup needs no correction.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", "4.5%"]);
  const push = useTransform(scrollYProgress, [0, 1], [1, 1.035]);
  const dim = useTransform(scrollYProgress, [0, 1], [1, 0.4]);
  // The words fall slightly behind the scroll, so the sheet rides up over them.
  const tuck = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  // The light that follows the cursor.
  const glowX = useMotionValue(-600);
  const glowY = useMotionValue(-600);
  const lightX = useSpring(glowX, { stiffness: 120, damping: 24 });
  const lightY = useSpring(glowY, { stiffness: 120, damping: 24 });
  const lightOn = useMotionValue(0);
  const lightOpacity = useSpring(lightOn, { stiffness: 90, damping: 24 });

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    glowX.set(e.clientX - r.left - LIGHT_RADIUS);
    glowY.set(e.clientY - r.top - LIGHT_RADIUS);
    lightOn.set(1);
  };
  const onPointerLeave = () => lightOn.set(0);

  /** Entrance for everything that is not the heading. */
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: reduce
      ? { y: { duration: 0 }, opacity: { duration: 0.2 } }
      : { duration: 0.8, ease: EASE_OUT, delay },
  });

  const compact = size === "compact";

  return (
    <section
      ref={ref}
      data-dark-hero=""
      data-testid={testId}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`dark relative isolate flex flex-col overflow-clip bg-canvas text-ink ${
        compact ? "min-h-[max(38.2svh,21rem)]" : "min-h-[max(76.4svh,34rem)]"
      } ${className}`}
    >
      {/* The stage: picture, light and scrims. */}
      <div className="pointer-events-none absolute inset-0">
        {image ? (
          <motion.div
            className="absolute inset-x-0 -top-[6%] h-[112%]"
            style={reduce ? undefined : { y: drift, scale: push, opacity: dim }}
          >
            <motion.div
              className="h-full w-full"
              initial={{ scale: 1 }}
              animate={{ scale: reduce ? 1 : 1.045 }}
              transition={reduce ? { duration: 0 } : { duration: 9, ease: EASE_OUT }}
            >
              <img
                src={image}
                alt={imageAlt}
                width={imageWidth}
                height={imageHeight}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
                style={{ objectPosition: imagePosition }}
              />
            </motion.div>
          </motion.div>
        ) : (
          <div aria-hidden className="absolute inset-0">
            <span className="backdrop-glow -top-[46%] end-[-14%]" />
            <SignalBackdrop className="absolute inset-0" />
          </div>
        )}

        <div aria-hidden className="absolute inset-0">
          <motion.div
            className="signal-glow absolute left-0 top-0 hidden h-[36rem] w-[36rem] lg:block"
            style={{ x: lightX, y: lightY, opacity: lightOpacity }}
          />
          {image ? (
            <>
              {/* quiet ground under the words: the whole frame on narrow
                  screens, the reading-start side on wide ones */}
              <div className="absolute inset-0 bg-canvas/60 lg:hidden" />
              <div className="absolute inset-0 hidden bg-gradient-to-r from-canvas/95 via-canvas/65 via-45% to-transparent to-85% lg:block rtl:bg-gradient-to-l" />
            </>
          ) : null}
          {/* navbar legibility at the top, a floor for the sheet at the bottom */}
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-canvas/85 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-canvas via-canvas/70 to-transparent" />
          <div className="noise absolute inset-0" />
        </div>
      </div>

      <motion.div
        className={`shell relative z-10 flex flex-1 flex-col justify-end pt-fib-89 ${
          compact ? "pb-fib-55" : "pb-fib-89 lg:pb-fib-89 lg:pt-fib-144"
        }`}
        style={reduce ? undefined : { y: tuck }}
      >
        {above ? (
          <motion.div className="mb-fib-21 flex flex-wrap items-center gap-x-fib-21 gap-y-fib-13" {...enter(0.05)}>
            {above}
          </motion.div>
        ) : null}
        <Words as="h1" text={title} className="t-display max-w-[55rem]" />
        {lead ? (
          <motion.p className="t-lead mt-fib-21 max-w-[43.2rem]" {...enter(0.3)}>
            {lead}
          </motion.p>
        ) : null}
        {children ? (
          <motion.div className="mt-fib-34 flex flex-wrap items-center gap-fib-13" {...enter(0.42)}>
            {children}
          </motion.div>
        ) : null}
        {foot ? (
          <motion.div className="mt-fib-55 lg:mt-fib-55" {...enter(0.56)}>
            {foot}
          </motion.div>
        ) : null}
      </motion.div>
    </section>
  );
}
