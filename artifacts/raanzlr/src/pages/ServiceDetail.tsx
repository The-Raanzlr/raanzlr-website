import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, Check, X } from "lucide-react";
import { Link, Navigate } from "../components/LocalizedLink";
import { getServiceDetail } from "../lib/serviceDetails";
import { getServiceFaqs } from "../data/serviceFaqs";
import { getServiceRich } from "../data/servicesRich";
import { useLang } from "../contexts/LanguageContext";
import { translations } from "../lib/translations";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import Words from "../components/motion/Words";
import ScrubText from "../components/home/ScrubText";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SectionHead from "../components/site/SectionHead";
import RevealImage from "../components/site/RevealImage";
import SchematicPicture from "../components/site/SchematicPicture";
import PinnedSequence from "../components/site/PinnedSequence";
import PictureStage from "../components/site/PictureStage";
import ServiceCard from "../components/site/ServiceCard";
import AccordionRow from "../components/site/AccordionRow";
import ClosingBand from "../components/site/ClosingBand";
import DrawRule from "../components/site/DrawRule";
import Drift from "../components/site/Drift";
import Flag from "../components/site/Flag";
import Rise from "../components/site/Rise";
import { SERVICE_SCHEMATICS } from "../components/site/serviceSchematics";
import { SERVICE_PICTURES } from "../components/site/serviceImages";
import { EASE_OUT, IN_VIEW } from "../lib/motion";

/**
 * Service detail page.
 *
 * Section by section:
 *   hero          the service picture, the title, the tagline, the two actions
 *   facts         the three capability facts, each under a line that draws in
 *   overview      the long description filling in as it is read, then the
 *                 "how this helps" list beside the service drawn as a schematic
 *   capabilities  a pinned heading with the full list scrolling past it
 *   two sides     what the company gets and what its customers get, as one
 *                 split panel (paper on one side, a dark picture on the other)
 *   comparison    a real table, the Raanzlr column lit
 *   process       a pinned stage that counts the steps as they scroll by
 *   stack         the tools, as chips
 *   questions     the FAQ, every answer in the HTML
 *   other         three more services
 *   close         the closing band
 */

// ── process stage drawing ───────────────────────────────────────────────────

const TRACK_W = 480;
const TRACK_H = 340;
const TRACK_Y = 222;
const TRACK_X0 = 64;
const TRACK_X1 = TRACK_W - 64;

/**
 * The delivery process as a route: one mark per step, the route lit as far as
 * the step being read, and that step's number set large above it. It is
 * drawn from the number of steps alone, so it says nothing the copy does not.
 * In Arabic the route mirrors and the numeral is flipped back.
 */
function ProcessTrack({ count, active, flip }: { count: number; active: number; flip: boolean }) {
  const reduce = useReducedMotion() ?? false;
  const at = (i: number) =>
    count < 2 ? TRACK_W / 2 : TRACK_X0 + ((TRACK_X1 - TRACK_X0) * i) / (count - 1);
  const step = Math.max(0, Math.min(active, count - 1));
  const from = at(Math.max(0, step - 1));
  const to = at(step);

  return (
    <svg
      viewBox={`0 0 ${TRACK_W} ${TRACK_H}`}
      className="h-full w-full"
      aria-hidden="true"
      focusable="false"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      {/* the step being read; flipped back so the numeral never reads mirrored */}
      <g transform={flip ? `translate(${TRACK_W} 0) scale(-1 1)` : undefined}>
        <motion.g
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          <text
            x={TRACK_W / 2}
            y={158}
            textAnchor="middle"
            fontFamily="var(--app-font-display)"
            fontWeight={700}
            fontSize={112}
            fill="var(--ink)"
            direction="ltr"
          >
            {String(step + 1).padStart(2, "0")}
          </text>
        </motion.g>
      </g>

      {/* the whole route */}
      <path
        d={`M ${TRACK_X0} ${TRACK_Y} H ${TRACK_X1}`}
        stroke="var(--rule-strong)"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      {/* what is already behind */}
      {step > 1 && (
        <path
          d={`M ${TRACK_X0} ${TRACK_Y} H ${from}`}
          stroke="var(--signal)"
          strokeWidth={2}
          strokeLinecap="round"
        />
      )}
      {/* the stretch that leads to this step, drawn as it arrives */}
      {step > 0 && (
        <motion.path
          d={`M ${from} ${TRACK_Y} H ${to}`}
          fill="none"
          stroke="var(--signal)"
          strokeWidth={2}
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}
        />
      )}

      {Array.from({ length: count }, (_, i) => {
        const x = at(i);
        if (i === step) {
          return (
            <g key={i}>
              {/* one ring leaves the mark, once */}
              <motion.circle
                cx={x}
                cy={TRACK_Y}
                r={9}
                fill="none"
                stroke="var(--signal)"
                strokeWidth={1.5}
                initial={reduce ? false : { scale: 1, opacity: 0.7 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.7 }}
              />
              <motion.circle
                cx={x}
                cy={TRACK_Y}
                r={9}
                fill="var(--signal)"
                initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.45, ease: EASE_OUT, delay: step > 0 ? 0.55 : 0.1 }}
              />
            </g>
          );
        }
        const done = i < step;
        return (
          <circle
            key={i}
            cx={x}
            cy={TRACK_Y}
            r={6}
            fill={done ? "var(--signal)" : "var(--paper-2)"}
            stroke={done ? "var(--signal)" : "var(--rule-strong)"}
            strokeWidth={1.5}
          />
        );
      })}
    </svg>
  );
}

// ── small pieces ────────────────────────────────────────────────────────────

/** One "how this helps" line: it settles in and its tick draws itself. */
function HelpRow({ children, index }: { children: React.ReactNode; index: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLLIElement>(null);
  const seen = useInView(ref, IN_VIEW);
  const delay = index * 0.09;
  return (
    <motion.li
      ref={ref}
      className="flex items-start gap-fib-13 border-b border-rule py-fib-21"
      initial={{ opacity: 0, y: 14 }}
      animate={seen ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      transition={
        reduce
          ? { y: { duration: 0 }, opacity: { duration: 0.2 } }
          : { duration: 0.7, ease: EASE_OUT, delay }
      }
    >
      <svg viewBox="0 0 24 24" className="mt-fib-2 h-6 w-6 flex-none" aria-hidden="true" focusable="false">
        <circle cx={12} cy={12} r={10.25} fill="none" stroke="var(--rule-strong)" strokeWidth={1.5} />
        <motion.path
          d="M7.5 12.4l3.1 3.1 5.9-6.6"
          fill="none"
          stroke="var(--signal)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: seen ? 1 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay: delay + 0.3 }}
        />
      </svg>
      <span className="text-lg font-medium leading-snug text-ink">{children}</span>
    </motion.li>
  );
}

/** A ticked list inside one half of the split panel. */
function TickList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-fib-34">
      {items.map((item, i) => (
        <Rise as="li" key={i} delay={i * 0.07} className="flex items-start gap-fib-13 border-t border-rule py-fib-13">
          <Check aria-hidden className="mt-fib-5 h-4 w-4 flex-none text-signal-text" />
          <span className="t-body text-ink">{item}</span>
        </Rise>
      ))}
    </ul>
  );
}

/** The picture behind the dark half of the split panel; it drifts with the scroll. */
function PanelPicture({ src }: { src: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <div ref={ref} aria-hidden className="absolute inset-0 -z-10 overflow-clip">
      <motion.img
        src={src}
        alt=""
        width={1400}
        height={781}
        loading="lazy"
        decoding="async"
        className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover"
        style={live && !reduce ? { y } : undefined}
      />
      <div className="absolute inset-0 bg-canvas/80" />
    </div>
  );
}

// ── page ────────────────────────────────────────────────────────────────────

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { t, isAr } = useLang();

  const service = t.services.items.find((s: any) => s.key === slug);
  if (!service) return <Navigate to="/services" replace />;

  // Get both language versions for proper bilingual SEO
  const enSvc = translations.en.services.items.find((s: any) => s.key === slug);
  const arSvc = translations.ar.services.items.find((s: any) => s.key === slug);

  const others = t.services.items.filter((s: any) => s.key !== slug).slice(0, 3);
  const rich = getServiceRich(isAr ? "ar" : "en", service.key);
  const spec = SERVICE_SCHEMATICS[service.key];

  // The hero keeps the service's main picture. Each place below it has a
  // picture of its own, so the page never shows one picture twice; a service
  // without extras falls back to the main picture.
  const extra = SERVICE_PICTURES[service.key];
  const helpsPicture = extra?.helps ?? service.image;
  const audiencePicture = extra?.audience ?? service.image;
  const processPicture = extra?.process ?? service.image;

  const L =(en: string, ar: string) => (isAr ? ar : en);

  // Service structured data (per-service), provided by the Raanzlr Organization.
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": service.title,
    "serviceType": enSvc?.title ?? service.title,
    "description": service.desc,
    "provider": { "@id": "https://raanzlr.com/#organization" },
    "areaServed": ["US", "CA", "SA", "AE", "QA", "KW", "BH", "OM", "SY", "TR", "EU"],
    "availableLanguage": ["ar", "en", "tr"],
    "inLanguage": isAr ? "ar" : "en",
    "url": `https://raanzlr.com/${isAr ? "ar" : "en"}/services/${service.key}`,
    ...(rich
      ? {
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": service.title,
            "itemListElement": rich.capabilities.map((c) => ({
              "@type": "Offer",
              "itemOffered": { "@type": "Service", "name": c.title, "description": c.desc },
            })),
          },
        }
      : {}),
  };

  // Per-service Q&A, rendered in the page body and mirrored as FAQPage schema.
  // web-development carries its own inside the rich detail record; the other
  // services read from src/data/serviceFaqs.ts. Either source works and a
  // service with neither simply renders no FAQ section.
  const detail = getServiceDetail(service.key, isAr);
  const faq = detail?.faq?.length ? detail.faq : getServiceFaqs(service.key, isAr);
  const faqSchema = faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      }
    : null;

  const high = service.tier === "high";
  const tierLabel = high
    ? isAr
      ? "طلب مرتفع"
      : t.services.highDemand
    : isAr
      ? "متاح"
      : t.services.standard;
  const requestTo = `/contact?service=${encodeURIComponent(service.title)}`;

  return (
    <div data-testid="service-detail-page" className="relative isolate bg-canvas text-ink">
      <SEO
        title={`${enSvc?.title ?? service.title} | Raanzlr`}
        titleAr={`${arSvc?.title ?? service.title} | Raanzlr`}
        description={enSvc?.desc ?? service.desc}
        descriptionAr={arSvc?.desc ?? service.desc}
        path={`/services/${service.key}`}
        schema={faqSchema ? [serviceSchema, faqSchema] : serviceSchema}
      />

      <PageHero
        title={service.title}
        lead={rich?.tagline ?? service.desc}
        image={service.image}
        above={
          <>
            <Link
              to="/services"
              className="focus-ring group inline-flex min-h-11 items-center gap-fib-8 text-base font-medium text-ink-2 hover:text-ink"
            >
              <ArrowLeft
                aria-hidden
                className="ease-move h-4 w-4 [--ease-ms:300ms] group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5"
              />
              <span className="link-draw">{isAr ? "العودة إلى الخدمات" : "Back to Services"}</span>
            </Link>
            <Flag tone={high ? "signal" : "quiet"}>{tierLabel}</Flag>
          </>
        }
      >
        <MagneticButton to={requestTo}>{t.cta.requestService}</MagneticButton>
        <MagneticButton to="/case-studies" variant="ghost">
          {isAr ? "عرض الأعمال" : "View Our Work"}
        </MagneticButton>
      </PageHero>

      <PageSheet>
        {/* FACTS: three capability facts, each under a line that draws in. */}
        {rich && (
          <section className="pt-[calc(var(--section-gap)*0.618)]">
            <div className="shell">
              <ul className="grid gap-x-fib-34 gap-y-fib-34 sm:grid-cols-3">
                {rich.metrics.map((m, i) => (
                  <li key={i}>
                    <DrawRule tone="signal" delay={i * 0.12} />
                    <Rise delay={0.1 + i * 0.12} className="pt-fib-21">
                      <p className="t-title text-[length:clamp(1.625rem,1.15rem_+_1.6vw,2.5rem)] leading-[1.128]">
                        {m.value}
                      </p>
                      <p className="t-body mt-fib-13 max-w-[21rem]">{m.label}</p>
                    </Rise>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* OVERVIEW: the long description fills in as it is read; then what
            it changes for you, beside the service drawn as a schematic. */}
        <section className="section-pad">
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            <Words as="h2" className="t-section lg:col-span-5" text={isAr ? "نظرة عامة" : "Overview"} />
            <ScrubText className="t-statement mt-fib-34 lg:col-span-8 lg:mt-fib-5" text={service.long} />
          </div>

          <div className="shell mt-[calc(var(--section-gap)*0.786)] lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34">
            {spec ? (
              <SchematicPicture
                src={helpsPicture}
                spec={spec}
                flip={isAr}
                from="start"
                className="aspect-[1.272/1] w-full lg:col-span-8"
              />
            ) : (
              <RevealImage src={helpsPicture} from="start" className="aspect-[1.272/1] w-full lg:col-span-8" />
            )}
            <div className="mt-fib-34 lg:col-span-5 lg:col-start-9 lg:mt-0">
              <Words as="h2" className="t-section" text={isAr ? "كيف يساعدك هذا" : "How This Helps You"} />
              <ul className="mt-fib-34 border-t border-rule">
                {service.helps.map((h: string, i: number) => (
                  <HelpRow key={i} index={i}>
                    {h}
                  </HelpRow>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CAPABILITIES: the heading holds while the list scrolls. */}
        {rich && (
          <section className="section-pad border-t border-rule bg-paper-2/50">
            <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-28">
                  <Words
                    as="h2"
                    className="t-section"
                    text={L("Everything that powers this service", "كل ما يقف خلف هذه الخدمة")}
                  />
                </div>
              </div>
              <ol className="mt-fib-34 grid gap-x-fib-34 sm:grid-cols-2 lg:col-span-8 lg:mt-0">
                {rich.capabilities.map((c, i) => (
                  <Rise
                    as="li"
                    key={i}
                    delay={(i % 2) * 0.08}
                    className="group relative border-t border-rule py-fib-34"
                  >
                    {/* the top rule lights up under the pointer */}
                    <span
                      aria-hidden
                      className="ease-move absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-signal group-hover:scale-x-100 rtl:origin-right"
                    />
                    <span aria-hidden className="t-data text-signal-text">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="t-title mt-fib-13 text-xl">{c.title}</h3>
                    <p className="t-body mt-fib-8">{c.desc}</p>
                  </Rise>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* TWO SIDES: what the company gets, what its customers get. */}
        {rich && (
          <section className="section-pad border-t border-rule">
            <div className="shell">
              <Rise className="grid overflow-clip rounded-3xl border border-rule lg:grid-cols-2">
                <div className="bg-paper-2/80 p-fib-34 sm:p-fib-34 lg:p-fib-55">
                  <Words as="h3" className="t-title lg:text-3xl" text={L("For your company", "لشركتك")} />
                  <TickList items={rich.forCompanies} />
                </div>
                <div className="dark relative isolate overflow-clip bg-canvas p-fib-34 text-ink sm:p-fib-34 lg:p-fib-55">
                  <PanelPicture src={audiencePicture} />
                  <Words as="h3" className="t-title lg:text-3xl" text={L("For your customers", "لعملائك")} />
                  <TickList items={rich.forCustomers} />
                </div>
              </Rise>
            </div>
          </section>
        )}

        {/* COMPARISON: a real table; it stacks into pairs on narrow screens. */}
        {rich && (
          <section className="section-pad border-t border-rule">
            <div className="shell">
              <SectionHead title={rich.comparison.title} titleClassName="max-w-[55rem]" />
              <table
                role="table"
                className="mt-fib-34 block w-full text-start sm:table sm:border-separate sm:border-spacing-0 lg:mt-fib-55"
              >
                <caption className="sr-only">{rich.comparison.title}</caption>
                <thead role="rowgroup" className="block sm:table-header-group">
                  <tr role="row" className="grid grid-cols-2 sm:table-row">
                    <td aria-hidden className="hidden sm:table-cell" />
                    <th
                      role="columnheader"
                      scope="col"
                      className="pb-fib-13 pe-fib-13 pt-fib-13 text-start align-bottom text-base font-semibold text-ink-2 sm:px-fib-21 sm:pb-fib-13"
                    >
                      {rich.comparison.colA}
                    </th>
                    <th
                      role="columnheader"
                      scope="col"
                      className="rounded-xl bg-signal-soft/60 px-fib-13 pb-fib-13 pt-fib-13 text-start align-bottom text-base font-semibold text-signal-text sm:rounded-b-none sm:rounded-t-2xl sm:px-fib-21 sm:pb-fib-13"
                    >
                      {rich.comparison.colB}
                    </th>
                  </tr>
                </thead>
                <tbody role="rowgroup" className="block sm:table-row-group">
                  {rich.comparison.rows.map((r, i) => {
                    const last = i === rich.comparison.rows.length - 1;
                    return (
                      <Rise
                        as="tr"
                        role="row"
                        key={i}
                        delay={i * 0.06}
                        y={10}
                        className="grid grid-cols-2 sm:table-row"
                      >
                        <th
                          role="rowheader"
                          scope="row"
                          className="col-span-2 border-t border-rule pb-fib-8 pt-fib-21 text-start align-top text-base font-semibold text-ink sm:w-[23.6%] sm:py-fib-21 sm:pe-fib-21"
                        >
                          {r.aspect}
                        </th>
                        <td
                          role="cell"
                          className="pb-fib-13 pe-fib-13 pt-fib-13 align-top text-base leading-relaxed text-ink-3 sm:border-t sm:border-rule sm:px-fib-21 sm:py-fib-21"
                        >
                          <span className="flex items-start gap-fib-8">
                            <X aria-hidden className="mt-fib-5 h-4 w-4 flex-none text-ink-3" />
                            <span>{r.a}</span>
                          </span>
                        </td>
                        <td
                          role="cell"
                          className={`rounded-xl bg-signal-soft/60 px-fib-13 pb-fib-13 pt-fib-13 align-top text-base leading-relaxed text-ink sm:rounded-none sm:border-t sm:border-rule sm:px-fib-21 sm:py-fib-21 ${
                            last ? "sm:rounded-b-2xl" : ""
                          }`}
                        >
                          <span className="flex items-start gap-fib-8">
                            <Check aria-hidden className="mt-fib-5 h-4 w-4 flex-none text-signal-text" />
                            <span>{r.b}</span>
                          </span>
                        </td>
                      </Rise>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* PROCESS: a pinned stage counts the steps as they scroll by. */}
        {rich && (
          <section className="border-t border-rule bg-paper-2/50 pt-[var(--section-gap)] pb-[var(--section-gap)] lg:pb-0">
            <div className="shell">
              <SectionHead title={L("From kickoff to launch", "من الانطلاق إلى الإطلاق")} />
              <PinnedSequence
                className="mt-fib-21 lg:mt-0"
                items={rich.process}
                stageSide="end"
                panelClassName="lg:min-h-[61.8svh]"
                stage={(active) => (
                  <PictureStage pictures={[processPicture]} active={active} total={0}>
                    <ProcessTrack count={rich.process.length} active={active} flip={isAr} />
                  </PictureStage>
                )}
              >
                {(step, i) => (
                  <>
                    <span aria-hidden className="t-data text-signal-text">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="t-title mt-fib-13 lg:text-3xl">{step.title}</h3>
                    <p className="t-body mt-fib-13 max-w-[26.7rem] text-lg">{step.desc}</p>
                  </>
                )}
              </PinnedSequence>
            </div>
          </section>
        )}

        {/* STACK: the tools, as chips. */}
        {rich && (
          <section className="border-t border-rule py-[calc(var(--section-gap)*0.618)]">
            <div className="shell lg:grid lg:grid-cols-13 lg:items-start lg:gap-x-fib-34">
              <Words
                as="h2"
                className="t-section lg:col-span-5"
                text={L("Tools & stack", "الأدوات والتقنيات")}
              />
              <ul className="mt-fib-34 flex flex-wrap gap-fib-8 lg:col-span-8 lg:mt-fib-8">
                {rich.stack.map((s, i) => (
                  <Rise as="li" key={i} delay={i * 0.04} y={10}>
                    <span
                      dir="auto"
                      className="t-data inline-flex min-h-10 items-center rounded-full border border-rule-strong bg-paper-2/70 px-fib-13 text-sm text-ink-2 hover:border-signal hover:text-ink"
                    >
                      {s}
                    </span>
                  </Rise>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* QUESTIONS. Every answer is in the HTML whether its row is open or
            not, which is what crawlers and answer engines read and what makes
            the FAQPage schema above legitimate. */}
        {faq.length > 0 && (
          <section className="section-pad border-t border-rule">
            <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-28">
                  <Words
                    as="h2"
                    className="t-section"
                    text={isAr ? "أسئلة شائعة عن هذه الخدمة" : "Frequently asked questions"}
                  />
                </div>
              </div>
              <Rise className="mt-fib-34 border-t border-rule lg:col-span-8 lg:col-start-6 lg:mt-0" delay={0.1}>
                {faq.map((item, i) => (
                  <AccordionRow key={item.q} question={item.q} answer={item.a} defaultOpen={i === 0} />
                ))}
              </Rise>
            </div>
          </section>
        )}

        {/* OTHER SERVICES */}
        {others.length > 0 && (
          <section className="section-pad border-t border-rule bg-paper-2/50">
            <div className="shell">
              <SectionHead
                title={isAr ? "خدمات أخرى" : "Other Services"}
                link={{ to: "/services", label: isAr ? "كل الخدمات" : "All services" }}
              />
              <div className="mt-fib-55 grid gap-x-fib-34 gap-y-fib-55 md:grid-cols-3 lg:mt-fib-55">
                {others.map((s: any, i: number) => (
                  <Drift key={s.key} distance={i === 1 ? 30 : 0}>
                    <ServiceCard
                      slug={s.key}
                      title={s.title}
                      desc={s.desc}
                      image={s.image}
                      cta={isAr ? "تعرف أكثر" : "Learn more"}
                      delay={i * 0.08}
                      frameClassName="aspect-[1.272/1] w-full"
                    />
                  </Drift>
                ))}
              </div>
            </div>
          </section>
        )}

        <ClosingBand
          title={isAr ? `هل تحتاج إلى ${service.title}?` : `Ready to build ${service.title}?`}
          text={
            isAr
              ? "أخبرنا عن مشروعك وسيتواصل معك مهندس أول خلال يوم عمل واحد."
              : "Tell us about your project and a senior engineer will be in touch within one business day."
          }
        >
          <MagneticButton to={requestTo}>{t.cta.requestService}</MagneticButton>
          <MagneticButton to="/contact" variant="ghost">
            {t.cta.contactUs}
          </MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
