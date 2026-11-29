import React, { useEffect, useRef } from "react";

/**
 * Closing visual: many inputs, one signal, the logo, one result.
 *
 * A dozen lines come in from the left, each a little restless, and settle
 * into a single cyan line. That line is drawn exactly onto the logo's own
 * pulse line, so the two read as one stroke. Every so often a pulse travels
 * in along a line, runs the trunk, follows the heartbeat through the logo,
 * and leaves from the logo's tip. The outgoing line is violet, because the
 * logo's own tip is violet: cyan in, violet out, one continuous path.
 *
 * The logo is the master artwork (03-Logo-Files/RaanzlrLogo.jpg), cropped to
 * the emblem and never redrawn or mirrored. The coordinates below are where
 * its line sits inside that 900x480 crop, which is what lets the canvas meet
 * it to the pixel at any size.
 *
 * The canvas sits above the image so the travelling pulse can light the
 * logo's line. It stops when off screen or when the tab is hidden, and draws
 * one still frame under prefers-reduced-motion.
 */

const LOGO_W = 1000;
const LOGO_H = 570;
/** Height of the logo's line inside the crop. */
const LINE_Y = 325;
/**
 * The canvas draws the flat parts of the logo's line itself, over the
 * artwork: the incoming line runs right up to where the heartbeat starts,
 * and the outgoing line starts at the chevron's point. That way there is no
 * join to see, and each side is one colour from end to end.
 */
const TAIL_IN = 340;
const TAIL_OUT = 752;
/** The logo's line between those two points: the heartbeat, then the chevron's point. */
const HEART: ReadonlyArray<readonly [number, number]> = [
  [TAIL_IN, 325],
  [380, 247],
  [413, 390],
  [452, 323],
  [676, 323],
  [TAIL_OUT, 325],
];

/** One heartbeat for the outgoing line, as offsets from the baseline in px. */
const BLIP: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [10, 0],
  [16, -13],
  [25, 15],
  [33, -7],
  [39, 5],
  [45, 0],
  [58, 0],
];
const BLIP_W = 58;
const TAU = Math.PI * 2;
/**
 * Softens the left and right ends of the artwork, where its own line tails
 * off. The band behind it is the artwork's exact ground colour, so there is
 * no edge to hide above or below.
 */
const FEATHER = "linear-gradient(to right, transparent 0%, #000 7%, #000 93%, transparent 100%)";

type RGB = [number, number, number];
interface Seed {
  y0: number;
  a: number;
  b: number;
  c: number;
  amp: number;
}
interface Packet {
  line: number;
  u: number;
  speed: number;
}
/** A pulse past the fan: on the trunk (stage 0) or inside the logo (stage 1). */
interface Run {
  stage: 0 | 1;
  pos: number;
}

function hexToRgb(value: string, fallback: RGB): RGB {
  const hex = value.trim().replace("#", "");
  if (hex.length === 3) return [0, 1, 2].map((i) => parseInt(hex[i] + hex[i], 16)) as RGB;
  if (hex.length === 6) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
  return fallback;
}
const rgba = (c: RGB, alpha: number) => `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
const mix = (a: RGB, b: RGB, t: number): RGB =>
  [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as RGB;

interface SignalFieldProps {
  className?: string;
  /** Positions and sizes the logo inside the field. */
  nodeClassName?: string;
  /** Freeze the field on its current frame. */
  paused?: boolean;
}

export default function SignalField({
  className = "",
  nodeClassName = "",
  paused = false,
}: SignalFieldProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const pausedRef = useRef(paused);
  const syncRef = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    syncRef.current();
  }, [paused]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!wrap || !canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = reduceQuery.matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let cy = 0;
    let joinX = 1; // where the fan has become one line
    let inX = 1; // where the trunk meets the logo's own line
    let outX = 1; // where the logo's tip hands over to the outgoing line
    let exitEnd = 1;
    let haloX = 0;
    let haloR = 0;
    let heart: Array<[number, number]> = [];
    let heartLen: number[] = [0];
    let noise = 12;

    let ink: RGB = [245, 247, 250];
    let signal: RGB = [0, 229, 255];
    let violet: RGB = [150, 120, 245];

    let seeds: Seed[] = [];
    let packets: Packet[] = [];
    let runs: Run[] = [];
    let blips: number[] = [];
    let lastSpawn = 0;
    let lastBlip = -2000;
    let flash = 0;
    const pointer = { x: 0, y: 0, k: 0, target: 0 };

    let seed = 11;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const measure = () => {
      const cs = getComputedStyle(wrap);
      ink = hexToRgb(cs.getPropertyValue("--ink"), ink);
      signal = hexToRgb(cs.getPropertyValue("--signal"), signal);
      // The logo's tip is a light violet; the brand violet is its deep end.
      violet = mix(hexToRgb(cs.getPropertyValue("--violet"), [91, 43, 224]), [255, 255, 255], 0.42);
      exitEnd = parseFloat(cs.getPropertyValue("--sf-exit")) || 1;

      const r = wrap.getBoundingClientRect();
      const n = img.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));

      const sx = n.width / LOGO_W;
      const sy = n.height / LOGO_H;
      const left = n.left - r.left;
      const top = n.top - r.top;
      cy = top + LINE_Y * sy;
      inX = left + TAIL_IN * sx;
      outX = left + TAIL_OUT * sx;
      joinX = Math.max(1, inX - Math.max(80, n.width * 0.5));
      haloX = left + n.width * 0.54;
      haloR = n.width * 0.5;
      heart = HEART.map(([x, y]) => [left + x * sx, top + y * sy]);
      heartLen = [0];
      for (let i = 1; i < heart.length; i++) {
        heartLen.push(heartLen[i - 1] + Math.hypot(heart[i][0] - heart[i - 1][0], heart[i][1] - heart[i - 1][1]));
      }
      noise = w < 640 ? 7 : 12;

      const count = w < 640 ? 8 : 12;
      if (seeds.length !== count) {
        seed = 11;
        seeds = Array.from({ length: count }, (_, i) => ({
          y0: (i + 0.5) / count,
          a: rand() * TAU,
          b: rand() * TAU,
          c: rand() * TAU,
          amp: 0.6 + rand() * 0.8,
        }));
        packets = [];
        runs = [];
      }
    };

    /** Height of one line at x: spread at the left, one line by joinX. */
    const lineY = (s: Seed, x: number, t: number) => {
      const p = Math.min(Math.max(x / joinX, 0), 1);
      const spread = 1 - p * p * (3 - 2 * p);
      const base = cy + (0.04 * h + s.y0 * 0.92 * h - cy) * spread;
      const wave =
        Math.sin(x * 0.0105 + s.a + t * 0.5) * 0.6 +
        Math.sin(x * 0.026 + s.b - t * 0.8) * 0.3 +
        Math.sin(x * 0.058 + s.c + t * 1.2) * 0.1;
      let y = base + wave * noise * s.amp * Math.pow(spread, 0.85);
      if (pointer.k > 0.002) {
        const dx = x - pointer.x;
        const dy = base - pointer.y;
        const falloff = Math.exp(-(dx * dx + dy * dy) / 16200);
        y += (dy / (Math.abs(dy) + 14)) * 26 * pointer.k * falloff * spread;
      }
      return y;
    };

    /** Point at a distance along the logo's line. */
    const heartAt = (d: number): [number, number] => {
      const total = heartLen[heartLen.length - 1];
      const dist = Math.min(Math.max(d, 0), total);
      let i = 1;
      while (i < heartLen.length - 1 && heartLen[i] < dist) i++;
      const seg = heartLen[i] - heartLen[i - 1] || 1;
      const k = (dist - heartLen[i - 1]) / seg;
      return [
        heart[i - 1][0] + (heart[i][0] - heart[i - 1][0]) * k,
        heart[i - 1][1] + (heart[i][1] - heart[i - 1][1]) * k,
      ];
    };

    /** A line with a soft halo under it, so it matches the logo's lit line. */
    type Paint = string | CanvasGradient;
    const lit = (path: () => void, colour: Paint, glow: Paint, width: number) => {
      ctx.strokeStyle = glow;
      ctx.lineWidth = width * 3.6;
      path();
      ctx.stroke();
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      path();
      ctx.stroke();
    };

    const draw = (now: number, dt: number) => {
      const t = reduce ? 3.4 : now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.globalCompositeOperation = "source-over";

      // ── the inputs ───────────────────────────────────────────────────
      const fan = ctx.createLinearGradient(0, 0, joinX, 0);
      fan.addColorStop(0, rgba(ink, 0));
      fan.addColorStop(0.18, rgba(ink, 0.22));
      fan.addColorStop(0.7, rgba(ink, 0.34));
      fan.addColorStop(1, rgba(signal, 0.9));
      ctx.strokeStyle = fan;
      ctx.lineWidth = 1.1;
      const step = Math.max(9, joinX / 64);
      for (const s of seeds) {
        ctx.beginPath();
        ctx.moveTo(0, lineY(s, 0, t));
        for (let x = step; x < joinX; x += step) ctx.lineTo(x, lineY(s, x, t));
        ctx.lineTo(joinX, cy);
        ctx.stroke();
      }

      // ── the trunk: one cyan line, onto the logo's own line ───────────
      lit(
        () => {
          ctx.beginPath();
          ctx.moveTo(joinX, cy);
          ctx.lineTo(inX, cy);
        },
        rgba(signal, 0.95),
        rgba(signal, 0.16),
        2,
      );

      // ── the result: one violet line from the logo's tip ──────────────
      const end = Math.max(outX + 1, exitEnd * w);
      const out = ctx.createLinearGradient(outX, 0, end, 0);
      out.addColorStop(0, rgba(violet, 0.95));
      out.addColorStop(0.6, rgba(violet, 0.5));
      out.addColorStop(1, rgba(violet, 0));
      const outGlow = ctx.createLinearGradient(outX, 0, end, 0);
      outGlow.addColorStop(0, rgba(violet, 0.16));
      outGlow.addColorStop(1, rgba(violet, 0));
      const marks = reduce ? [outX + (end - outX) * 0.45] : blips.slice().sort((p, q) => p - q);
      lit(
        () => {
          ctx.beginPath();
          ctx.moveTo(outX, cy);
          for (const lead of marks) {
            const start = lead - BLIP_W;
            for (const [ox, oy] of BLIP) {
              const x = start + ox;
              if (x > outX && x < end) ctx.lineTo(x, cy + oy);
            }
          }
          ctx.lineTo(end, cy);
        },
        out,
        outGlow,
        2,
      );

      if (reduce) return;

      // ── pulses: in along a line, down the trunk, through the logo ────
      if (now - lastSpawn > 620 && packets.length < 5 && seeds.length) {
        lastSpawn = now;
        packets.push({ line: Math.floor(rand() * seeds.length), u: 0.05, speed: 0.22 + rand() * 0.16 });
      }
      ctx.strokeStyle = rgba(signal, 0.95);
      ctx.fillStyle = rgba(signal, 1);
      ctx.lineWidth = 1.7;
      const tail = 0.085;
      for (const p of packets) {
        p.u += p.speed * dt;
        const s = seeds[p.line];
        if (!s) continue;
        const head = Math.min(p.u, 1) * joinX;
        const start = Math.max(0, (p.u - tail) * joinX);
        ctx.beginPath();
        ctx.moveTo(start, lineY(s, start, t));
        for (let x = start + 6; x < head; x += 6) ctx.lineTo(x, lineY(s, x, t));
        const headY = p.u >= 1 ? cy : lineY(s, head, t);
        ctx.lineTo(head, headY);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(head, headY, 2, 0, TAU);
        ctx.fill();
      }
      for (const p of packets) if (p.u >= 1) runs.push({ stage: 0, pos: joinX });
      packets = packets.filter((p) => p.u < 1);

      ctx.globalCompositeOperation = "lighter";
      const total = heartLen[heartLen.length - 1];
      for (const run of runs) {
        if (run.stage === 0) {
          run.pos += 640 * dt;
          const x = Math.min(run.pos, inX);
          ctx.strokeStyle = rgba(ink, 0.95);
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(Math.max(joinX, x - 30), cy);
          ctx.lineTo(x, cy);
          ctx.stroke();
          if (run.pos >= inX) {
            run.stage = 1;
            run.pos = 0;
          }
        } else {
          run.pos += 560 * dt;
          // a short bright stretch following the heartbeat inside the logo
          ctx.strokeStyle = rgba(ink, 0.9);
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          const from = Math.max(0, run.pos - 46);
          const [x0, y0] = heartAt(from);
          ctx.moveTo(x0, y0);
          for (let d = from + 6; d < run.pos; d += 6) {
            const [x, y] = heartAt(d);
            ctx.lineTo(x, y);
          }
          const [hx, hy] = heartAt(run.pos);
          ctx.lineTo(hx, hy);
          ctx.stroke();
          const bloom = ctx.createRadialGradient(hx, hy, 0, hx, hy, 18);
          bloom.addColorStop(0, rgba(signal, 0.55));
          bloom.addColorStop(1, rgba(signal, 0));
          ctx.fillStyle = bloom;
          ctx.fillRect(hx - 18, hy - 18, 36, 36);
          if (run.pos >= total) {
            flash = 1;
            if (now - lastBlip > 1500) {
              lastBlip = now;
              blips.push(outX);
            }
          }
        }
      }
      runs = runs.filter((run) => run.stage === 0 || run.pos < total);
      blips = blips.map((x) => x + 240 * dt).filter((x) => x - BLIP_W < end);

      // ── the logo lights up as each pulse leaves it ───────────────────
      if (flash > 0.01) {
        const halo = ctx.createRadialGradient(haloX, cy, 0, haloX, cy, haloR);
        halo.addColorStop(0, rgba(signal, 0.2 * flash));
        halo.addColorStop(1, rgba(signal, 0));
        ctx.fillStyle = halo;
        ctx.fillRect(haloX - haloR, cy - haloR, haloR * 2, haloR * 2);
        flash = Math.max(0, flash - dt * 1.9);
      }
      ctx.globalCompositeOperation = "source-over";
    };

    // ── loop control ──────────────────────────────────────────────────
    let raf = 0;
    let last = 0;
    let inView = true;
    const shouldRun = () =>
      !reduce && !pausedRef.current && inView && document.visibilityState === "visible";
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      pointer.k += (pointer.target - pointer.k) * 0.09;
      draw(now, dt);
      if (shouldRun()) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && shouldRun()) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const still = () => draw(performance.now(), 0);
    syncRef.current = () => {
      if (shouldRun()) kick();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const onResize = () => {
      measure();
      if (!raf) still();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = wrap.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.target =
        pointer.x >= 0 && pointer.x <= r.width && pointer.y >= 0 && pointer.y <= r.height ? 1 : 0;
    };
    const onLeave = () => {
      pointer.target = 0;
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

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(wrap);
    const viewObserver = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      kick();
    });
    viewObserver.observe(wrap);
    const themeObserver = new MutationObserver(onResize);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "dir"] });
    img.addEventListener("load", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", kick);
    reduceQuery.addEventListener("change", onReduce);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      img.removeEventListener("load", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", kick);
      reduceQuery.removeEventListener("change", onReduce);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" dir="ltr" className={`pointer-events-none ${className}`}>
      <div className={`absolute ${nodeClassName}`}>
        {/* The master artwork has a near-black ground baked in. `lighten`
            lets only what is brighter than the band through, and the mask
            feathers the edges, so no rectangle shows around the logo. */}
        <img
          ref={imgRef}
          src="/logo-emblem-master.webp"
          alt=""
          width={LOGO_W}
          height={LOGO_H}
          decoding="async"
          loading="lazy"
          className="h-auto w-full"
          style={{ maskImage: FEATHER, WebkitMaskImage: FEATHER }}
        />
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
