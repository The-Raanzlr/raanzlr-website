import React, { useRef } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "../../lib/motion";

/**
 * PictureStage: the dark, framed stage that sits pinned beside a sequence
 * (see PinnedSequence). It stacks one picture per step; each new picture
 * wipes up over the last as its step arrives and wipes back down on the way
 * up. A scrim quiets the picture, and whatever is passed as children (a
 * Schematic, a drawing, a number) is cross-faded in on top for the step that
 * is active. Marks along the foot show which step the stage is on.
 *
 * It is a dark island in both themes, so drawings on it should use the
 * tokens (they resolve to the dark set here).
 *
 * The children are mounted only once the stage has scrolled into view, so
 * drawings with an entrance are seen from their first frame, and they are
 * re-mounted whenever `active` changes, which replays that entrance.
 *
 * With a single picture the stage keeps it and pushes in a touch further on
 * every step instead of wiping.
 *
 * Props
 * - pictures   picture srcs in step order (one is enough)
 * - active     index of the step being read
 * - children   drawing for the active step, laid over the scrim
 * - total      how many marks to show (default: number of pictures; 0 hides
 *              the marks)
 * - className  classes that size the frame (default "aspect-[1.272/1] w-full")
 */
export interface PictureStageProps {
  pictures: readonly string[];
  active: number;
  children?: React.ReactNode;
  total?: number;
  className?: string;
}

const OPEN = "inset(0% 0% 0% 0%)";
const CLOSED = "inset(100% 0% 0% 0%)";

export default function PictureStage({
  pictures,
  active,
  children,
  total,
  className = "aspect-[1.272/1] w-full",
}: PictureStageProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -18% 0px" });
  const shown = Math.max(0, Math.min(active, pictures.length - 1));
  const marks = total ?? pictures.length;

  return (
    <div
      ref={ref}
      className={`dark relative overflow-clip rounded-3xl border border-rule bg-canvas ${className}`}
    >
      {pictures.map((src, i) => (
        <motion.img
          key={`${i}-${src}`}
          src={src}
          alt=""
          width={1400}
          height={781}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          initial={false}
          animate={{
            clipPath: i <= shown ? OPEN : CLOSED,
            scale: i === shown ? 1.03 + (active - shown) * 0.025 : 1.16,
          }}
          transition={reduce ? { duration: 0 } : { duration: 0.95, ease: EASE_OUT }}
        />
      ))}
      <div className="absolute inset-0 bg-canvas/60" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.3, delay: reduce ? 0 : 0.25 } }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
        >
          {seen ? children : null}
        </motion.div>
      </AnimatePresence>
      {marks > 1 ? (
        <div aria-hidden className="absolute bottom-5 start-6 flex gap-fib-5">
          {Array.from({ length: marks }, (_, i) => (
            <span
              key={i}
              className={`h-[3px] w-7 rounded-full ${
                i === active ? "bg-signal" : "bg-ink/25"
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
