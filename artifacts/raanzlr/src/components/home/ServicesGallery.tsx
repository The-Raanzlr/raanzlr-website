import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  AudioLines,
  CalendarCheck,
  Captions,
  Clapperboard,
  CodeXml,
  Database,
  FileText,
  Gauge,
  Globe,
  Languages,
  MessageCircle,
  MessageSquareText,
  PanelsTopLeft,
  PenTool,
  Zap,
} from "lucide-react";
import { Link } from "../LocalizedLink";
import { useLang } from "../../contexts/LanguageContext";
import Words from "../motion/Words";
import Schematic, { type SchematicSpec } from "./Schematic";
import { EASE_OUT, IN_VIEW, SPRING_SCROLL } from "../../lib/motion";

/**
 * Services preview: a pinned, sideways-travelling gallery.
 *
 * On wide screens the section pins to the viewport and vertical scrolling
 * drives the row of service cards sideways, each picture drifting a little
 * inside its frame for depth. A hairline under the row shows how far along
 * you are. Hovering or focusing a card dims its picture and draws that
 * service as a schematic: what goes in, what Raanzlr builds, what it connects.
 *
 * On narrow screens, short viewports and under reduced motion nothing pins:
 * the same cards become an ordinary swipeable row with snap points. That
 * plain row is also what the prerender writes, so the content never depends
 * on the scroll effect.
 */

const W = 320;
const H = 200;

const SPECS: Record<string, SchematicSpec> = {
  "ai-chatbots": {
    width: W,
    height: H,
    nodes: [
      { id: "chat", x: 44, y: 100, icon: MessageCircle },
      { id: "core", x: 138, y: 100, kind: "emblem" },
      { id: "crm", x: 260, y: 52, text: "CRM", w: 60 },
      { id: "cal", x: 260, y: 148, icon: CalendarCheck, kind: "signal" },
    ],
    wires: [
      { from: "chat", to: "core" },
      { from: "core", to: "crm" },
      { from: "core", to: "cal" },
    ],
  },
  "workflow-automation": {
    width: W,
    height: H,
    nodes: [
      { id: "trigger", x: 44, y: 100, icon: Zap, kind: "signal" },
      { id: "core", x: 138, y: 100, kind: "emblem" },
      { id: "crm", x: 260, y: 38, text: "CRM", w: 60, h: 38 },
      { id: "erp", x: 260, y: 100, text: "ERP", w: 60, h: 38 },
      { id: "db", x: 260, y: 162, icon: Database, w: 60, h: 38 },
    ],
    wires: [
      { from: "trigger", to: "core" },
      { from: "core", to: "crm" },
      { from: "core", to: "erp" },
      { from: "core", to: "db" },
    ],
  },
  "ai-video-dubbing": {
    width: W,
    height: H,
    nodes: [
      { id: "in", x: 34, y: 100, icon: Clapperboard },
      { id: "text", x: 97, y: 100, icon: Captions },
      { id: "lang", x: 160, y: 100, icon: Languages, kind: "signal" },
      { id: "voice", x: 223, y: 100, icon: AudioLines },
      { id: "out", x: 286, y: 100, icon: Clapperboard },
    ],
    wires: [
      { from: "in", to: "text" },
      { from: "text", to: "lang" },
      { from: "lang", to: "voice" },
      { from: "voice", to: "out" },
    ],
  },
  "web-development": {
    width: W,
    height: H,
    nodes: [
      { id: "design", x: 44, y: 100, icon: PanelsTopLeft },
      { id: "code", x: 138, y: 100, icon: CodeXml, kind: "signal" },
      { id: "web", x: 260, y: 52, icon: Globe },
      { id: "speed", x: 260, y: 148, icon: Gauge },
    ],
    wires: [
      { from: "design", to: "code" },
      { from: "code", to: "web" },
      { from: "code", to: "speed" },
    ],
  },
  "mobile-apps": {
    width: W,
    height: H,
    nodes: [
      { id: "design", x: 44, y: 100, icon: PenTool },
      { id: "code", x: 138, y: 100, icon: CodeXml, kind: "signal" },
      { id: "ios", x: 256, y: 52, text: "iOS", w: 72 },
      { id: "android", x: 256, y: 148, text: "Android", w: 84 },
    ],
    wires: [
      { from: "design", to: "code" },
      { from: "code", to: "ios" },
      { from: "code", to: "android" },
    ],
  },
  "custom-ai": {
    width: W,
    height: H,
    nodes: [
      { id: "docs", x: 44, y: 52, icon: FileText },
      { id: "data", x: 44, y: 148, icon: Database },
      { id: "core", x: 160, y: 100, kind: "emblem" },
      { id: "answer", x: 276, y: 100, icon: MessageSquareText, kind: "signal" },
    ],
    wires: [
      { from: "docs", to: "core" },
      { from: "data", to: "core" },
      { from: "core", to: "answer" },
    ],
  },
};

const arrow =
  "h-4 w-4 text-signal-text transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

export default function ServicesGallery() {
  const { t, isAr } = useLang();
  const reduce = useReducedMotion() ?? false;

  const sectionRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [pinned, setPinned] = useState(false);
  const [travel, setTravel] = useState(0);
  const [hovered, setHovered] = useState<string | null>(null);
  // The transform below reads these through a ref so it always sees the
  // current values without being re-created.
  const live = useRef({ pinned: false, travel: 0, rtl: isAr });
  live.current = { pinned, travel, rtl: isAr };

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 640px)");
    const update = () => {
      const on = mq.matches && !reduce;
      setPinned(on);
      const track = trackRef.current;
      const view = viewRef.current;
      if (on && track && view) setTravel(Math.max(0, track.scrollWidth - view.clientWidth));
    };
    update();
    const observer = new ResizeObserver(update);
    if (trackRef.current) observer.observe(trackRef.current);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [reduce]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, SPRING_SCROLL);
  const x = useTransform(progress, (p) => {
    const { pinned: on, travel: distance, rtl } = live.current;
    return on ? (rtl ? 1 : -1) * p * distance : 0;
  });
  // Each picture drifts inside its frame as the row travels.
  const drift = useTransform(progress, (p) => {
    const { pinned: on, rtl } = live.current;
    return on ? `${(rtl ? -1 : 1) * (p - 0.5) * 9}%` : "0%";
  });

  const items = t.services.items.slice(0, 6);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative scroll-mt-fib-89 border-y border-rule bg-paper-2/50"
      style={pinned ? { height: `calc(100svh + ${travel}px)` } : undefined}
    >
      <div
        className={
          pinned
            ? "sticky top-0 flex h-[100svh] flex-col justify-center overflow-clip pb-fib-34 pt-fib-89"
            : "section-pad"
        }
      >
        <div className="shell">
          <div className="flex flex-col gap-fib-21 md:flex-row md:items-end md:justify-between">
            <div>
              <Words as="h2" text={t.home.servicesPreview} className="t-section max-w-[55rem]" />
              <motion.p
                className="t-lead mt-fib-13 max-w-[43.2rem]"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={IN_VIEW}
                transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.15 }}
              >
                {t.home.servicesPreviewSub}
              </motion.p>
            </div>
            <Link
              to="/services"
              className="focus-ring group inline-flex min-h-11 flex-none items-center gap-fib-8 self-start text-base font-semibold text-ink md:self-end"
            >
              <span className="link-draw">{t.cta.viewAll}</span>
              <ArrowUpRight className={arrow} aria-hidden />
            </Link>
          </div>
        </div>

        <div
          ref={viewRef}
          className={`mt-fib-34 ${pinned ? "" : "snap-x snap-mandatory scroll-px-[var(--gutter)] overflow-x-auto overscroll-x-contain pb-fib-13"}`}
        >
          <motion.div
            ref={trackRef}
            className="flex w-max gap-fib-21 px-[max(var(--gutter),calc((100vw-80rem)/2))] lg:gap-fib-34"
            style={{ x }}
          >
            {items.map((s) => {
              const spec = SPECS[s.key];
              return (
                <Link
                  key={s.key}
                  to={`/services/${s.key}`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setHovered(s.key);
                  }}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(":focus-visible")) setHovered(s.key);
                  }}
                  onBlur={() => setHovered(null)}
                  className="group relative block w-[min(82vw,22rem)] flex-none snap-start rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal lg:w-[clamp(21rem,29vw,27rem)]"
                >
                  <div className="dark relative h-[13.5rem] overflow-clip rounded-2xl border border-rule bg-canvas lg:h-[min(34svh,21rem)]">
                    <motion.img
                      src={s.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={1400}
                      height={781}
                      className="absolute inset-y-0 -left-[7%] h-full w-[114%] max-w-none object-cover transition-[scale,opacity] duration-700 ease-out group-hover:scale-105 group-hover:opacity-25 group-focus-visible:scale-105 group-focus-visible:opacity-25"
                      style={{ x: drift }}
                    />
                    {/* how it works, drawn over the dimmed picture */}
                    {hovered === s.key && spec && (
                      <div className="absolute inset-0 flex items-center justify-center p-fib-13">
                        <Schematic spec={spec} flip={isAr} className="h-full max-h-[13rem] w-full" />
                      </div>
                    )}
                  </div>
                  <h3 className="t-title mt-fib-21">{s.title}</h3>
                  <p className="t-body mt-fib-8 line-clamp-3">{s.desc}</p>
                  <span className="mt-fib-13 inline-flex min-h-11 items-center gap-fib-8 text-sm font-semibold text-ink-2 transition-colors duration-300 group-hover:text-ink">
                    {t.cta.viewDetails}
                    <ArrowUpRight className={arrow} aria-hidden />
                  </span>
                </Link>
              );
            })}
          </motion.div>
        </div>

        {/* how far along the row */}
        {pinned && (
          <div className="shell mt-fib-21">
            <div className="h-px bg-rule-strong" aria-hidden>
              <motion.div
                className="h-px origin-left bg-signal rtl:origin-right"
                style={{ scaleX: progress }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
