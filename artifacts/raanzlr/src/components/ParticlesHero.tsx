import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { ParticlesHeroProps } from "./ParticlesCanvas";

const ParticlesCanvas = lazy(() => import("./ParticlesCanvas"));

/** Resolves once the page has loaded and the main thread is idle. */
function whenIdle(run: () => void): () => void {
  let cancelled = false;
  const go = () => {
    if (cancelled) return;
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => !cancelled && run(), { timeout: 4000 });
    else setTimeout(() => !cancelled && run(), 1200);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", go);
  };
}

/**
 * Decorative particle field.
 *
 * The engine is a separate chunk, and each field starts only when the page is
 * idle and the section is near the viewport. Several fields share one page, so
 * starting them all during load blocked the main thread on phones.
 */
function ParticlesHero(props: ParticlesHeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let io: IntersectionObserver | undefined;
    const stop = whenIdle(() => {
      if (typeof IntersectionObserver === "undefined") return setShow(true);
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          setShow(true);
          io?.disconnect();
        },
        { rootMargin: "200px 0px" },
      );
      io.observe(el);
    });
    return () => {
      stop();
      io?.disconnect();
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="absolute inset-0 pointer-events-none">
      {show && (
        <Suspense fallback={null}>
          <ParticlesCanvas {...props} />
        </Suspense>
      )}
    </div>
  );
}

export default React.memo(ParticlesHero);
