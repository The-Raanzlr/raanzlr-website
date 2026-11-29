import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useLite } from "../../lib/perf";
import { SPRING_SCROLL } from "../../lib/motion";

/**
 * Drift: moves its children a little against the scroll, so neighbouring
 * blocks travel at slightly different speeds and the layout gains depth.
 * Wrap one column of a grid, or every other card.
 *
 * The block sits `distance` pixels low when it enters at the foot of the
 * screen and `distance` pixels high when it leaves at the top (a negative
 * distance reverses that). Transform only, smoothed with the scroll spring.
 *
 * It is switched on after mount, so the prerendered markup carries no
 * offset, and it stands still under reduced motion and on narrow screens
 * (below 48rem), where blocks stack and an offset would only open gaps.
 *
 * Props
 * - children   what to move
 * - distance   pixels of travel each way (default 36)
 * - className  classes for the wrapper, for example a column span
 */
export interface DriftProps {
  children: React.ReactNode;
  distance?: number;
  className?: string;
}

export default function Drift({ children, distance = 36, className }: DriftProps) {
  const prefersReduced = useReducedMotion();
  // Lite mode (src/lib/perf.ts) stills the same things reduced motion does.
  const lite = useLite();
  const reduce = prefersReduced || lite;
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setLive(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, SPRING_SCROLL);
  const y = useTransform(progress, [0, 1], [distance, -distance]);

  return (
    <motion.div ref={ref} className={className} style={live && !reduce ? { y } : undefined}>
      {children}
    </motion.div>
  );
}
