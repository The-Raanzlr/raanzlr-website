import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useLite } from "../../lib/perf";

/**
 * Hero film: the 15-second brand loop ("Signal") as the hero's full-bleed
 * background, in both themes and at every size.
 *
 * What it does beyond playing:
 * - The first frame is a real <img> in the prerendered HTML, so the hero is
 *   never an empty black box while the bundle loads; the video fades in over
 *   it once it can play.
 * - Wide screens get the 16:9 cut (mirrored plate for Arabic, logo never
 *   mirrored); narrow screens get the 4:5 cut with the logo centred.
 * - The picture leans a few pixels against the pointer and a soft pool of
 *   signal light follows the cursor, so the hero answers the visitor.
 * - As the page scrolls and the next section slides over the hero, the film
 *   pushes in and dims, then stops decoding once it is fully covered.
 * - prefers-reduced-motion and Save-Data get the still brand frame instead
 *   of video, and nothing moves with the pointer or the scroll.
 */

const WIDE = "/video/raanzlr-hero";
const TALL = "/video/raanzlr-film-4x5";

/** Where the busy part of each cut sits, so it stays in frame when cropped. */
const FOCUS = "object-[50%_58%] lg:ltr:object-[72%_34%] lg:rtl:object-[28%_34%]";

export default function HeroFilm({ isAr, paused }: { isAr: boolean; paused: boolean }) {
  const reduce = useReducedMotion();
  const lite = useLite();
  const videoRef = useRef<HTMLVideoElement>(null);
  const viewport = useRef({ w: 1440, h: 900 });

  const [mounted, setMounted] = useState(false);
  const [wide, setWide] = useState(true);
  const [saveData, setSaveData] = useState(false);
  const [ready, setReady] = useState(false);
  const [covered, setCovered] = useState(false);

  const wideBase = `${WIDE}${isAr ? "-rtl" : ""}`;

  // ── scroll: push in and dim while the next section slides over ─────────
  const { scrollY } = useScroll();
  const progress = useTransform(scrollY, (y) => Math.min(1, Math.max(0, y / viewport.current.h)));
  const scale = useTransform(progress, [0, 1], [1, 1.16]);
  const dim = useTransform(progress, [0, 0.95], [1, 0.2]);
  useMotionValueEvent(progress, "change", (p) => {
    const next = p >= 0.985;
    setCovered((prev) => (prev === next ? prev : next));
  });

  // ── pointer: parallax and the light that follows the cursor ────────────
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const shiftX = useSpring(px, { stiffness: 70, damping: 22 });
  const shiftY = useSpring(py, { stiffness: 70, damping: 22 });
  const glowX = useMotionValue(-600);
  const glowY = useMotionValue(-600);
  const lightX = useSpring(glowX, { stiffness: 120, damping: 24 });
  const lightY = useSpring(glowY, { stiffness: 120, damping: 24 });
  const lightOn = useMotionValue(0);
  const lightOpacity = useSpring(lightOn, { stiffness: 90, damping: 24 });

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 1024px)");
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    setSaveData(Boolean(nav.connection?.saveData));
    const size = () => {
      viewport.current = { w: window.innerWidth, h: window.innerHeight };
      setWide(mq.matches);
    };
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const { w, h } = viewport.current;
      px.set((e.clientX / w - 0.5) * -22);
      py.set((e.clientY / h - 0.5) * -14);
      glowX.set(e.clientX - 288);
      glowY.set(e.clientY - 288);
      lightOn.set(1);
    };
    const onLeave = () => lightOn.set(0);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce, px, py, glowX, glowY, lightOn]);

  const still = Boolean(reduce) || saveData;

  // Decode only when someone can see it.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const sync = () => {
      if (paused || covered || document.hidden) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [paused, covered, mounted, wide, isAr, still]);

  const media = `absolute inset-0 h-full w-full object-cover ${FOCUS}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-clip bg-canvas"
      style={{ visibility: covered ? "hidden" : "visible" }}
    >
      <motion.div
        className="absolute -inset-7"
        // will-change keeps the film on its own GPU layer, so the scroll push-in
        // and dim move a texture. Without it every scroll frame rebuilt the
        // page's layer tree, the largest single cost on a slow phone.
        // In lite mode the film stays put while the next section covers it.
        style={reduce || lite ? undefined : { scale, opacity: dim, x: shiftX, y: shiftY, willChange: "transform, opacity" }}
      >
        {/* First frame, in the HTML from the start. */}
        <picture>
          <source media="(min-width: 1024px)" srcSet={`${wideBase}-poster.webp`} />
          <img
            src={`${TALL}-poster.webp`}
            alt=""
            className={media}
            decoding="async"
            fetchPriority="high"
          />
        </picture>

        {mounted && still && (
          <img
            src={`${wide ? wideBase : TALL}-still.webp`}
            alt=""
            className={media}
            decoding="async"
          />
        )}

        {mounted && !still && (
          <video
            key={wide ? wideBase : TALL}
            ref={videoRef}
            className={`${media} transition-opacity duration-700 ease-out ${ready ? "opacity-100" : "opacity-0"}`}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            onCanPlay={() => setReady(true)}
          >
            {wide ? (
              /* VP9 first: nearly every laptop decodes it in hardware. AV1 is
                 smaller but is software-decoded on machines older than about
                 2021, which costs a CPU core for as long as the hero is up. */
              <>
                <source src={`${wideBase}-1080p.webm`} type='video/webm; codecs="vp9"' />
                <source src={`${wideBase}-720p.mp4`} type="video/mp4" />
              </>
            ) : (
              <>
                <source src={`${TALL}-1080x1350.webm`} type='video/webm; codecs="vp9"' />
                <source src={`${TALL}-720x900.mp4`} type="video/mp4" />
              </>
            )}
          </video>
        )}
      </motion.div>

      {/* the light that follows the cursor */}
      {!reduce && (
        <motion.div
          className="signal-glow absolute left-0 top-0 hidden h-[36rem] w-[36rem] lg:block"
          style={{ x: lightX, y: lightY, opacity: lightOpacity }}
        />
      )}

      {/* quiet side under the headline: start side on wide screens, top on narrow */}
      <div className="absolute inset-0 bg-gradient-to-b from-canvas/95 via-canvas/70 via-45% to-transparent to-80% lg:bg-gradient-to-r lg:from-canvas/95 lg:via-canvas/55 lg:via-38% lg:to-transparent lg:to-68% lg:rtl:bg-gradient-to-l" />
      {/* navbar legibility at the top, a floor for the type band at the bottom */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-canvas/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-canvas via-canvas/70 to-transparent" />
      <div className="noise absolute inset-0" />
    </div>
  );
}
