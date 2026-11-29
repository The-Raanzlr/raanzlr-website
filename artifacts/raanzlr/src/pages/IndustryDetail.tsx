import React from "react";
import { useParams } from "react-router-dom";
import { Navigate } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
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
import ClosingBand from "../components/site/ClosingBand";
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
import { INDUSTRY_SCHEMATICS } from "../components/site/IndustryArt";
import { industryServiceSchema, faqPageSchema } from "../lib/pageSchema";
import { INDUSTRY_DETAILS } from "../data/industriesData";

/**
 * Industry detail page.
 *
 * Section by section:
 *   hero        the industry picture, the title, the description, two actions
 *   overview    the first paragraph filling in as it is read and the rest
 *               beside it; then the industry drawn as a schematic over its
 *               picture, next to the advantages, whose ticks draw themselves
 *   services    a pinned heading with the numbered list scrolling past it
 *   use cases   a pinned stage: a ring fills by one share per use case
 *   why us      a dark panel, the picture drifting behind the reasons
 *   questions   the FAQ, every answer in the HTML
 *   close       the closing band
 */
export default function IndustryDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { isAr } = useLang();

  const industry = INDUSTRY_DETAILS.find((i) => i.slug === slug);

  if (!industry) {
    return <Navigate to="/industries" replace />;
  }

  const content = isAr ? industry.ar : industry.en;
  const spec = INDUSTRY_SCHEMATICS[industry.slug];
  const [overviewLead, ...overviewRest] = content.overviewParagraphs;

  return (
    <div data-testid="industry-detail-page" className="relative isolate bg-canvas text-ink">
      <SEO
        title={`${industry.en.name} | Industry | Raanzlr`}
        titleAr={`${industry.ar.name} | قطاع | Raanzlr`}
        description={industry.en.metaDescription}
        descriptionAr={industry.ar.metaDescription}
        path={`/industries/${slug}`}
        schema={[
          industryServiceSchema({
            locale: isAr ? "ar" : "en",
            path: `/industries/${slug}`,
            industryName: isAr ? industry.ar.name : industry.en.name,
            description: isAr ? industry.ar.metaDescription : industry.en.metaDescription,
          }),
          /* The FAQ block below is rendered in the DOM; mirror it as a FAQPage
             node so the answers are visible to answer engines. */
          ...(content.faqs?.length
            ? [faqPageSchema(isAr ? "ar" : "en", `/industries/${slug}`, content.faqs)]
            : []),
        ]}
      />

      <PageHero
        title={content.heroTitle}
        lead={content.heroDescription}
        image={industry.heroImage}
        imageWidth={1600}
        imageHeight={893}
        above={
          <>
            <BackLink to="/industries">{isAr ? "العودة إلى القطاعات" : "Back to Industries"}</BackLink>
            <Pill tone="signal">{content.name}</Pill>
          </>
        }
      >
        <MagneticButton to="/contact" ctaLocation="industry_hero">
          {isAr ? "تواصل معنا" : "Get Started"}
        </MagneticButton>
        <MagneticButton to="/services" variant="ghost">
          {isAr ? "استعرض الخدمات" : "View Services"}
        </MagneticButton>
      </PageHero>

      <PageSheet>
        {/* OVERVIEW: the first paragraph fills in as it is read; then the
            industry drawn as a schematic, beside what it changes. */}
        <section className="pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]">
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            <Words as="h2" className="t-section lg:col-span-5" text={content.overviewTitle} />
            <div className="mt-fib-34 lg:col-span-8 lg:mt-fib-5">
              {overviewLead ? <ScrubText className="t-statement" text={overviewLead} /> : null}
              {overviewRest.length > 0 ? (
                <div className="mt-fib-34 grid gap-x-fib-34 gap-y-fib-21 md:grid-cols-2">
                  {overviewRest.map((para, i) => (
                    <Rise as="p" key={i} delay={i * 0.08} className="t-body">
                      {para}
                    </Rise>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="shell mt-[calc(var(--section-gap)*0.786)] lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34">
            {spec ? (
              <SchematicPicture
                src={industry.heroImage}
                spec={spec}
                flip={isAr}
                from="start"
                className="aspect-[1.272/1] w-full lg:col-span-8"
              />
            ) : (
              <RevealImage
                src={industry.heroImage}
                width={1600}
                height={893}
                from="start"
                className="aspect-[1.272/1] w-full lg:col-span-8"
              />
            )}
            <div className="mt-fib-34 lg:col-span-5 lg:col-start-9 lg:mt-0">
              <Words as="h2" className="t-section" text={isAr ? "المزايا الرئيسية" : "Key Advantages"} />
              <TickList className="mt-fib-34" items={content.keyAdvantages} />
            </div>
          </div>
        </section>

        {/* SERVICES: the heading holds while the list scrolls. */}
        <section className="section-pad border-t border-rule bg-paper-2/50">
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <Words as="h2" className="t-section" text={content.servicesTitle} />
                <Rise className="mt-fib-34" delay={0.2}>
                  <ArrowLink to="/services">{isAr ? "عرض جميع الخدمات" : "View All Services"}</ArrowLink>
                </Rise>
              </div>
            </div>
            <ol className="mt-fib-34 grid gap-x-fib-34 sm:grid-cols-2 lg:col-span-8 lg:mt-0">
              {content.services.map((service, i) => (
                <NumberedCell key={i} index={i} title={service.title} delay={(i % 2) * 0.08}>
                  {service.description}
                </NumberedCell>
              ))}
            </ol>
          </div>
        </section>

        {/* USE CASES: a pinned stage counts them as they scroll by. */}
        <section className="border-t border-rule pb-[var(--section-gap)] pt-[var(--section-gap)] lg:pb-0">
          <div className="shell">
            <SectionHead title={content.useCasesTitle} lead={content.useCasesIntro || undefined} />
            <RevealImage
              src={industry.heroImage}
              width={1600}
              height={893}
              dark
              className="mt-fib-34 aspect-[1.618/1] w-full lg:hidden"
            />
            <PinnedSequence
              className="mt-fib-8 lg:mt-0"
              items={content.useCases}
              stageSide="end"
              panelClassName="lg:min-h-[61.8svh]"
              stage={(active) => (
                <PictureStage pictures={[industry.heroImage]} active={active} total={0}>
                  <StepDial count={content.useCases.length} active={active} flip={isAr} />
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
              <PicturePanel src={industry.heroImage} className="p-fib-34 sm:p-fib-34 lg:p-fib-55">
                <Words as="h2" className="t-section max-w-[43.2rem]" text={content.whyRaanzlrTitle} />
                <TickList className="mt-fib-34" columns={3} items={content.whyRaanzlr} />
              </PicturePanel>
            </Rise>
          </div>
        </section>

        {/* QUESTIONS */}
        <FaqSection title={content.faqTitle} faqs={content.faqs} className="bg-paper-2/50" />

        <ClosingBand title={content.ctaTitle} text={content.ctaDescription}>
          <MagneticButton to="/contact" ctaLocation="industry_footer_cta">
            {isAr ? "تواصل معنا الآن" : "Contact Us Now"}
          </MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
