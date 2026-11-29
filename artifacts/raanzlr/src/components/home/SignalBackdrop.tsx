import React, { useEffect, useRef } from "react";
import { isLite, onLite } from "../../lib/perf";

/**
 * The living background behind the page sections.
 *
 * Long hairlines run across the screen, each one swaying slowly; now and then
 * a bright pulse travels along one of them. Scrolling slides the whole field
 * (slower than the content, so it reads as depth) and ripples it, and the
 * lines part around the pointer. It is the same signal language as the
 * closing band, where these lines finally converge on the logo.
 *
 * Kept deliberately cheap, because it is on screen for most of the page:
 * - one canvas, a dozen or so polylines, drawn at 30 frames a second
 * - device pixel ratio capped at 1.5
 * - stops when the layer is off screen or the tab is hidden
 * - one still frame, no loop, under prefers-reduced-motion or lite mode
 * - it times its own drawing and steps down if the device is slow: first to
 *   coarser lines at 20 frames a second, then to a still frame
 *
 * Decorative: aria-hidden, and it never takes pointer events.
 */

type RGB = [number, number, number];
interface Seed {
  y0: number;
  a: number;
  b: number;
  amp: number;
}
interface Pulse {
  line: number;
  u: number;
  speed: number;
}

const TAU = Math.PI * 2;
const PAD = 60;
// Quality steps: 0 full, 1 coarser and slower, 2 a still frame.
const FRAME_MS = [1000 / 30, 1000 / 20];
const DPR_CAP = [1.5, 1];
// Script time one frame of drawing may take before the next step down.
const BUDGET_MS = 5;

function hexToRgb(value: string, fallback: RGB): RGB {
  const hex = value.trim().replace("#", "");
  if (hex.length === 3) return [0, 1, 2].map((i) => parseInt(hex[i] + hex[i], 16)) as RGB;
  if (hex.length === 6) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
  return fallback;
}
const rgba = (c: RGB, alpha: number) => `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;

export default function SignalBackdrop({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = reduceQuery.matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let rtl = false;
    let ink: RGB = [245, 247, 250];
    let signal: RGB = [0, 229, 255];
    let lineAlpha = 0.1;
    let seeds: Seed[] = [];
    let pulses: Pulse[] = [];
    let lastSpawn = 0;
    let quality = 0;
    let cost = 0; // running average of the script time of one draw
    let timed = 0;
    const pointer = { x: 0, y: 0, k: 0, target: 0 };

    let seed = 29;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const measure = () => {
      const cs = getComputedStyle(wrap);
      ink = hexToRgb(cs.getPropertyValue("--ink"), ink);
      signal = hexToRgb(cs.getPropertyValue("--signal"), signal);
      const luminance = (ink[0] * 299 + ink[1] * 587 + ink[2] * 114) / 1000;
      // Light ink on the dark ground can carry more than dark ink on the
      // light ground, where the lines run behind dark text.
      lineAlpha = luminance > 128 ? 0.14 : 0.09;
      rtl = cs.direction === "rtl";

      const r = wrap.getBoundingClientRect();
      w = r.width;
      h = r.height;
      // Phones have dense screens and weaker graphics chips: soft hairlines do
      // not need the extra pixels there, and drawing 2.25 times fewer is a
      // real saving on every frame.
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : DPR_CAP[Math.min(quality, 1)]);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));

      const count = Math.max(7, Math.min(15, Math.round(h / 72)));
      if (seeds.length !== count) {
        seed = 29;
        seeds = Array.from({ length: count }, (_, i) => ({
          y0: (i + 0.25 + rand() * 0.5) / count,
          a: rand() * TAU,
          b: rand() * TAU,
          amp: 10 + rand() * 16,
        }));
        pulses = [];
      }
    };

    const lineY = (s: Seed, x: number, t: number, scroll: number) => {
      const span = h + PAD * 2;
      // The field slides against the scroll at a fraction of its speed.
      const base = ((((s.y0 * span - scroll * 0.07) % span) + span) % span) - PAD;
      let y =
        base +
        Math.sin(x * 0.0042 + s.a + t * 0.22 + scroll * 0.0016) * s.amp * 0.62 +
        Math.sin(x * 0.0115 + s.b - t * 0.36) * s.amp * 0.38;
      if (pointer.k > 0.002) {
        const dx = x - pointer.x;
        const dy = base - pointer.y;
        const falloff = Math.exp(-(dx * dx + dy * dy) / 24200); // sigma = 110px
        y += (dy / (Math.abs(dy) + 16)) * 26 * pointer.k * falloff;
      }
      return y;
    };

    const draw = (now: number, dt: number) => {
      const t = reduce ? 2.2 : now / 1000;
      const scroll = window.scrollY;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (rtl) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // lines fade out toward both edges of the screen
      const fade = ctx.createLinearGradient(0, 0, w, 0);
      fade.addColorStop(0, rgba(ink, 0));
      fade.addColorStop(0.16, rgba(ink, lineAlpha));
      fade.addColorStop(0.84, rgba(ink, lineAlpha));
      fade.addColorStop(1, rgba(ink, 0));
      ctx.strokeStyle = fade;
      ctx.lineWidth = 1;
      const step = quality === 0 ? Math.max(16, w / 80) : Math.max(28, w / 44);
      for (const s of seeds) {
        ctx.beginPath();
        ctx.moveTo(0, lineY(s, 0, t, scroll));
        for (let x = step; x <= w + step; x += step) ctx.lineTo(x, lineY(s, x, t, scroll));
        ctx.stroke();
      }

      if (reduce) return;

      // pulses
      if (now - lastSpawn > 1500 && pulses.length < 3 && seeds.length) {
        lastSpawn = now;
        pulses.push({ line: Math.floor(rand() * seeds.length), u: -0.05, speed: 0.11 + rand() * 0.1 });
      }
      ctx.lineWidth = 1.5;
      const tail = 0.07;
      for (const p of pulses) {
        p.u += p.speed * dt;
        const s = seeds[p.line];
        if (!s) continue;
        const head = Math.min(Math.max(p.u, 0), 1) * w;
        const start = Math.max(0, (p.u - tail) * w);
        if (head <= start) continue;
        // brightest mid-screen, gone at the edges
        const mid = Math.sin(Math.min(Math.max(p.u, 0), 1) * Math.PI);
        ctx.strokeStyle = rgba(signal, 0.85 * mid);
        ctx.beginPath();
        ctx.moveTo(start, lineY(s, start, t, scroll));
        for (let x = start + 8; x < head; x += 8) ctx.lineTo(x, lineY(s, x, t, scroll));
        const headY = lineY(s, head, t, scroll);
        ctx.lineTo(head, headY);
        ctx.stroke();
        ctx.fillStyle = rgba(signal, mid);
        ctx.beginPath();
        ctx.arc(head, headY, 2, 0, TAU);
        ctx.fill();
      }
      pulses = pulses.filter((p) => p.u < 1 + tail);
    };

    // ── loop control ──────────────────────────────────────────────────
    let raf = 0;
    let last = 0;
    let inView = true;
    const shouldRun = () =>
      !reduce && quality < 2 && !isLite() && inView && document.visibilityState === "visible";
    const frame = (now: number) => {
      raf = 0;
      const elapsed = now - last;
      if (elapsed >= FRAME_MS[Math.min(quality, 1)] - 1) {
        last = now;
        pointer.k += (pointer.target - pointer.k) * 0.14;
        const began = performance.now();
        draw(now, Math.min(elapsed / 1000, 0.08));
        // Time the drawing; a device that cannot afford it gets a lighter one.
        const took = performance.now() - began;
        cost = timed ? cost * 0.9 + took * 0.1 : took;
        timed += 1;
        if (timed > 45 && cost > BUDGET_MS) {
          quality += 1;
          timed = 0;
          measure();
          draw(now, 0);
        }
      }
      if (shouldRun()) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && shouldRun()) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const still = () => draw(performance.now(), 0);

    const onResize = () => {
      measure();
      if (!raf) still();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left;
      pointer.x = rtl ? r.width - x : x;
      pointer.y = e.clientY - r.top;
      pointer.target = x >= 0 && x <= r.width && pointer.y >= 0 && pointer.y <= r.height ? 1 : 0;
    };
    const onLeave = () => {
      pointer.target = 0;
    };
    const onScroll = () => {
      // Under reduced motion there is no loop, so follow the scroll by hand.
      if (reduce && inView) still();
    };
    const onReduce = () => {
      reduce = reduceQuery.matches;
      if (reduce) {
        cancelAnimationFrame(raf);
        raf = 0;
        still();
      } else kick();
    };

    measure();
    still();
    kick();

    // Lite mode can switch on while the page is open: stop where we are.
    const offLite = onLite(() => {
      cancelAnimationFrame(raf);
      raf = 0;
      still();
    });

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(wrap);
    const viewObserver = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      kick();
    });
    viewObserver.observe(wrap);
    const themeObserver = new MutationObserver(onResize);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "dir"] });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", kick);
    reduceQuery.addEventListener("change", onReduce);

    return () => {
      cancelAnimationFrame(raf);
      offLite();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", kick);
      reduceQuery.removeEventListener("change", onReduce);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className={`pointer-events-none ${className}`}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
