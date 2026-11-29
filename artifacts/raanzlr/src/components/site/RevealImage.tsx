import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLite } from "../../lib/perf";
import { useLang } from "../../contexts/LanguageContext";
import { EASE_OUT } from "../../lib/motion";

/**
 * RevealImage: a picture in a rounded frame that arrives and then keeps
 * moving. When the frame scrolls into view the picture wipes in with a
 * clip-path inset and settles from a slight scale; after that it drifts a
 * few percent inside the frame as the page scrolls, which reads as depth.
 *
 * `className` sizes the frame (the picture always covers it), so give it a
 * width and an aspect ratio or a height:
 *
 *   <RevealImage src="/services/ui-ux.webp" className="aspect-[1.618/1] w-full" />
 *
 * Anything passed as children is laid over the picture inside the frame (a
 * scrim, a drawing, a caption). Position children with `absolute`.
 *
 * The picture is lazy by default and always has width and height. Leave
 * `alt` empty when the text next to it already names the subject. The hidden
 * state is inline (`opacity:0` plus the clip), and index.css un-hides both
 * when scripting is off. Under reduced motion the picture simply fades in
 * and does not drift.
 *
 * Props
 * - src           picture src
 * - alt           alt text (default "", decorative)
 * - width         intrinsic width in px (default 1400)
 * - height        intrinsic height in px (default 781)
 * - className     classes for the frame box: width, aspect ratio, margins
 * - imgClassName  extra classes for the <img>, for example hover states
 *                 driven by a parent `group`
 * - position      CSS object-position (default "50% 50%")
 * - from          edge the wipe starts from: "bottom" (default), "top",
 *                 "start" or "end" (start and end follow the reading direction)
 * - drift         how far the picture travels inside the frame, as a percent
 *                 of the frame height (default 5; 0 turns it off)
 * - delay         seconds to wait before the wipe (default 0)
 * - eager         load immediately instead of lazily (default false)
 * - dark          make the frame a dark island, for light drawings or text on
 *                 top of the picture (default false)
 * - children      overlay content inside the frame; or a function
 *                 `(seen) => node`, where `seen` turns true once the frame
 *                 has scrolled into view (use it to start a drawing then)
 */
export interface RevealImageProps {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  imgClassName?: string;
  position?: string;
  from?: "bottom" | "top" | "start" | "end";
  drift?: number;
  delay?: number;
  eager?: boolean;
  dark?: boolean;
  children?: React.ReactNode | ((seen: boolean) => React.ReactNode);
}

const OPEN = "inset(0% 0% 0% 0%)";
const CLOSED = {
  bottom: "inset(100% 0% 0% 0%)",
  top: "inset(0% 0% 100% 0%)",
  left: "inset(0% 100% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
} as const;

export default function RevealImage({
  src,
  alt = "",
  width = 1400,
  height = 781,
  className = "",
  imgClassName = "",
  position = "50% 50%",
  from = "bottom",
  drift = 5,
  delay = 0,
  eager = false,
  dark = false,
  children,
}: RevealImageProps) {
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
  // The picture is taller than the frame by `drift` percent on each side and
  // travels from one extreme to the other while the frame crosses the screen.
  const travel = (drift / (100 + 2 * drift)) * 100;
  const y = useTransform(scrollYProgress, [0, 1], [`${-travel}%`, `${travel}%`]);
  const drifting = live && !reduce && drift > 0;

  const edge =
    from === "start" ? (isAr ? "right" : "left") : from === "end" ? (isAr ? "left" : "right") : from;
  const closed = CLOSED[edge];

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div
        className={`reveal-clip absolute inset-0 overflow-clip rounded-2xl border border-rule ${
          dark ? "dark bg-canvas" : "bg-paper-3"
        }`}
        initial={{ opacity: 0, clipPath: closed }}
        animate={seen ? { opacity: 1, clipPath: OPEN } : { opacity: 0, clipPath: closed }}
        transition={
          reduce
            ? { clipPath: { duration: 0 }, opacity: { duration: 0.3 } }
            : {
                clipPath: { duration: 1.15, ease: EASE_OUT, delay },
                opacity: { duration: 0.25, delay },
              }
        }
      >
        <motion.div
          className="absolute inset-x-0"
          style={{ top: `-${drift}%`, bottom: `-${drift}%`, ...(drifting ? { y } : {}) }}
        >
          <motion.img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className={`h-full w-full object-cover ${imgClassName}`}
            style={{ objectPosition: position }}
            initial={{ scale: 1.16 }}
            animate={{ scale: seen ? 1 : 1.16 }}
            transition={reduce ? { duration: 0 } : { duration: 1.6, ease: EASE_OUT, delay }}
          />
        </motion.div>
        {typeof children === "function" ? children(seen) : children}
      </motion.div>
    </div>
  );
}
