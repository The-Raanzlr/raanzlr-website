import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useLang } from "../contexts/LanguageContext";

/**
 * Hero agent console — a scripted demonstration of the deployment pattern we
 * actually ship: a conversation on one side, the execution trace on the other.
 *
 * Honesty rules this component must keep:
 *
 * - Nothing here talks to a model. Every transcript is hand-written and the
 *   footer says so in both locales, in the same visual weight as the rest of
 *   the console. Do not remove that line, and do not soften it.
 * - The latencies and tool names describe the shape of a real run, not a
 *   measured client result. They are labelled `demo` in the status bar.
 * - Typing into the input never fabricates an answer: it replies that the
 *   transcript is scripted and points at a real email address.
 *
 * Rendering: the first frame is fully present in the prerendered HTML (the
 * opening trace row and message of the first scenario), so a crawler with no
 * JavaScript still sees what the console is. Playback starts only when the
 * console scrolls into view, and `prefers-reduced-motion` collapses every
 * delay to zero rather than removing the content.
 */

type Locale = "en" | "ar";
type StepKind = "user" | "agent" | "trace";

interface Step {
  kind: StepKind;
  /** trace label, e.g. "tool" */
  label?: string;
  /** trace value, e.g. "calendar.slots(range=7d)" */
  value?: string;
  ms?: number;
  warn?: boolean;
  done?: boolean;
  en?: string;
  ar?: string;
}

interface Scenario {
  id: string;
  label: Record<Locale, string>;
  sub: Record<Locale, string>;
  /** BCP-47 tag shown in the console status bar. */
  tag: string;
  steps: Step[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "lead",
    label: { en: "WhatsApp lead", ar: "عميل عبر واتساب" },
    sub: { en: "qualify + book", ar: "تأهيل وحجز" },
    tag: "en-US",
    steps: [
      { kind: "trace", label: "intake", value: "channel=whatsapp  msg_id=a41f" },
      {
        kind: "user",
        en: "Hi, do you build WhatsApp bots? What does it cost?",
        ar: "Hi, do you build WhatsApp bots? What does it cost?",
      },
      { kind: "trace", label: "detect_language", value: "en-US  conf=0.99" },
      { kind: "trace", label: "route", value: "sales.qualify" },
      { kind: "trace", label: "tool", value: "pricing.lookup(service=ai_agent)", ms: 41 },
      {
        kind: "agent",
        en: "Yes, WhatsApp agents are one of our core builds. A basic AI agent runs $5,000 to $15,000. With CRM integration and custom training it's $15,000 to $50,000+. What should it handle for you?",
        ar: "Yes, WhatsApp agents are one of our core builds. A basic AI agent runs $5,000 to $15,000. With CRM integration and custom training it's $15,000 to $50,000+. What should it handle for you?",
      },
      {
        kind: "user",
        en: "Answer product questions and book demos.",
        ar: "Answer product questions and book demos.",
      },
      { kind: "trace", label: "tool", value: "calendar.slots(range=7d)", ms: 88 },
      {
        kind: "agent",
        en: "That sits inside the basic range. I can hold 30 minutes with an engineer. Tuesday 14:00 or Wednesday 11:00 GST?",
        ar: "That sits inside the basic range. I can hold 30 minutes with an engineer. Tuesday 14:00 or Wednesday 11:00 GST?",
      },
      { kind: "trace", label: "outcome", value: "lead_qualified  handoff=scheduled", done: true },
    ],
  },
  {
    id: "booking",
    label: { en: "Arabic booking", ar: "حجز موعد بالعربية" },
    sub: { en: "gulf dialect", ar: "لهجة خليجية" },
    tag: "ar-SA",
    steps: [
      { kind: "trace", label: "intake", value: "channel=whatsapp  msg_id=b90c" },
      {
        kind: "user",
        en: "السلام عليكم، أبغى أحجز موعد استشارة",
        ar: "السلام عليكم، أبغى أحجز موعد استشارة",
      },
      { kind: "trace", label: "detect_language", value: "ar-SA  dialect=gulf  conf=0.97" },
      { kind: "trace", label: "route", value: "booking.create" },
      { kind: "trace", label: "tool", value: "calendar.slots(range=7d)", ms: 76 },
      {
        kind: "agent",
        en: "وعليكم السلام. أقدر أحجز لك جلسة تعريفية مدتها ٣٠ دقيقة. متاح الثلاثاء ٢:٠٠م أو الأربعاء ١١:٠٠ص بتوقيت الخليج، أيهما يناسبك؟",
        ar: "وعليكم السلام. أقدر أحجز لك جلسة تعريفية مدتها ٣٠ دقيقة. متاح الثلاثاء ٢:٠٠م أو الأربعاء ١١:٠٠ص بتوقيت الخليج، أيهما يناسبك؟",
      },
      { kind: "user", en: "الثلاثاء يناسبني", ar: "الثلاثاء يناسبني" },
      { kind: "trace", label: "tool", value: "calendar.book(slot=tue_1400)", ms: 143 },
      {
        kind: "agent",
        en: "تم الحجز يوم الثلاثاء ٢:٠٠م. وصلك تأكيد على واتساب مع رابط الاجتماع، وتقدر تعدّل الموعد من نفس الرابط.",
        ar: "تم الحجز يوم الثلاثاء ٢:٠٠م. وصلك تأكيد على واتساب مع رابط الاجتماع، وتقدر تعدّل الموعد من نفس الرابط.",
      },
      { kind: "trace", label: "outcome", value: "booking_confirmed  rtl_render=ok", done: true },
    ],
  },
  {
    id: "order",
    label: { en: "Order status", ar: "حالة الطلب" },
    sub: { en: "ERP lookup", ar: "استعلام من النظام" },
    tag: "en-US",
    steps: [
      { kind: "trace", label: "intake", value: "channel=web  session=7d21" },
      { kind: "user", en: "Where is order 48291?", ar: "وين وصل الطلب رقم ٤٨٢٩١؟" },
      { kind: "trace", label: "route", value: "support.order_status" },
      { kind: "trace", label: "tool", value: "erp.orders.get(id=48291)", ms: 132 },
      {
        kind: "agent",
        en: "Order 48291 shipped on 21 August and is out for delivery today. Tracking number is SA-9930-4471. Want me to send the tracking link here?",
        ar: "الطلب ٤٨٢٩١ شُحن بتاريخ ٢١ أغسطس وهو الآن خارج للتوصيل اليوم. رقم التتبع SA-9930-4471. تحب أرسل لك رابط التتبع هنا؟",
      },
      { kind: "trace", label: "outcome", value: "resolved  human_required=false", done: true },
    ],
  },
  {
    id: "escalate",
    label: { en: "Escalation", ar: "تحويل لموظف" },
    sub: { en: "hands off", ar: "تسليم للفريق" },
    tag: "en-US",
    steps: [
      { kind: "trace", label: "intake", value: "channel=whatsapp  msg_id=f102" },
      {
        kind: "user",
        en: "I was charged twice and nobody has replied. This is unacceptable.",
        ar: "انخصم مني المبلغ مرتين ومحد رد علي. هذا غير مقبول.",
      },
      { kind: "trace", label: "sentiment", value: "negative  score=0.91", warn: true },
      { kind: "trace", label: "policy", value: "billing_dispute → human_required", warn: true },
      {
        kind: "agent",
        en: "I'm getting a person on this now. Billing disputes always go to a human. I've flagged your last two charges, and a support engineer will reply in this thread within the hour.",
        ar: "أحوّلك لموظف الآن. نزاعات الفوترة تُحوَّل دائماً إلى شخص حقيقي. سجّلت آخر عمليتي خصم، وسيرد عليك أحد مهندسي الدعم في نفس المحادثة خلال ساعة.",
      },
      { kind: "trace", label: "handoff", value: "agent→human  queue=billing  sla=60m" },
      { kind: "trace", label: "outcome", value: "escalated  transcript_attached", done: true },
    ],
  },
];

/** Reply to anything typed into the demo input. Never invents an answer. */
const SCRIPTED_REPLY: Record<Locale, string> = {
  en: "This transcript is scripted, so I can't answer that one live. Pick a scenario to watch a full run, or email info@raanzlr.com and a real engineer replies within 24 business hours.",
  ar: "هذه المحادثة معدّة مسبقاً، فلا أستطيع الرد على هذا مباشرة. اختر سيناريو لمشاهدة تشغيل كامل، أو راسلنا على info@raanzlr.com ويرد عليك مهندس حقيقي خلال ٢٤ ساعة عمل.",
};

const ARABIC = /[؀-ۿ]/;

/** Fixed clock for trace rows, so a run reads like a log rather than "now". */
function stampAt(index: number): string {
  const seconds = index * 2 + (index % 3);
  const mm = 41 + Math.floor(seconds / 60);
  const ss = seconds % 60;
  return `08:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

interface Rendered {
  step: Step;
  key: string;
  traceIndex: number;
}

export default function AgentConsole() {
  const { isAr, lang } = useLang();
  const locale: Locale = isAr ? "ar" : "en";
  const reduce = useReducedMotion();

  const [active, setActive] = useState(0);
  // Starts at 1 so the prerendered HTML already carries the opening trace row —
  // a crawler with no JavaScript still sees what the console is.
  const [shown, setShown] = useState(1);
  const [typing, setTyping] = useState(false);
  const [extra, setExtra] = useState<Step[]>([]);
  const [draft, setDraft] = useState("");
  const [started, setStarted] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const traceRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const scenario = SCENARIOS[active];

  const clearTimers = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  /** Run a scenario from the top. */
  const play = useCallback(
    (index: number) => {
      clearTimers();
      setActive(index);
      setExtra([]);
      setTyping(false);
      setShown(reduce ? SCENARIOS[index].steps.length : 1);
      if (reduce) return;

      let delay = 0;
      SCENARIOS[index].steps.forEach((step, i) => {
        if (i === 0) return; // the first row is the server-rendered frame
        delay += step.kind === "trace" ? 320 : step.kind === "user" ? 520 : 260;
        if (step.kind === "agent") {
          timers.current.push(window.setTimeout(() => setTyping(true), delay));
          delay += 900;
          timers.current.push(
            window.setTimeout(() => {
              setTyping(false);
              setShown(i + 1);
            }, delay),
          );
        } else {
          timers.current.push(window.setTimeout(() => setShown(i + 1), delay));
        }
      });
    },
    [clearTimers, reduce],
  );

  // Start on first scroll into view, not on mount — the run is the point, and
  // it should not have finished before the visitor arrives.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || started) return;
    if (typeof IntersectionObserver === "undefined") {
      setStarted(true);
      play(0);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          play(0);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [play, started]);

  // Replay when the language flips, so the transcript matches the page.
  useEffect(() => {
    if (started) play(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => clearTimers, [clearTimers]);

  const visible = scenario.steps.slice(0, shown);
  const messages: Rendered[] = [];
  const traces: Rendered[] = [];
  visible.forEach((step, i) => {
    const item = { step, key: `${scenario.id}-${i}`, traceIndex: i };
    if (step.kind === "trace") traces.push(item);
    else messages.push(item);
  });
  extra.forEach((step, i) => messages.push({ step, key: `extra-${i}`, traceIndex: 0 }));

  // Keep both panes pinned to the newest row.
  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
    if (traceRef.current) traceRef.current.scrollTop = traceRef.current.scrollHeight;
  }, [shown, typing, extra.length]);

  const toolMs = useMemo(
    () => scenario.steps.reduce((total, s) => total + (s.ms ?? 0), 0),
    [scenario],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setExtra((prev) => [...prev, { kind: "user", en: text, ar: text }]);
    setTyping(true);
    timers.current.push(
      window.setTimeout(
        () => {
          setTyping(false);
          setExtra((prev) => [
            ...prev,
            { kind: "agent", en: SCRIPTED_REPLY.en, ar: SCRIPTED_REPLY.ar },
          ]);
        },
        reduce ? 0 : 800,
      ),
    );
  };

  // Running total of tool latency for the rows shown so far: it climbs as
  // each tool call lands and ends on the scenario's total.
  const elapsedMs = visible.reduce((total, s) => total + (s.ms ?? 0), 0);
  const finished = shown >= scenario.steps.length && !typing;
  const running = started && !finished;

  const paneLabel = "t-label mb-fib-13 block";
  const chip = "t-data rounded-md border border-rule-strong px-fib-8 py-fib-2 text-ink-2";

  return (
    <div
      ref={rootRef}
      className={`console-shell relative rounded-2xl border border-rule-strong bg-paper-2 ${
        running ? "is-running" : ""
      }`}
    >
      {/* A light travels the frame while a run is in progress and stops when
          it completes: the motion is the console's "working" state. */}
      <span aria-hidden className="console-beam" />

      <div className="relative overflow-clip rounded-[inherit]">
        {/* status bar */}
        <div className="flex flex-wrap items-center gap-x-fib-13 gap-y-fib-8 border-b border-rule px-fib-13 py-fib-13 sm:px-fib-21">
          <span
            aria-hidden
            className={`h-2 w-2 flex-none rounded-full transition-colors duration-300 ${
              finished ? "bg-ok" : "bg-signal"
            }`}
          />
          <span dir="ltr" className="t-data text-ink">
            agent://raanzlr/demo
          </span>
          <span dir="ltr" className={chip}>
            {scenario.tag}
          </span>
          <span dir="ltr" className={chip}>
            tools {elapsedMs}ms
          </span>
          <span className="flex-1" />
          <button
            type="button"
            onClick={() => play(active)}
            className="focus-ring inline-flex min-h-9 items-center gap-fib-8 rounded-lg border border-rule-strong px-fib-13 text-xs font-semibold text-ink-2 transition-colors duration-200 hover:border-ink-3 hover:text-ink"
          >
            <RotateCcw aria-hidden className="h-3.5 w-3.5" />
            {isAr ? "إعادة" : "Replay"}
          </button>
        </div>

        <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] lg:grid-cols-[232px_minmax(0,1fr)_minmax(0,348px)]">
          {/* scenarios */}
          <div className="border-b border-rule p-fib-13 lg:border-b-0 lg:border-e lg:p-fib-13">
            <span className={`${paneLabel} hidden lg:block`}>{isAr ? "السيناريوهات" : "Scenarios"}</span>
            <div
              role="tablist"
              aria-label={isAr ? "السيناريوهات" : "Scenarios"}
              className="flex gap-fib-8 overflow-x-auto lg:flex-col lg:overflow-visible"
            >
              {SCENARIOS.map((s, i) => {
                const selected = i === active;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => play(i)}
                    className={`focus-ring relative grid min-h-[3.25rem] flex-none gap-fib-2 rounded-md px-fib-13 py-fib-8 text-start transition-colors duration-200 ${
                      selected ? "text-ink" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {/* A plain colour transition. A shared-layout animation here made
                        framer-motion re-measure the console on every transcript
                        step, which is part of what made this section feel heavy. */}
                    <span
                      aria-hidden
                      className={`absolute inset-0 rounded-md border transition-colors duration-300 ${
                        selected ? "border-signal bg-signal-soft" : "border-rule bg-transparent"
                      }`}
                    />
                    <span className="relative whitespace-nowrap text-base font-semibold leading-tight">
                      {s.label[locale]}
                    </span>
                    <span
                      className={`relative whitespace-nowrap text-xs leading-tight ${
                        selected ? "text-signal-text" : "text-ink-3"
                      }`}
                    >
                      {s.sub[locale]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* transcript */}
          <div className="flex min-w-0 flex-col">
            <div
              ref={chatRef}
              aria-live="polite"
              data-lenis-prevent
              className="flex h-[340px] flex-col gap-fib-13 overflow-y-auto p-fib-13 sm:p-fib-21 lg:h-[452px]"
            >
              {messages.map(({ step, key }) => {
                const body = step[locale] ?? step.en ?? "";
                const rtl = ARABIC.test(body);
                const isUser = step.kind === "user";
                return (
                  <div
                    key={key}
                    dir={rtl ? "rtl" : "ltr"}
                    className={`max-w-[85.4%] rounded-xl px-fib-13 py-fib-13 text-base leading-relaxed text-ink motion-safe:animate-[row-in_0.42s_cubic-bezier(0.16,1,0.3,1)_both] ${
                      isUser ? "self-end bg-paper-3" : "self-start border border-rule-strong bg-paper"
                    }`}
                  >
                    <span
                      className={`mb-fib-5 block text-xs font-semibold capitalize ${
                        isUser ? "text-ink-3" : "text-signal-text"
                      }`}
                    >
                      {isUser ? (isAr ? "العميل" : "customer") : isAr ? "الوكيل" : "agent"}
                    </span>
                    {body}
                  </div>
                );
              })}

              {typing && (
                <div
                  aria-hidden
                  className="inline-flex gap-fib-5 self-start rounded-xl border border-rule-strong bg-paper px-fib-13 py-fib-13"
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="block h-1.5 w-1.5 rounded-full bg-signal motion-safe:animate-[dot-wave_1s_ease-in-out_infinite]"
                      style={{ animationDelay: `${i * 0.14}s` }}
                    />
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-fib-8 border-t border-rule p-fib-13 sm:px-fib-21">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                autoComplete="off"
                name="demo-message"
                aria-label={isAr ? "راسل الوكيل التجريبي" : "Message the demo agent"}
                placeholder={isAr ? "اكتب رسالة…" : "Type a message…"}
                className="h-[2.875rem] min-w-0 flex-1 rounded-md border border-field-edge bg-paper px-fib-13 text-base text-ink outline-none placeholder:text-ink-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal"
              />
              <button type="submit" className="btn btn-signal">
                {isAr ? "إرسال" : "Send"}
              </button>
            </form>
          </div>

          {/* execution trace: each step is a node on one line */}
          <div
            ref={traceRef}
            data-lenis-prevent
            className="max-h-[280px] overflow-y-auto border-t border-rule p-fib-13 lg:max-h-[521px] lg:border-s lg:border-t-0"
          >
            <span className={paneLabel}>{isAr ? "سجل التنفيذ" : "Execution trace"}</span>
            <ol dir="ltr" className="ms-fib-5 border-s border-rule-strong text-left">
              {traces.map(({ step, key, traceIndex }) => {
                const tone = step.done ? "ok" : step.warn ? "warn" : "signal";
                return (
                  <li
                    key={key}
                    className="relative pb-fib-13 ps-fib-21 motion-safe:animate-[row-in_0.36s_cubic-bezier(0.16,1,0.3,1)_both]"
                  >
                    <span
                      aria-hidden
                      className={`absolute -start-[4.5px] top-[5px] h-2 w-2 rounded-full ${
                        tone === "ok" ? "bg-ok" : tone === "warn" ? "bg-warn" : "bg-signal"
                      }`}
                    />
                    <div className="t-data flex items-baseline gap-fib-8">
                      <span
                        className={`font-medium ${
                          tone === "ok" ? "text-ok" : tone === "warn" ? "text-warn" : "text-signal-text"
                        }`}
                      >
                        {step.label}
                      </span>
                      <span className="text-ink-3">{stampAt(traceIndex)}</span>
                      {step.ms ? <span className="ms-auto text-ink-2">{step.ms}ms</span> : null}
                    </div>
                    <div className="t-data mt-fib-2 break-words text-ink-2">{step.value}</div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* the disclaimer is part of the component, not decoration — see the file header */}
        <div className="border-t border-rule px-fib-13 py-fib-13 text-xs leading-relaxed text-ink-3 sm:px-fib-21">
          {isAr
            ? "عرض مُعدّ مسبقاً لنمط تشغيل حقيقي، وليس نموذجاً مباشراً. الوكلاء في الإنتاج يعملون على أنظمتك أنت."
            : "Scripted demo of a real deployment pattern, not a live model. Production agents run against your own systems."}
        </div>
      </div>
    </div>
  );
}
