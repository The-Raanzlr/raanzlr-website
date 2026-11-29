import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useLite } from "../../lib/perf";

/**
 * A paragraph that fills in as it is read: each word comes up to full
 * strength as the scroll position passes it.
 *
 * The plain paragraph is what the prerender writes and what loads first, so
 * crawlers, no-JS readers and reduced-motion visitors get ordinary, fully
 * legible text. The scrub is switched on only after mount.
 */

function Word({
  children,
  progress,
  from,
  to,
}: {
  children: string;
  progress: MotionValue<number>;
  from: number;
  to: number;
}) {
  const opacity = useTransform(progress, [from, to], [0.24, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

export default function ScrubText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  // On a slow device the paragraph is simply shown: one style write per word
  // on every scroll frame is work it cannot spare.
  const lite = useLite();
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);

  // 0 when the paragraph's top is low in the screen, 1 when its end has
  // reached the middle: the words fill at about reading pace.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "end 0.55"] });

  if (!live || reduce || lite) {
    return (
      <p ref={ref} className={className}>
        {text}
      </p>
    );
  }

  const words = text.split(/\s+/).filter(Boolean);
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => {
        const from = i / words.length;
        const to = Math.min(1, from + 3 / words.length);
        return (
          <React.Fragment key={i}>
            <Word progress={scrollYProgress} from={from} to={to}>
              {w}
            </Word>
            {i < words.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </p>
  );
}
