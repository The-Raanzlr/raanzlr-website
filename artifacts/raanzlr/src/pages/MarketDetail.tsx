import React from "react";
import { useParams } from "react-router-dom";
import { Headphones, LayoutDashboard, MapPin, MessageCircle, Receipt } from "lucide-react";
import { Navigate } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import MarketFlag from "../components/site/MarketFlag";
import Words from "../components/motion/Words";
import ScrubText from "../components/home/ScrubText";
import type { SchematicSpec } from "../components/home/Schematic";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SectionHead from "../components/site/SectionHead";
import RevealImage from "../components/site/RevealImage";
import SchematicPicture from "../components/site/SchematicPicture";
import PinnedSequence from "../components/site/PinnedSequence";
import PictureStage from "../components/site/PictureStage";
import ClosingBand from "../components/site/ClosingBand";
import Drift from "../components/site/Drift";
import Rise from "../components/site/Rise";
import {
  ArrowLink,
  BackLink,
  FaqSection,
  NumberedCell,
  PicturePanel,
  Pill,
  StepDial,
  TickList,
} from "../components/site/IndustryParts";
import { marketServiceSchema, faqPageSchema, MARKET_COUNTRY_CODES } from "../lib/pageSchema";
import { MARKET_DETAILS } from "../data/markets";

/**
 * Market detail page.
 *
 * Section by section:
 *   hero        the market picture, the flag and region, the title, the
 *               description, the actions, and the cities at the foot
 *   answer      (markets that define one) the answer-first block: a real
 *               heading and a plain paragraph, beside a drawing of the answer
 *   why         the market picture holds, with the flag on it, while the
 *               reasons and the advantages scroll past
 *   services    numbered panels, the middle column drifting against the scroll
 *   industries  the sectors, as chips
 *   use cases   a pinned stage: a ring fills by one share per use case
 *   why us      a dark panel, the picture drifting behind the reasons
 *   questions   the FAQ, every answer in the HTML
 *   close       the closing band
 */

/**
 * What the answer block names: customer and support messages go in; the CRM,
 * billing and a dashboard are kept up to date.
 */
const ANSWER_SPEC: SchematicSpec = {
  width: 320,
  height: 200,
  nodes: [
    { id: "customer", x: 44, y: 52, icon: MessageCircle },
    { id: "support", x: 44, y: 148, icon: Headphones },
    { id: "core", x: 160, y: 100, kind: "emblem" },
    { id: "crm", x: 276, y: 38, text: "CRM", w: 60, h: 38 },
    { id: "billing", x: 276, y: 100, icon: Receipt, w: 60, h: 38 },
    { id: "board", x: 276, y: 162, icon: LayoutDashboard, w: 60, h: 38, kind: "signal" },
  ],
  wires: [
    { from: "customer", to: "core" },
    { from: "support", to: "core" },
    { from: "core", to: "crm" },
    { from: "core", to: "billing" },
    { from: "core", to: "board" },
  ],
};

export default function MarketDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { isAr } = useLang();

  const market = MARKET_DETAILS.find((m) => m.slug === slug);

  if (!market) {
    return <Navigate to="/markets" replace />;
  }

  const content = isAr ? market.ar : market.en;

  // Answer-first block for AEO: only the markets that define one (currently the
  // North America pages). `in` narrows the union so no shared type is needed.
  const answerBlock =
    "answerBlock" in content
      ? (content.answerBlock as { q: string; a: string })
      : null;

  // Most markets take the generic "<name> | Market | Raanzlr" title; the North
  // America records ship a purpose-written `seoTitle` for commercial intent.
  const enTitle =
    "seoTitle" in market.en
      ? (market.en.seoTitle as string)
      : `${market.en.name} | Market | Raanzlr`;
  const arTitle =
    "seoTitle" in market.ar
      ? (market.ar.seoTitle as string)
      : `${market.ar.name} | سوق | Raanzlr`;

  // Some markets ship without a picture of their own (their work is remote
  // only); those take the world picture instead of requesting a missing file.
  const picture = market.heroImage
    ? { src: market.heroImage, width: 1600, height: 893 }
    : { src: "/about-hero-global.webp", width: 2000, height: 848 };

  const flagAlt = `${content.name} flag`;
  const primaryLabel = isAr ? "تواصل معنا" : "Get Started";
  const secondaryLabel = isAr ? "تواصل معنا" : "Get in Touch";
  const [whyLead, ...whyRest] = content.whyParagraphs;

  return (
    <div data-testid="market-detail-page" className="relative isolate bg-canvas text-ink">
      <SEO
        title={enTitle}
        titleAr={arTitle}
        description={market.en.metaDescription}
        descriptionAr={market.ar.metaDescription}
        path={`/markets/${slug}`}
        /* A page-level Service node carrying this market's own areaServed.
           Without it the only areaServed on the page was the site-wide
           Organization list, identical across all ten market pages, so nothing
           in the markup identified which market the page was about. */
        schema={[
          marketServiceSchema({
            locale: isAr ? "ar" : "en",
            path: `/markets/${slug}`,
            serviceName: isAr
              ? `الذكاء الاصطناعي والأتمتة وتطوير البرمجيات (${market.ar.name})`
              : `AI automation & custom software development (${market.en.name})`,
            description: isAr ? market.ar.metaDescription : market.en.metaDescription,
            countryCode: MARKET_COUNTRY_CODES[slug ?? ""] ?? null,
            areaName: isAr ? market.ar.name : market.en.name,
          }),
          /* The FAQ block below is rendered in the DOM; mirror it as a FAQPage
             node so the answers are visible to answer engines. */
          ...(content.faqs?.length
            ? [faqPageSchema(isAr ? "ar" : "en", `/markets/${slug}`, content.faqs)]
            : []),
        ]}
      />

      <PageHero
        title={content.heroTitle}
        lead={content.heroDescription}
        image={picture.src}
        imageWidth={picture.width}
        imageHeight={picture.height}
        above={
          <>
            <BackLink to="/markets">{isAr ? "العودة إلى الأسواق" : "Back to Markets"}</BackLink>
            <span className="inline-flex items-center gap-fib-13">
              <MarketFlag
                code={market.code}
                alt={flagAlt}
                eager
                className="h-10 w-[3.75rem] flex-none rounded-md border border-rule-strong"
              />
              <Pill>{content.region}</Pill>
            </span>
          </>
        }
        foot={
          <p className="flex items-start gap-fib-8 border-t border-rule pt-fib-13 text-base text-ink-2">
            <MapPin aria-hidden className="mt-fib-2 h-4 w-4 flex-none text-signal-text" />
            <span>{content.cities}</span>
          </p>
        }
      >
        <MagneticButton to="/contact" ctaLocation="market_hero">
          {primaryLabel}
        </MagneticButton>
        {/* In Arabic both labels are the same words, so one button is enough. */}
        {secondaryLabel !== primaryLabel ? (
          <MagneticButton to="/contact" variant="ghost">
            {secondaryLabel}
          </MagneticButton>
        ) : null}
      </PageHero>

      <PageSheet>
        {/* ANSWER: a real heading and a standalone answer paragraph in the
            prerendered DOM (ScrubText writes an ordinary paragraph and only
            starts filling it word by word after mount), beside its drawing. */}
        {answerBlock ? (
          <section className="pt-[calc(var(--section-gap)*0.618)]">
            <div className="shell lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34">
              <div className="lg:col-span-8">
                <Words as="h2" className="t-section" text={answerBlock.q} />
                <ScrubText className="t-lead mt-fib-21 max-w-[34rem] text-ink" text={answerBlock.a} />
              </div>
              <SchematicPicture
                src="/services/workflow-automation.webp"
                spec={ANSWER_SPEC}
                flip={isAr}
                from="end"
                className="mt-fib-34 aspect-[1.272/1] w-full lg:col-span-5 lg:col-start-9 lg:mt-0"
              />
            </div>
          </section>
        ) : null}

        {/* WHY THIS MARKET: the picture holds while the reasons scroll. */}
        <section
          className={`pb-[var(--section-gap)] ${
            answerBlock ? "pt-[var(--section-gap)]" : "pt-[calc(var(--section-gap)*0.618)]"
          }`}
        >
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <RevealImage
                  src={picture.src}
                  width={picture.width}
                  height={picture.height}
                  dark
                  from="start"
                  className="aspect-[1.272/1] w-full lg:aspect-[1/1.272] lg:max-h-[76.4svh]"
                >
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-canvas via-canvas/75 to-transparent p-fib-21 pt-fib-89"
                  >
                    <MarketFlag
                      code={market.code}
                      alt=""
                      className="h-11 w-[4.125rem] rounded-md border border-rule-strong object-cover"
                    />
                    <p className="t-title mt-fib-13">{content.name}</p>
                    <p className="mt-fib-5 text-base text-ink-2">{content.cities}</p>
                  </div>
                </RevealImage>
              </div>
            </div>
            <div className="mt-fib-34 lg:col-span-8 lg:col-start-6 lg:mt-0">
              <Words as="h2" className="t-section" text={content.whyTitle} />
              {whyLead ? <ScrubText className="t-statement mt-fib-34" text={whyLead} /> : null}
              {whyRest.map((para, i) => (
                <Rise as="p" key={i} className="t-body mt-fib-21 text-lg">
                  {para}
                </Rise>
              ))}
              <Words
                as="h3"
                className="t-title mt-fib-55 lg:text-3xl"
                text={isAr ? "مزايا رئيسية" : "Key Advantages"}
              />
              <TickList className="mt-fib-21" items={content.keyAdvantages} />
            </div>
          </div>
        </section>

        {/* SERVICES: numbered panels; the middle column drifts against the scroll. */}
        <section className="section-pad border-t border-rule bg-paper-2/50">
          <div className="shell">
            <SectionHead
              title={content.servicesTitle}
              link={{ to: "/services", label: isAr ? "عرض جميع الخدمات" : "View All Services" }}
            />
            <ol className="mt-fib-55 grid gap-fib-21 sm:grid-cols-2 lg:mt-fib-55 lg:grid-cols-3">
              {content.services.map((service, i) => (
                <li key={i}>
                  <Drift distance={i % 3 === 1 ? 28 : 0} className="h-full">
                    <NumberedCell as="div" variant="panel" index={i} title={service.title} delay={(i % 3) * 0.08}>
                      {service.description}
                    </NumberedCell>
                  </Drift>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* INDUSTRIES: the sectors, as chips. */}
        <section className="border-t border-rule py-[calc(var(--section-gap)*0.618)]">
          <div className="shell lg:grid lg:grid-cols-13 lg:items-start lg:gap-x-fib-34">
            <div className="lg:col-span-5">
              <Words as="h2" className="t-section" text={content.industriesTitle} />
              <Rise className="mt-fib-21" delay={0.2}>
                <ArrowLink to="/industries">{isAr ? "عرض جميع القطاعات" : "Explore All Industries"}</ArrowLink>
              </Rise>
            </div>
            <ul className="mt-fib-34 flex flex-wrap gap-fib-8 lg:col-span-8 lg:mt-fib-8">
              {content.industries.map((industry, i) => (
                <Rise as="li" key={i} delay={i * 0.04} y={10}>
                  <span className="inline-flex min-h-11 items-center rounded-full border border-rule-strong bg-paper-2/70 px-fib-21 text-base font-medium text-ink-2 hover:border-signal hover:text-ink">
                    {industry}
                  </span>
                </Rise>
              ))}
            </ul>
          </div>
        </section>

        {/* USE CASES: a pinned stage counts them as they scroll by. */}
        <section className="border-t border-rule bg-paper-2/50 pb-[var(--section-gap)] pt-[var(--section-gap)] lg:pb-0">
          <div className="shell">
            <SectionHead title={content.useCasesTitle} lead={content.useCasesIntro || undefined} />
            <PinnedSequence
              className="mt-fib-21 lg:mt-0"
              items={content.useCases}
              panelClassName="lg:min-h-[61.8svh]"
              stage={(active) => (
                <PictureStage pictures={[picture.src]} active={active} total={0}>
                  <StepDial count={content.useCases.length} active={active} flip={isAr} />
                  <MarketFlag
                    code={market.code}
                    alt=""
                    className="absolute start-6 top-6 h-9 w-[3.375rem] rounded-[5px] border border-rule-strong object-cover"
                  />
                </PictureStage>
              )}
            >
              {(useCase, i) => (
                <>
                  <span aria-hidden className="t-data text-signal-text">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="t-title mt-fib-13 lg:text-3xl">{useCase.title}</h3>
                  <p className="t-body mt-fib-13 max-w-[26.7rem] text-lg">{useCase.description}</p>
                </>
              )}
            </PinnedSequence>
          </div>
        </section>

        {/* WHY RAANZLR: a dark panel, the picture drifting behind the reasons. */}
        <section className="section-pad border-t border-rule">
          <div className="shell">
            <Rise>
              <PicturePanel
                src={picture.src}
                width={picture.width}
                height={picture.height}
                className="p-fib-34 sm:p-fib-34 lg:p-fib-55"
              >
                <Words as="h2" className="t-section max-w-[43.2rem]" text={content.whyRaanzlrTitle} />
                <TickList className="mt-fib-34" columns={3} items={content.whyRaanzlr} />
              </PicturePanel>
            </Rise>
          </div>
        </section>

        {/* QUESTIONS */}
        <FaqSection title={content.faqTitle} faqs={content.faqs} className="bg-paper-2/50" />

        <ClosingBand title={content.ctaTitle} text={content.ctaDescription}>
          <MagneticButton to="/contact">{isAr ? "تواصل معنا الآن" : "Contact Us Now"}</MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
