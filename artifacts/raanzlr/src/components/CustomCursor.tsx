import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * The dot-and-ring pointer.
 *
 * Positions are motion values written straight to the two elements, so moving
 * the mouse never re-renders React. Whether the pointer is over something
 * clickable is read from the element itself (`closest`), not from computed
 * style, which used to force a style recalculation on every mouse event.
 * React state changes only when that answer flips.
 *
 * Not rendered on touch devices or when reduced motion is requested.
 */

const INTERACTIVE =
  "a, button, [role='button'], [role='tab'], input, textarea, select, label, summary";

export default function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 420, damping: 38, mass: 0.5 });
  const ringY = useSpring(y, { stiffness: 420, damping: 38, mass: 0.5 });

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;
    setEnabled(true);

    let shown = false;
    let over = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      if (!shown) {
        shown = true;
        setVisible(true);
      }
      const target = e.target as Element | null;
      const next = Boolean(target?.closest?.(INTERACTIVE));
      if (next !== over) {
        over = next;
        setActive(next);
      }
    };
    const leave = () => {
      shown = false;
      setVisible(false);
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9999] -ml-fib-5 -mt-fib-5 h-2 w-2 rounded-full bg-white mix-blend-difference"
        style={{ x, y }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.15 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9998] -ml-fib-13 -mt-fib-13 h-8 w-8 rounded-full border border-signal"
        style={{ x: ringX, y: ringY }}
        animate={{ opacity: visible ? 0.6 : 0, scale: active ? 1.5 : 1 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      />
    </>
  );
}
