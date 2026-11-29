import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { Link } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
import HeroHeadline from "../components/HeroHeadline";
import AgentConsole from "../components/AgentConsole";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import Words from "../components/motion/Words";
import HeroFilm from "../components/home/HeroFilm";
import SignalBackdrop from "../components/home/SignalBackdrop";
import SignalField from "../components/home/SignalField";
import SignalRail, { type RailItem } from "../components/home/SignalRail";
import WhyPinned from "../components/home/WhyPinned";
import ServicesGallery from "../components/home/ServicesGallery";
import ScrubText from "../components/home/ScrubText";
import { EASE_OUT, IN_VIEW, SPRING_SCROLL } from "../lib/motion";
import { useLite } from "../lib/perf";

/**
 * Homepage FAQ accordion.
 *
 * The answer is always in the DOM and collapsed with CSS, never conditionally
 * rendered. Rendering it only when `open` meant the prerendered homepage
 * shipped five commercial questions with no answer text at all — invisible to
 * crawlers and to answer engines, on the most-linked page on the site.
 *
 * `grid-template-rows` animates from 0fr to 1fr, which collapses the row
 * without needing a measured pixel height, and `visibility` keeps the collapsed
 * copy out of the tab order and out of a screen reader's buffer.
 */
function HomeFAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const answerId = useId();
  return (
    <div className="border-b border-rule">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={answerId}
        className="focus-ring group flex min-h-[4.5rem] w-full items-center justify-between gap-fib-21 py-fib-21 text-start"
      >
        <span className="text-lg font-semibold leading-snug text-ink sm:text-lg">{q}</span>
        <span
          className={`flex h-9 w-9 flex-none items-center justify-center rounded-full border transition-colors duration-300 ${
            open ? "border-signal text-signal-text" : "border-rule-strong text-ink-3 group-hover:border-ink-3 group-hover:text-ink"
          }`}
        >
          <Plus
            aria-hidden
            className={`h-4 w-4 transition-transform duration-300 ease-out motion-reduce:transition-none ${open ? "rotate-45" : ""}`}
          />
        </span>
      </button>
      <div
        id={answerId}
        className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
        style={{
          gridTemplateRows: open ? "1fr" : "0fr",
          visibility: open ? "visible" : "hidden",
        }}
      >
        <div className="overflow-hidden">
          <p className="t-body max-w-[43.2rem] pb-fib-34">{a}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * The console arrives as you scroll to it: it starts tipped back, small and
 * low, and swings upright into place as its top edge climbs the screen, with
 * a pool of signal light coming up behind it. Everything is tied to the
 * scroll position, so it can be scrubbed back and forth.
 */
function ConsoleDock({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  // A slow device gets the console flat and in place: tipping a layer this
  // large in 3D on every scroll frame is one of the costlier effects here.
  const lite = useLite();
  const reduce = prefersReduced || lite;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 1", "start 0.3"] });
  const progress = useSpring(scrollYProgress, SPRING_SCROLL);
  const rotateX = useTransform(progress, [0, 1], [17, 0]);
  const scale = useTransform(progress, [0, 1], [0.9, 1]);
  const y = useTransform(progress, [0, 1], [72, 0]);
  const light = useTransform(progress, [0.2, 1], [0, 1]);
  return (
    <div ref={ref} className="relative mt-fib-34 lg:mt-fib-55" style={{ perspective: "1700px" }}>
      {/* No blur filter here: the gradient is already soft, and a filter this
          size was one of the things making the section heavy. */}
      <motion.div
        aria-hidden
        className="signal-glow pointer-events-none absolute -inset-x-[14%] -top-[30%] h-[95%]"
        style={reduce ? undefined : { opacity: light }}
      />
      {/* will-change keeps the console on its own GPU layer, so tipping and
          scaling it moves a texture instead of re-drawing all its text. */}
      <motion.div
        className="relative"
        style={
          reduce
            ? undefined
            : { rotateX, scale, y, transformOrigin: "50% 0%", willChange: "transform" }
        }
      >
        {children}
      </motion.div>
    </div>
  );
}

/** The heartbeat from the logo, as a separator between marquee items. */
function PulseGlyph() {
  return (
    <svg viewBox="0 0 64 28" aria-hidden="true" focusable="false" className="h-[0.42em] w-[0.96em] flex-none">
      <path
        d="M 2 14 H 20 l 5 -11 l 8 22 l 6 -16 l 4 9 l 4 -4 H 62"
        fill="none"
        stroke="var(--signal)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Kinetic type band: the five capabilities, set large and sliding along the
 * foot of the hero. Scrolling leans the band in the direction of travel.
 * The list is repeated (hidden from assistive tech) so the loop has no seam;
 * it pauses on hover, on keyboard focus and with the hero pause control, and
 * stands still under reduced motion.
 */
function Marquee({ items, paused }: { items: readonly string[]; paused: boolean }) {
  const prefersReduced = useReducedMotion();
  const lite = useLite();
  const reduce = prefersReduced || lite;
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const lean = useSpring(
    useTransform(velocity, [-2600, 0, 2600], [7, 0, -7], { clamp: true }),
    { stiffness: 220, damping: 44 },
  );
  const row = (copy: number) => (
    <ul key={copy} aria-hidden={copy > 0 || undefined} className="flex flex-none items-center">
      {items.map((item, i) => (
        <li key={item} className="flex flex-none items-center gap-[0.5em] pe-[0.5em]">
          <span className={`whitespace-nowrap ${i % 2 ? "text-outline" : "text-ink"}`}>{item}</span>
          <PulseGlyph />
        </li>
      ))}
    </ul>
  );
  return (
    <div dir="ltr" className={`marquee overflow-clip ${paused ? "is-paused" : ""}`}>
      <motion.div style={reduce ? undefined : { skewX: lean, willChange: "transform" }}>
        <div className="marquee-track t-marquee">{[0, 1, 2, 3].map(row)}</div>
      </motion.div>
    </div>
  );
}

/**
 * Lifts and fades the hero content as the page starts to scroll, so the
 * headline leaves before the next section slides over it.
 */
function HeroLift({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const height = useRef(900);
  useEffect(() => {
    const read = () => {
      height.current = window.innerHeight;
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (v) => -Math.min(v, height.current) * 0.24);
  const opacity = useTransform(scrollY, (v) => 1 - Math.min(1, v / (height.current * 0.6)));
  return (
    <motion.div
      className={className}
      // Own GPU layer: lifting and fading the headline then costs no repaint.
      style={reduce ? undefined : { y, opacity, willChange: "transform, opacity" }}
    >
      {children}
    </motion.div>
  );
}

const rise = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: IN_VIEW,
} as const;

/**
 * HERO: the brand film, full bleed. It is a dark stage in both themes, and
 * on tall-enough screens it stays put while the rest of the page slides up
 * over it like a sheet.
 *
 * It keeps its own pause and covered state on purpose. Both change while the
 * visitor scrolls, and held here they re-render the hero alone. Held in the
 * page they re-rendered every section below it, which stalled a weak phone
 * for a third of a second at the moment the sheet covered the film.
 */
function HomeHero() {
  const { t, isAr } = useLang();
  const [heroPaused, setHeroPaused] = useState(false);
  // Once the sheet has fully covered the hero nobody can see it, so its
  // headline rotation, type band and film all stop and it is not painted.
  const [heroCovered, setHeroCovered] = useState(false);
  const { scrollY: pageY } = useScroll();
  useMotionValueEvent(pageY, "change", (y) => {
    const next = y > window.innerHeight;
    setHeroCovered((prev) => (prev === next ? prev : next));
  });
  const heroIdle = heroPaused || heroCovered;

  return (
    <section
      className="dark relative z-0 h-[calc(100svh-2.75rem)] min-h-[40rem] overflow-clip bg-canvas text-ink [@media(min-height:680px)]:sticky [@media(min-height:680px)]:top-0"
      style={heroCovered ? { visibility: "hidden" } : undefined}
    >
      <HeroFilm isAr={isAr} paused={heroIdle} />
      <HeroLift className="shell relative z-10 flex h-full flex-col justify-center pb-fib-144 pt-fib-89 lg:pb-fib-144 lg:pt-fib-89">
        <div className="lg:max-w-[61.8%]">
          <HeroHeadline isAr={isAr} onUserPause={setHeroPaused} suspended={heroCovered} />
          <p className="settle-in t-lead mt-fib-21 max-w-[34rem]" style={{ "--i": 1 } as React.CSSProperties}>
            {t.home.heroSub}
          </p>
          <div
            className="settle-in mt-fib-34 flex flex-wrap items-center gap-fib-13"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            <MagneticButton to="/contact" testId="hero-cta-getstarted" ctaLocation="home_hero">
              {isAr ? "احصل على استشارة مجانية" : t.cta.getStarted}{" "}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </MagneticButton>
            <MagneticButton to="/services" variant="ghost" testId="hero-cta-services">
              {t.cta.learnMore}
            </MagneticButton>
          </div>
        </div>
      </HeroLift>
      <div
        className="settle-in absolute inset-x-0 bottom-7 z-10 lg:bottom-9"
        style={{ "--i": 4 } as React.CSSProperties}
      >
        <Marquee items={t.home.heroChips} paused={heroIdle} />
      </div>
    </section>
  );
}

export default function Home() {
  const { t, isAr } = useLang();

  const rail = useMemo<RailItem[]>(
    () =>
      isAr
        ? [
            { id: "demo", label: "عرض مباشر" },
            { id: "why", label: "لماذا Raanzlr" },
            { id: "services", label: "الخدمات" },
            { id: "faq", label: "الأسئلة الشائعة" },
            { id: "start", label: "تواصل معنا" },
          ]
        : [
            { id: "demo", label: "Live demo" },
            { id: "why", label: "Why Raanzlr" },
            { id: "services", label: "Services" },
            { id: "faq", label: "FAQ" },
            { id: "start", label: "Contact us" },
          ],
    [isAr],
  );

  const faqs = isAr
    ? [
        { q: "ما الخدمات التي تقدمها Raanzlr؟", a: "نطوّر حلولاً برمجية مخصصة تعتمد على الذكاء الاصطناعي، تشمل وكلاء الذكاء الاصطناعي، روبوتات المحادثة، أتمتة العمليات، تطوير تطبيقات الويب والجوال، ربط الأنظمة المختلفة، بالإضافة إلى بناء حلول ذكاء اصطناعي مخصصة تعتمد على بيانات شركتك وآليات عملها." },
        { q: "هل تدعم حلولكم اللغة العربية؟", a: "نعم، جميع حلولنا تدعم اللغة العربية بالكامل، بما في ذلك الكتابة من اليمين إلى اليسار، مع إمكانية تطوير حلول متعددة اللغات حسب احتياجات مشروعك." },
        { q: "كم يستغرق تنفيذ مشروع نموذجي؟", a: "يعتمد ذلك على نوع المشروع، لكن بصورة عامة: روبوتات المحادثة أو الأتمتة البسيطة من أسبوعين إلى أربعة أسابيع، منصات الويب المتوسطة من شهر إلى شهرين، تطبيقات الجوال أو حلول الذكاء الاصطناعي المتقدمة قد تحتاج إلى فترة أطول بحسب حجم المشروع والتكاملات المطلوبة." },
        { q: "هل تقدمون استشارة أولية مجانية؟", a: "نعم. نوفر جلسة تعريفية أولية لفهم احتياجاتك، مناقشة التحديات التي تواجهها، واقتراح أفضل نقطة للبدء دون أي التزام." },
        { q: "كيف يتم احتساب تكلفة المشروع؟", a: "نعتمد تسعيراً يناسب طبيعة كل مشروع. بعد فهم متطلباتك نقدم عرضاً واضحاً يشمل نطاق العمل، الجدول الزمني، والتكلفة، مع إمكانية التقسيط على مراحل، إضافة إلى خطط دعم وصيانة عند الحاجة." },
      ]
    : [
        { q: "What services does Raanzlr offer?", a: "We build AI agents & chatbots, workflow automation, web & mobile apps, systems integration, and custom AI solutions for businesses." },
        { q: "Do you fully support Arabic?", a: "Yes, we build every solution with full Arabic support and RTL layout from day one, not as an afterthought." },
        { q: "How long does a typical project take?", a: "Simple chatbot: 2-4 weeks. Website: 4-8 weeks. Custom AI solutions: 6-12 weeks. We provide detailed timelines at project start." },
        { q: "Do you offer a free consultation?", a: "Yes. We offer a free 30-45 minute discovery call to understand your needs and discuss possible solutions, with no commitment needed." },
        { q: "How do you price your projects?", a: "We price based on project scope, complexity, and timeline. After understanding your requirements you get a transparent quote covering scope, schedule, and cost, with milestone payments and optional support plans." },
      ];

  const arrowUp =
    "h-4 w-4 text-signal-text transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

  return (
    <div data-testid="home-page" className="relative isolate bg-canvas text-ink">
      <SEO pageKey="home" path="/" />
      <SignalRail items={rail} label={isAr ? "أقسام الصفحة" : "Page sections"} />

      <HomeHero />

      {/* Everything after the hero rides on one sheet that slides over it. */}
      <div className="relative z-10 rounded-t-4xl border-t border-rule bg-paper">
        {/* The living backdrop: pinned to the screen for as long as the sheet
            is on it, while every section scrolls over the top. Two soft pools
            of light drift behind a field of slow signal lines. */}
        <div
          aria-hidden
          className="pointer-events-none sticky top-0 z-0 -mb-[100svh] h-[100svh] overflow-clip rounded-t-4xl"
        >
          <span className="backdrop-glow -top-[24%] end-[-16%]" />
          <span className="backdrop-glow is-violet -bottom-[28%] start-[-16%]" />
          <SignalBackdrop className="absolute inset-0" />
        </div>

        {/* LIVE DEMO — the proof, in place of a description. */}
        <section
          id="demo"
          className="relative scroll-mt-fib-89 pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]"
        >
          <div className="shell">
            <div className="max-w-[55rem]">
              <Words
                as="h2"
                className="t-section"
                text={
                  isAr
                    ? "بدل أن نصف ما يفعله وكلاؤنا، إليك واحداً وهو يعمل."
                    : "Instead of describing what our agents do, here is one working."
                }
              />
              <motion.p
                className="t-lead mt-fib-21 max-w-[34rem]"
                {...rise}
                transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.2 }}
              >
                {isAr
                  ? "اختر سيناريو وتابع المحادثة وسجل التنفيذ جنباً إلى جنب."
                  : "Pick a scenario and watch the conversation and the execution trace side by side."}
              </motion.p>
            </div>
            <ConsoleDock>
              <AgentConsole />
            </ConsoleDock>
          </div>
        </section>

        {/* WHY — four reasons scrolling past one pinned stage. */}
        <WhyPinned
          title={t.home.whyTitle}
          sub={t.home.whySub}
          features={t.home.features}
          isAr={isAr}
        />

        {/* SERVICES — a pinned gallery that travels sideways as you scroll. */}
        <ServicesGallery />

        {/* Answer-first block for AEO: a real heading and a standalone answer
            paragraph in the server-rendered DOM, nothing behind interaction. */}
        <section id="answer" className="section-pad relative scroll-mt-fib-89">
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            <Words
              as="h2"
              className="t-section lg:col-span-8"
              text={
                isAr
                  ? "ما الفرق بين أتمتة الذكاء الاصطناعي والبرمجيات المخصصة؟"
                  : "What is the difference between AI automation and custom software?"
              }
            />
            <div className="mt-fib-34 lg:col-span-8 lg:col-start-6 lg:mt-fib-55">
              <ScrubText
                className="t-statement"
                text={
                  isAr
                    ? "البرمجيات المخصصة تطبيق يُبنى وفق عملية الشركة نفسها (بوابة أو لوحة بيانات أو أداة داخلية) حيث يكون المنطق محدداً ومتوقعاً. أتمتة الذكاء الاصطناعي تضيف نماذج ذكاء اصطناعي لمعالجة الخطوات غير المتوقعة تماماً: فهم رسالة، أو تصنيف طلب، أو استخراج بيانات من مستند. ومعظم المشاريع الفعلية تستخدم الاثنين: البرمجيات المخصصة للبنية، والذكاء الاصطناعي للتقدير."
                    : "Custom software is an application built to a business's own process (a portal, dashboard, or internal tool) where the logic is defined and predictable. AI automation adds AI models to handle steps that are not fully predictable: understanding a message, classifying a request, extracting data from a document. Most real projects use both: custom software for structure, AI for judgement."
                }
              />
              <motion.p className="t-lead mt-fib-34 max-w-[43.2rem]" {...rise} transition={{ duration: 0.7, ease: EASE_OUT }}>
                {isAr ? "تقدّم راانزلر الاثنين كخدمة عن بُعد. " : "Raanzlr offers both as a remote service. "}
                <Link to="/services" className="link-draw font-semibold text-signal-text">
                  {isAr ? "استعرض الخدمات" : "Explore services"}
                </Link>
                {isAr ? "، أو اطّلع على الخدمات المتاحة لـ" : ", or see what's available for "}
                <Link to="/markets/united-states" className="link-draw font-semibold text-signal-text">
                  {isAr ? "الشركات الأمريكية" : "US"}
                </Link>
                {isAr ? " و" : " and "}
                <Link to="/markets/canada" className="link-draw font-semibold text-signal-text">
                  {isAr ? "الشركات الكندية" : "Canadian businesses"}
                </Link>
                .
              </motion.p>
            </div>
          </div>
        </section>

        {/* FAQ PREVIEW — the heading holds while the questions scroll. */}
        <section id="faq" className="section-pad relative scroll-mt-fib-89 border-t border-rule">
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <Words
                  as="h2"
                  className="t-section"
                  text={isAr ? "الأسئلة الأكثر شيوعاً" : "Questions people always ask"}
                />
                <motion.div className="mt-fib-34" {...rise} transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.2 }}>
                  <Link
                    to={isAr ? "/ar/faq" : "/faq"}
                    className="focus-ring group inline-flex min-h-11 items-center gap-fib-8 text-base font-semibold text-ink"
                  >
                    <span className="link-draw">{isAr ? "عرض جميع الأسئلة" : "View all questions"}</span>
                    <ArrowUpRight className={arrowUp} aria-hidden />
                  </Link>
                </motion.div>
              </div>
            </div>
            <motion.div
              className="mt-fib-34 border-t border-rule lg:col-span-8 lg:col-start-6 lg:mt-0"
              {...rise}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}
            >
              {faqs.map((item, i) => (
                <HomeFAQItem key={i} q={item.q} a={item.a} />
              ))}
            </motion.div>
          </div>
        </section>

        {/* CLOSE — the live signal field: lines converge on the node, one
            clean pulse leaves it, and the next step sits beside it. A dark
            stage in both themes, like the hero. */}
        <section
          id="start"
          className="dark relative scroll-mt-fib-89 overflow-clip text-ink"
          style={{ backgroundColor: "var(--logo-ground)" }}
        >
          <div className="shell relative z-10 pt-[var(--section-gap)]">
            <div className="lg:grid lg:grid-cols-13 lg:items-end lg:gap-x-fib-34">
              <div className="lg:col-span-8">
                <Words as="h2" className="t-display" text={t.services.customEngagementTitle} />
                <motion.p
                  className="t-lead mt-fib-21 max-w-[34rem]"
                  {...rise}
                  transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.2 }}
                >
                  {t.services.customEngagementDesc}
                </motion.p>
              </div>
              <motion.div
                className="mt-fib-34 flex flex-wrap gap-fib-13 lg:col-span-5 lg:mt-0 lg:justify-end"
                {...rise}
                transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.3 }}
              >
                <MagneticButton to="/contact" ctaLocation="home_footer_cta">
                  {t.cta.getStarted}
                </MagneticButton>
                <MagneticButton to="/contact" variant="ghost" ctaLocation="home_footer_cta">
                  {t.cta.contactUs}
                </MagneticButton>
              </motion.div>
            </div>
          </div>
          {/* The picture gets the full width under the words, so the lines
              have room to come together before they reach the logo. */}
          <SignalField
            className="relative mt-fib-21 h-[15rem] w-full sm:h-[19rem] lg:mt-fib-8 lg:h-[24rem]"
            nodeClassName="left-[40%] top-1/2 w-[52%] -translate-y-1/2 sm:left-[46%] sm:w-[44%] lg:left-[52%] lg:w-[clamp(20rem,33vw,30rem)]"
          />
        </section>
      </div>
    </div>
  );
}
