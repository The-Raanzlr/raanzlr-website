import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  CodeXml,
  Database,
  FileText,
  MessageCircle,
  ScanSearch,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { Link } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
import type { Translations } from "../lib/translations";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import Words from "../components/motion/Words";
import ScrubText from "../components/home/ScrubText";
import Schematic, { type SchematicSpec } from "../components/home/Schematic";
import SignalRail, { type RailItem } from "../components/home/SignalRail";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SectionHead from "../components/site/SectionHead";
import RevealImage from "../components/site/RevealImage";
import SchematicPicture from "../components/site/SchematicPicture";
import PinnedSequence from "../components/site/PinnedSequence";
import PictureStage from "../components/site/PictureStage";
import ServiceCard from "../components/site/ServiceCard";
import ClosingBand from "../components/site/ClosingBand";
import DrawRule from "../components/site/DrawRule";
import Drift from "../components/site/Drift";
import Flag from "../components/site/Flag";
import Rise from "../components/site/Rise";
import { SERVICE_SCHEMATICS } from "../components/site/serviceSchematics";
import { SERVICE_PICTURES, SERVICES_HUB_PICTURES } from "../components/site/serviceImages";
import { itemListSchema } from "../lib/pageSchema";

/**
 * Services hub.
 *
 * The ten services are grouped by the kind of problem they solve, and each
 * group is staged differently so the page never becomes a wall of identical
 * cards:
 *
 *   agents    a pinned stage: the picture and the schematic change as each
 *             service scrolls past the centre of the screen
 *   software  a staggered mosaic of picture cards that drift at different
 *             speeds; hovering one draws how the service works
 *   connect   a stack: each card pins under the header and the next one
 *             slides up over it
 *
 * Before the groups come the two answer-first blocks (a real heading and a
 * plain paragraph each, nothing behind interaction), each beside a picture
 * that a schematic draws itself over.
 */

type ServiceItem = Translations["services"]["items"][number];

const SERVICE_GROUPS = ["agents", "software", "connect"] as const;
type GroupKey = (typeof SERVICE_GROUPS)[number];

const GROUP_OF: Record<string, GroupKey> = {
  "ai-chatbots": "agents",
  "workflow-automation": "agents",
  "custom-ai": "agents",
  "web-development": "software",
  "mobile-apps": "software",
  "ui-ux": "software",
  dashboards: "software",
  "crm-integration": "connect",
  "ai-video-dubbing": "connect",
  consulting: "connect",
};

/** What AI automation is: messages and documents in, a judgement step, systems updated. */
const AUTOMATION_SPEC: SchematicSpec = {
  width: 320,
  height: 200,
  nodes: [
    { id: "msg", x: 44, y: 52, icon: MessageCircle },
    { id: "doc", x: 44, y: 148, icon: FileText },
    { id: "core", x: 160, y: 100, kind: "emblem" },
    { id: "crm", x: 274, y: 52, text: "CRM", w: 60, kind: "signal" },
    { id: "db", x: 274, y: 148, icon: Database },
  ],
  wires: [
    { from: "msg", to: "core" },
    { from: "doc", to: "core" },
    { from: "core", to: "crm" },
    { from: "core", to: "db" },
  ],
};

/** What the company does: scope, build, connect, support. */
const COMPANY_SPEC: SchematicSpec = {
  width: 320,
  height: 200,
  nodes: [
    { id: "scope", x: 40, y: 100, icon: ScanSearch },
    { id: "build", x: 120, y: 100, icon: CodeXml, kind: "signal" },
    { id: "connect", x: 200, y: 100, icon: Workflow },
    { id: "support", x: 280, y: 100, icon: ShieldCheck },
  ],
  wires: [
    { from: "scope", to: "build" },
    { from: "build", to: "connect" },
    { from: "connect", to: "support" },
  ],
};

/** The picture on the hub's hero. It is also the main picture of one of the
    services listed below, so that service shows another of its pictures on
    this page and no picture appears twice. */
const HERO_PICTURE = "/services/workflow-automation.webp";

/** The picture a service shows in its group on this page; never the hero's. */
const groupPicture = (s: ServiceItem) =>
  s.image === HERO_PICTURE ? (SERVICE_PICTURES[s.key]?.helps ?? s.image) : s.image;

const arrowUp =
  "ease-move h-4 w-4 text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

const inlineLink = "link-draw font-semibold text-signal-text";

/**
 * Answer-first block for AEO: a real <h2> and a standalone answer paragraph
 * in the prerendered DOM (ScrubText writes an ordinary paragraph and only
 * starts filling it word by word after mount), with the picture beside it.
 */
function AnswerRow({
  question,
  answer,
  picture,
  spec,
  flip,
  mirrored = false,
  children,
}: {
  question: string;
  answer: string;
  picture: string;
  spec: SchematicSpec;
  flip: boolean;
  mirrored?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34">
      <div className={`lg:col-span-8 lg:row-start-1 ${mirrored ? "lg:col-start-6" : "lg:col-start-1"}`}>
        <Words as="h2" className="t-section" text={question} />
        <ScrubText className="t-lead mt-fib-21 max-w-[34rem] text-ink" text={answer} />
        {children ? (
          <Rise as="p" className="t-body mt-fib-21 max-w-[34rem]">
            {children}
          </Rise>
        ) : null}
      </div>
      <SchematicPicture
        src={picture}
        spec={spec}
        flip={flip}
        from={mirrored ? "start" : "end"}
        className={`mt-fib-34 aspect-[1.272/1] w-full lg:col-span-5 lg:row-start-1 lg:mt-0 ${
          mirrored ? "lg:col-start-1" : "lg:col-start-9"
        }`}
      />
    </div>
  );
}

/** One card of the stack: it pins under the header and settles back a little
    as the cards after it slide up over it. */
function StackedCard({
  index,
  total,
  progress,
  children,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  // The stack only exists where the cards pin (wide and tall enough screens).
  const [stacked, setStacked] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 700px)");
    const update = () => setStacked(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const behind = total - 1 - index;
  const scale = useTransform(progress, [index / total, 1], [1, 1 - behind * 0.04]);

  return (
    <li
      className="lg:[@media(min-height:700px)]:sticky"
      style={{ top: `calc(5.5rem + ${index * 1.25}rem)` }}
    >
      <motion.div className="origin-top" style={stacked && !reduce ? { scale } : undefined}>
        {children}
      </motion.div>
    </li>
  );
}

function CardStack({
  items,
  render,
}: {
  items: readonly ServiceItem[];
  render: (item: ServiceItem, index: number) => React.ReactNode;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <ul ref={ref} className="relative mt-fib-55 space-y-fib-34 lg:mt-fib-55">
      {items.map((item, i) => (
        <StackedCard key={item.key} index={i} total={items.length} progress={scrollYProgress}>
          {render(item, i)}
        </StackedCard>
      ))}
      {/* Room under the last card, so it can pin too and the finished stack
          holds for a moment before the section moves on. */}
      <li aria-hidden className="hidden h-[14.6svh] lg:[@media(min-height:700px)]:block" />
    </ul>
  );
}

export default function Services() {
  const { t, isAr } = useLang();

  const groups = useMemo(
    () =>
      SERVICE_GROUPS.map((key) => ({
        key,
        meta: t.services.groups[key],
        items: t.services.items.filter((s) => GROUP_OF[s.key] === key),
      })).filter((g) => g.items.length > 0),
    [t],
  );
  const byKey = (key: GroupKey) => groups.find((g) => g.key === key);
  const agents = byKey("agents");
  const software = byKey("software");
  const connect = byKey("connect");

  const rail = useMemo<RailItem[]>(
    () => [
      ...groups.map((g) => ({ id: g.key as string, label: g.meta.title })),
      { id: "start", label: t.cta.requestAService },
    ],
    [groups, t],
  );

  const flagFor = (s: ServiceItem) => (
    <Flag tone={s.tier === "high" ? "signal" : "quiet"}>
      {s.tier === "high" ? t.services.highDemand : t.services.standard}
    </Flag>
  );

  return (
    <div data-testid="services-page" className="relative isolate bg-canvas text-ink">
      <SEO
        pageKey="services"
        path="/services"
        pageType="CollectionPage"
        schema={itemListSchema(
          isAr ? "ar" : "en",
          "/services",
          t.services.items.map((s: { key: string; title: string }) => ({
            name: s.title,
            path: `/services/${s.key}`,
          })),
          isAr ? "خدمات Raanzlr" : "Raanzlr services",
        )}
      />
      <SignalRail items={rail} label={isAr ? "أقسام الصفحة" : "Page sections"} />

      <PageHero
        title={t.services.title}
        lead={t.services.sub}
        image={HERO_PICTURE}
        imagePosition="50% 46%"
        foot={
          <nav aria-label={isAr ? "مجموعات الخدمات" : "Service groups"} className="border-t border-rule pt-fib-13">
            <ul className="flex flex-wrap gap-x-fib-34">
              {groups.map((g) => (
                <li key={g.key}>
                  <a
                    href={`#${g.key}`}
                    className="focus-ring group inline-flex min-h-11 items-center gap-fib-8 text-base font-semibold text-ink-2 hover:text-ink"
                  >
                    <span className="link-draw">{g.meta.title}</span>
                    <ArrowDown
                      aria-hidden
                      className="ease-move h-4 w-4 text-signal-text [--ease-ms:300ms] group-hover:translate-y-0.5"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        }
      />

      <PageSheet>
        {/* ANSWERS: two answer-first blocks, each beside its drawing. */}
        <section
          id="answers"
          className="scroll-mt-fib-89 pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]"
        >
          <div className="shell space-y-[calc(var(--section-gap)*0.786)]">
            <AnswerRow
              question={isAr ? "ما هي أتمتة الذكاء الاصطناعي؟" : "What is AI automation?"}
              answer={
                isAr
                  ? "أتمتة الذكاء الاصطناعي هي استخدام نماذج الذكاء الاصطناعي (نماذج اللغة والتصنيف والاستخراج) لتنفيذ مهام كانت تتطلب شخصاً، مثل الإجابة عن أسئلة العملاء وقراءة المستندات وتوجيه الطلبات وإعداد التقارير. وتعمل عادةً داخل سير عمل يربط الأدوات القائمة، فيتولّى الذكاء الاصطناعي الخطوات التقديرية ويتولّى سير العمل نقل البيانات بين الأنظمة."
                  : "AI automation is the use of AI models (language models, classifiers, extraction models) to carry out business tasks that previously needed a person: answering customer questions, reading documents, routing requests, generating reports. It usually runs inside a workflow that connects existing tools, so the AI handles judgement-style steps and the workflow moves data between systems."
              }
              picture={SERVICES_HUB_PICTURES.automation}
              spec={AUTOMATION_SPEC}
              flip={isAr}
            />
            <AnswerRow
              mirrored
              question={isAr ? "ماذا تفعل شركة أتمتة الذكاء الاصطناعي؟" : "What does an AI automation company do?"}
              answer={
                isAr
                  ? "شركة أتمتة الذكاء الاصطناعي تصمم وتبني وتصون أنظمة تجمع نماذج الذكاء الاصطناعي مع أتمتة سير العمل والتكاملات لتقليل العمل اليدوي. يشمل ذلك تحديد المهام المناسبة للأتمتة، وبناء الوكلاء والمسارات، وربطها بأنظمة إدارة العلاقات وأدوات الدعم وقواعد البيانات، ودعم النتيجة بعد الإطلاق. تقدّم راانزلر ذلك كخدمة عن بُعد."
                  : "An AI automation company designs, builds, and maintains systems that combine AI models with workflow automation and integrations to reduce manual work in a business. That means scoping which tasks to automate, building AI agents and pipelines, connecting them to CRMs, support tools, and databases, and supporting the result after launch. Raanzlr does this as a remote service."
              }
              picture={SERVICES_HUB_PICTURES.company}
              spec={COMPANY_SPEC}
              flip={isAr}
            >
              {isAr ? "الخدمات المتاحة عن بُعد لـ" : "Remote services are available for "}
              <Link to="/markets/united-states" className={inlineLink}>
                {isAr ? "الشركات الأمريكية" : "US businesses"}
              </Link>
              {isAr ? " و" : " and "}
              <Link to="/markets/canada" className={inlineLink}>
                {isAr ? "الشركات الكندية" : "Canadian companies"}
              </Link>
              .
            </AnswerRow>
          </div>
        </section>

        {/* The line that introduces the groups, filling in as it is read. */}
        <div className="shell">
          <DrawRule />
          <div className="pt-[var(--section-gap)] lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            <ScrubText className="t-statement lg:col-span-8 lg:col-start-6" text={t.services.intro} />
          </div>
        </div>

        {/* AGENTS: one pinned stage, the services scroll past it. */}
        {agents ? (
          <section id={agents.key} className="scroll-mt-fib-89 pt-[calc(var(--section-gap)*0.786)]">
            <div className="shell">
              <SectionHead title={agents.meta.title} lead={agents.meta.intro} />
              <PinnedSequence
                className="mt-fib-34 lg:mt-0"
                items={agents.items}
                itemKey={(s) => s.key}
                ordered={false}
                stage={(active) => {
                  const current = agents.items[Math.min(active, agents.items.length - 1)];
                  const spec = current ? SERVICE_SCHEMATICS[current.key] : undefined;
                  return (
                    <PictureStage pictures={agents.items.map(groupPicture)} active={active}>
                      {spec ? (
                        <div className="absolute inset-0 flex items-center justify-center p-[9%]">
                          <Schematic spec={spec} flip={isAr} className="h-full w-full" />
                        </div>
                      ) : null}
                    </PictureStage>
                  );
                }}
              >
                {(s) => (
                  <Link
                    to={`/services/${s.key}`}
                    className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
                  >
                    <RevealImage src={groupPicture(s)} dark className="mb-fib-21 aspect-[1.618/1] w-full lg:hidden" />
                    {flagFor(s)}
                    <h3 className="t-title mt-fib-13 lg:text-3xl">{s.title}</h3>
                    <p className="t-body mt-fib-13 max-w-[26.7rem] text-lg">{s.desc}</p>
                    <span className="mt-fib-13 inline-flex min-h-11 items-center gap-fib-8 text-sm font-semibold text-ink-2 group-hover:text-ink">
                      {t.cta.viewDetails}
                      <ArrowUpRight className={arrowUp} aria-hidden />
                    </span>
                  </Link>
                )}
              </PinnedSequence>
            </div>
          </section>
        ) : null}

        {/* SOFTWARE: a staggered mosaic; the offset cards drift against the scroll. */}
        {software ? (
          <section
            id={software.key}
            className="section-pad scroll-mt-fib-89 border-y border-rule bg-paper-2/50"
          >
            <div className="shell">
              <SectionHead title={software.meta.title} lead={software.meta.intro} />
              <div className="mt-fib-55 grid gap-x-fib-34 gap-y-fib-55 md:grid-cols-13 lg:mt-fib-55">
                {software.items.map((s, i) => {
                  const wide = i % 4 === 0 || i % 4 === 3;
                  const offset = i % 2 === 1;
                  return (
                    <Drift
                      key={s.key}
                      distance={offset ? 40 : 0}
                      className={`${wide ? "md:col-span-8" : "md:col-span-5"} ${offset ? "md:mt-fib-89" : ""}`}
                    >
                      <ServiceCard
                        slug={s.key}
                        title={s.title}
                        desc={s.desc}
                        image={s.image}
                        cta={t.cta.viewDetails}
                        flag={flagFor(s)}
                        from={offset ? "end" : "start"}
                        frameClassName={wide ? "aspect-[1.618/1] w-full" : "aspect-[1.272/1] w-full"}
                      />
                    </Drift>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}

        {/* CONNECT: a stack; each card pins and the next slides up over it. */}
        {connect ? (
          <section
            id={connect.key}
            className="scroll-mt-fib-89 pb-[var(--section-gap)] pt-[var(--section-gap)]"
          >
            <div className="shell">
              <SectionHead title={connect.meta.title} lead={connect.meta.intro} />
              <CardStack
                items={connect.items}
                render={(s, i) => (
                  <ServiceCard
                    layout="row"
                    slug={s.key}
                    title={s.title}
                    desc={s.desc}
                    image={s.image}
                    cta={t.cta.viewDetails}
                    flag={flagFor(s)}
                    from={i % 2 ? "end" : "start"}
                    className="border border-rule bg-paper-2 p-fib-13 sm:p-fib-21"
                  />
                )}
              />
            </div>
          </section>
        ) : null}

        <ClosingBand title={t.services.customEngagementTitle} text={t.services.customEngagementDesc}>
          <MagneticButton to="/contact" ctaLocation="services_hub_cta">
            {t.cta.requestAService}
          </MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
