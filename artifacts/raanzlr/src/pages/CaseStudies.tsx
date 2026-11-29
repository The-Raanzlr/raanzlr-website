import React from "react";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import ClosingBand from "../components/site/ClosingBand";
import Drift from "../components/site/Drift";
import ScenarioCard from "../components/site/ScenarioCard";
import { itemListSchema } from "../lib/pageSchema";
import { CASES } from "../data/cases";

/**
 * Solution scenarios hub (the route is still /case-studies).
 *
 * These are illustrative scenarios, not delivered client projects. The hero
 * says so, and every card shows its figures under the caption "Projected
 * Outcomes"; keep both.
 *
 *   hero     the page heading and the note that the examples are illustrative
 *   mosaic   the scenarios as a staggered mosaic of picture cards that drift
 *            at different speeds; hovering one draws the system it describes
 *   close    the closing band
 */
export default function CaseStudies() {
  const { t, isAr } = useLang();
  const figuresLabel = isAr ? "النتائج المتوقعة" : "Projected Outcomes";

  return (
    <div data-testid="case-studies-page" className="relative isolate bg-canvas text-ink">
      <SEO
        pageKey="caseStudies"
        path="/case-studies"
        pageType="CollectionPage"
        schema={itemListSchema(
          isAr ? "ar" : "en",
          "/case-studies",
          CASES.map((c) => ({
            name: isAr ? c.title.ar : c.title.en,
            path: `/case-studies/${c.slug}`,
          })),
          isAr ? "سيناريوهات الحلول" : "Solution scenarios",
        )}
      />

      <PageHero
        title={isAr ? "سيناريوهات الحلول" : "Solution Scenarios"}
        lead={
          isAr
            ? "تعرض هذه الصفحة أمثلة وسيناريوهات تطبيقية توضح أنواع الحلول التي نصممها وكيف يمكن للذكاء الاصطناعي وأتمتة الأعمال أن يساعدا الشركات على معالجة تحدياتها التشغيلية. جميع الأمثلة معروضة لأغراض توضيحية مع الحفاظ على خصوصية العملاء وبياناتهم."
            : "This page showcases examples and application scenarios that demonstrate the types of solutions we design and how AI and business automation can help companies address their operational challenges. All examples are presented for illustrative purposes while maintaining client privacy and data confidentiality."
        }
        image="/services/crm-integration.webp"
        imagePosition="50% 45%"
      />

      <PageSheet>
        {/* MOSAIC: the offset cards drift against the scroll. */}
        <section className="pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]">
          <div className="shell">
            <div className="grid gap-x-fib-34 gap-y-fib-55 md:grid-cols-13">
              {CASES.map((c, i) => {
                const wide = i % 4 === 0 || i % 4 === 3;
                const offset = i % 2 === 1;
                return (
                  <Drift
                    key={c.slug}
                    distance={offset ? 40 : 0}
                    className={`${wide ? "md:col-span-8" : "md:col-span-5"} ${offset ? "md:mt-fib-89" : ""}`}
                  >
                    <ScenarioCard
                      slug={c.slug}
                      title={isAr ? c.title.ar : c.title.en}
                      desc={isAr ? c.desc.ar : c.desc.en}
                      tag={isAr ? c.tag.ar : c.tag.en}
                      industry={isAr ? c.industry.ar : c.industry.en}
                      figures={c.metrics.map((m) => ({ value: m.value, label: isAr ? m.label.ar : m.label.en }))}
                      figuresLabel={figuresLabel}
                      cta={t.cta.viewDetails}
                      from={offset ? "end" : "start"}
                      frameClassName={wide ? "aspect-[1.618/1] w-full" : "aspect-[1.272/1] w-full"}
                    />
                  </Drift>
                );
              })}
            </div>
          </div>
        </section>

        <ClosingBand
          title={isAr ? "مشروعك يمكن أن يكون التالي." : "Your project could be next."}
          text={
            isAr
              ? "احجز استشارة مجانية لنناقش كيف يمكن لمشروعك الوصول إلى نتائج مشابهة."
              : "Book a free consultation and let's discuss how we can help you achieve similar results."
          }
        >
          <MagneticButton to="/contact" ctaLocation="case_studies_hub_cta">
            {isAr ? "تواصل معنا للبدء" : "Get in Touch"}
          </MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
