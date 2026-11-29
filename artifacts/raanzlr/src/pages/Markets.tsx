import React, { useMemo } from "react";
import { CodeXml, Headphones, ListChecks, Rocket, ScanSearch } from "lucide-react";
import { Link } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import MarketFlag from "../components/site/MarketFlag";
import Words from "../components/motion/Words";
import ScrubText from "../components/home/ScrubText";
import type { SchematicSpec } from "../components/home/Schematic";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SchematicPicture from "../components/site/SchematicPicture";
import ClosingBand from "../components/site/ClosingBand";
import MarketAtlas, { type MarketAtlasItem } from "../components/site/MarketAtlas";
import { itemListSchema } from "../lib/pageSchema";
import { trackCta } from "../lib/analytics";

/**
 * Markets hub.
 *
 *   hero      the page heading over the world picture, with every market's
 *             flag as a quick index at its foot on wide screens
 *   atlas     the markets as a browsable index beside one pinned stage: the
 *             stage shows the picture, flag and name of the market being
 *             read (the row at the centre of the screen, or under the pointer)
 *   delivery  how the work is delivered, beside the route drawn as a schematic
 *   close     the closing band
 */

const MARKETS = [
  {
    flag: "🇺🇸",
    code: "US",
    slug: "united-states",
    en: { name: "United States", region: "North America", sub: "Remote, US-wide", desc: "Remote AI automation and custom software services for US businesses: AI agents, workflow automation, dashboards, and integrations. Raanzlr is registered in Wyoming and delivers every engagement online.", highlights: ["Wyoming-registered company", "Calls in your US time zone", "You own the code and accounts"] },
    ar: { name: "الولايات المتحدة", region: "أمريكا الشمالية", sub: "عن بُعد، جميع الولايات", desc: "خدمات أتمتة الذكاء الاصطناعي والبرمجيات المخصصة عن بُعد لشركات الولايات المتحدة: وكلاء ذكاء اصطناعي وأتمتة عمليات ولوحات بيانات وتكاملات. راانزلر مسجّلة في وايومنغ وتنفّذ كل مشروع عبر الإنترنت.", highlights: ["شركة مسجّلة في وايومنغ", "مكالمات ضمن منطقتكم الزمنية", "تملكون الشيفرة والحسابات"] },
  },
  {
    flag: "🇨🇦",
    code: "CA",
    slug: "canada",
    en: { name: "Canada", region: "North America", sub: "Remote, Canada-wide", desc: "Remote AI automation and custom software services available for Canadian businesses. Raanzlr has no Canadian office; data-handling and storage-location decisions are made with the client.", highlights: ["No Canadian office, fully remote", "PIPEDA-aware technical controls", "English/French bilingual systems"] },
    ar: { name: "كندا", region: "أمريكا الشمالية", sub: "عن بُعد، جميع أنحاء كندا", desc: "خدمات أتمتة الذكاء الاصطناعي والبرمجيات المخصصة عن بُعد متاحة للشركات الكندية. لا يوجد لراانزلر مكتب في كندا، وتُحدَّد خيارات التعامل مع البيانات ومكان تخزينها مع العميل.", highlights: ["لا مكتب في كندا، عن بُعد بالكامل", "ضوابط تقنية تراعي PIPEDA", "أنظمة ثنائية اللغة إنجليزي/فرنسي"] },
  },
  {
    flag: "🇸🇦",
    code: "SA",
    slug: "saudi-arabia",
    en: { name: "Saudi Arabia", region: "GCC", sub: "Riyadh & KSA", desc: "Saudi Vision 2030 is driving strong demand for AI and automation. Raanzlr offers remote AI and custom software services for Saudi enterprises, government entities, and startups looking to embed intelligent technology into core operations.", highlights: ["Arabic-first AI systems", "Vision 2030 alignment", "Riyadh-hours scheduling"] },
    ar: { name: "المملكة العربية السعودية", region: "الخليج", sub: "الرياض والمملكة", desc: "رؤية السعودية 2030 ترفع الطلب على الذكاء الاصطناعي والأتمتة. تقدّم راانزلر خدمات ذكاء اصطناعي وبرمجيات مخصصة عن بُعد للمؤسسات السعودية والجهات الحكومية والشركات الناشئة الراغبة في إدخال التقنية الذكية إلى عملياتها الأساسية.", highlights: ["أنظمة ذكية مصممة للعربية", "توافق مع رؤية 2030", "جدولة بتوقيت الرياض"] },
  },
  {
    flag: "🇦🇪",
    code: "AE",
    slug: "uae",
    en: { name: "UAE", region: "GCC", sub: "Dubai & Abu Dhabi", desc: "The UAE's AI national strategy and active startup ecosystem make it a fast-moving market for tech adoption. Raanzlr offers remote AI and software services for Dubai and Abu Dhabi enterprises pushing for operational excellence.", highlights: ["UAE AI Strategy alignment", "Fintech & PropTech focus", "Multilingual (Arabic/English) systems"] },
    ar: { name: "الإمارات العربية المتحدة", region: "الخليج", sub: "دبي وأبوظبي", desc: "الاستراتيجية الوطنية للذكاء الاصطناعي في الإمارات، مع بيئة الشركات الناشئة النشطة، تجعل السوق سريع التبنّي للتقنية. تقدّم راانزلر خدمات ذكاء اصطناعي وبرمجيات عن بُعد لشركات دبي وأبوظبي.", highlights: ["توافق مع استراتيجية الإمارات للذكاء الاصطناعي", "تركيز على التقنية المالية والعقارية", "أنظمة متعددة اللغات (عربي/إنجليزي)"] },
  },
  {
    flag: "🇶🇦",
    code: "QA",
    slug: "qatar",
    en: { name: "Qatar", region: "GCC", sub: "Doha", desc: "Qatar's National Vision 2030 and strong investment climate are accelerating enterprise technology. Raanzlr offers remote AI and software services for Qatari corporates, government, and hospitality organisations.", highlights: ["NV2030 tech alignment", "Hospitality & events use cases", "Arabic-first products"] },
    ar: { name: "قطر", region: "الخليج", sub: "الدوحة", desc: "الرؤية الوطنية القطرية 2030 ومناخ الاستثمار القوي يدفعان تحديث الأنظمة المؤسسية. تقدّم راانزلر خدمات ذكاء اصطناعي وبرمجيات عن بُعد للشركات القطرية والجهات الحكومية ومؤسسات الضيافة.", highlights: ["توافق تقني مع الرؤية 2030", "حالات استخدام للضيافة والفعاليات", "منتجات مصممة للعربية"] },
  },
  {
    flag: "🇰🇼",
    code: "KW",
    slug: "kuwait",
    en: { name: "Kuwait", region: "GCC", sub: "Kuwait City", desc: "Kuwait's financial services and logistics sectors present opportunities for AI transformation. Raanzlr offers remote services to help Kuwaiti businesses automate complex workflows and launch multilingual digital products.", highlights: ["Financial services use cases", "Arabic/English bilingual systems", "Gulf-hours scheduling"] },
    ar: { name: "الكويت", region: "الخليج", sub: "الكويت العاصمة", desc: "تفتح قطاعات الخدمات المالية واللوجستية في الكويت مجالاً واسعاً للأتمتة الذكية. تقدّم راانزلر خدمات عن بُعد لمساعدة الشركات الكويتية على تبسيط سير العمل المعقد وإطلاق منتجات رقمية متعددة اللغات.", highlights: ["حالات استخدام للخدمات المالية", "أنظمة عربية وإنجليزية", "جدولة بتوقيت الخليج"] },
  },
  {
    flag: "🇧🇭",
    code: "BH",
    slug: "bahrain",
    en: { name: "Bahrain", region: "GCC", sub: "Manama", desc: "Bahrain's financial-services and fintech ecosystem creates practical opportunities for better-connected operations. We help teams build AI and software systems around their real workflows.", highlights: ["Fintech innovation hub", "Privacy- and governance-conscious design", "Gulf connectivity"] },
    ar: { name: "البحرين", region: "الخليج", sub: "المنامة", desc: "يوفر قطاع الخدمات المالية والتقنية المالية في البحرين فرصاً عملية لبناء عمليات أكثر ترابطاً. نساعد الفرق على تطوير أنظمة ذكاء اصطناعي وبرمجيات تنطلق من واقع عملها.", highlights: ["مركز ابتكار في التقنية المالية", "تصميم يراعي الخصوصية والحوكمة", "ترابط خليجي"] },
  },
  {
    flag: "🇴🇲",
    code: "OM",
    slug: "oman",
    en: { name: "Oman", region: "GCC", sub: "Muscat", desc: "Oman's Vision 2040 industrial diversification opens opportunities for technology-driven transformation. Raanzlr offers remote AI and software services for Omani enterprises modernising operations.", highlights: ["Vision 2040 alignment", "Industrial AI use cases", "Arabic-first delivery"] },
    ar: { name: "عُمان", region: "الخليج", sub: "مسقط", desc: "يفتح التنويع الصناعي في رؤية عُمان 2040 فرصاً حقيقية للتحديث التقني. نساعد المؤسسات العُمانية على تطوير عملياتها بأنظمة ذكية.", highlights: ["توافق مع رؤية 2040", "حلول صناعية ذكية", "تسليم مصمم للعربية"] },
  },
  {
    flag: "SYRIA_FLAG",
    code: "SY",
    slug: "syria",
    en: { name: "Syria", region: "Levant", sub: "Damascus, Aleppo", desc: "Raanzlr offers carefully scoped software and operational systems for Syrian organisations, distributed teams, and diaspora-led initiatives, built to strengthen coordination and continuity, delivered remotely.", highlights: ["Arabic-native systems", "Distributed-team coordination", "Careful data-access design"] },
    ar: { name: "سوريا", region: "بلاد الشام", sub: "دمشق وحلب", desc: "ندعم المؤسسات والفرق الموزعة والمبادرات التي يقودها سوريون في المهجر بأنظمة برمجية وتشغيلية محددة النطاق، تعزز التنسيق واستمرارية العمل.", highlights: ["أنظمة تبدأ من العربية", "تنسيق الفرق الموزعة", "تصميم حذر لصلاحيات الوصول إلى البيانات"] },
  },
  {
    flag: "🇹🇷",
    code: "TR",
    slug: "turkey",
    en: { name: "Türkiye", region: "Europe & Asia", sub: "Istanbul & Ankara", desc: "Türkiye's active startup, manufacturing, logistics, and services sectors create a strong case for connected operations. Raanzlr offers remote multilingual AI and software services built around the way teams work.", highlights: ["Turkish-language AI systems", "Multilingual operations", "Cross-border workflow design"] },
    ar: { name: "تركيا", region: "أوروبا وآسيا", sub: "إسطنبول وأنقرة", desc: "تجعل قطاعات الشركات الناشئة والتصنيع واللوجستيات والخدمات النشطة في تركيا العمليات المترابطة حاجة عملية. نبني أنظمة ذكاء اصطناعي وبرمجيات متعددة اللغات تنطلق من طريقة عمل الفرق.", highlights: ["أنظمة ذكاء اصطناعي باللغة التركية", "عمليات متعددة اللغات", "تصميم لسير العمل العابر للحدود"] },
  },
  {
    flag: "🇪🇺",
    code: "EU",
    slug: "europe",
    en: { name: "Europe", region: "Europe", sub: "Germany, Netherlands & beyond", desc: "European organisations operating across markets can benefit from multilingual systems and cross-cultural engineering. Raanzlr offers remote privacy-conscious AI and software services around local and shared operational needs.", highlights: ["Privacy-conscious design", "Multi-market operations", "Cross-border delivery"] },
    ar: { name: "أوروبا", region: "أوروبا", sub: "ألمانيا وهولندا وما بعدها", desc: "تستفيد المؤسسات العاملة عبر الأسواق الأوروبية من الأنظمة متعددة اللغات والهندسة التي تراعي اختلاف السياقات. نبني حلول ذكاء اصطناعي وبرمجيات تراعي الخصوصية والاحتياجات المحلية والمشتركة.", highlights: ["تصميم يراعي الخصوصية", "عمليات متعددة الأسواق", "تنفيذ عابر للحدود"] },
  },
];

/** The markets that have a picture of their own in /public/markets. */
const WITH_PICTURE = new Set([
  "saudi-arabia",
  "uae",
  "qatar",
  "kuwait",
  "bahrain",
  "oman",
  "syria",
  "turkey",
  "europe",
]);

/** A market's picture; the two remote-only markets share the world picture. */
function pictureOf(slug: string) {
  return WITH_PICTURE.has(slug)
    ? { picture: `/markets/${slug}.webp`, pictureWidth: 1600, pictureHeight: 893 }
    : { picture: "/about-hero-global.webp", pictureWidth: 2000, pictureHeight: 848 };
}

/** The remote delivery route the copy names: discovery, planning, development, launch, support. */
const DELIVERY_SPEC: SchematicSpec = {
  width: 320,
  height: 200,
  nodes: [
    { id: "discover", x: 34, y: 100, icon: ScanSearch },
    { id: "plan", x: 97, y: 100, icon: ListChecks },
    { id: "build", x: 160, y: 100, icon: CodeXml, kind: "signal" },
    { id: "launch", x: 223, y: 100, icon: Rocket },
    { id: "support", x: 286, y: 100, icon: Headphones },
  ],
  wires: [
    { from: "discover", to: "plan" },
    { from: "plan", to: "build" },
    { from: "build", to: "launch" },
    { from: "launch", to: "support" },
  ],
};

export default function Markets() {
  const { t, isAr } = useLang();
  const pageTitle = isAr ? "الأسواق" : "Markets";

  const items = useMemo<MarketAtlasItem[]>(
    () =>
      MARKETS.map((m) => {
        const content = isAr ? m.ar : m.en;
        return {
          code: m.code,
          slug: m.slug,
          ...pictureOf(m.slug),
          name: content.name,
          region: content.region,
          sub: content.sub,
          desc: content.desc,
          highlights: content.highlights,
        };
      }),
    [isAr],
  );

  return (
    <div data-testid="markets-page" className="relative isolate bg-canvas text-ink">
      <SEO
        pageKey="markets"
        path="/markets"
        pageType="CollectionPage"
        schema={itemListSchema(
          isAr ? "ar" : "en",
          "/markets",
          MARKETS.map((m) => ({
            name: isAr ? m.ar.name : m.en.name,
            path: `/markets/${m.slug}`,
          })),
          isAr ? "أسواق تقدّم فيها راانزلر خدماتها عن بُعد" : "Markets where Raanzlr offers remote services",
        )}
      />

      <PageHero
        title={pageTitle}
        lead={
          isAr
            ? "نطور حلول الذكاء الاصطناعي والبرمجيات المخصصة للشركات في أسواق متعددة، مع مراعاة احتياجات كل سوق، واختلاف بيئات العمل، والمتطلبات التنظيمية، وطبيعة المستخدمين، لضمان حلول عملية وقابلة للتوسع."
            : "We develop AI solutions and custom software for companies in multiple markets, taking into account each market's needs, different work environments, regulatory requirements, and user characteristics, to ensure practical and scalable solutions."
        }
        image="/about-hero-global.webp"
        imageWidth={2000}
        imageHeight={848}
        foot={
          <nav aria-label={pageTitle} className="border-t border-rule pt-fib-8">
            {/* one swipeable line on narrow screens, a wrapping row on wide ones */}
            <ul className="-mx-[var(--gutter)] flex gap-x-fib-34 overflow-x-auto px-[var(--gutter)] py-fib-5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
              {MARKETS.map((m) => (
                <li key={m.code} className="flex-none">
                  <Link
                    to={`/markets/${m.slug}`}
                    className="focus-ring inline-flex min-h-11 items-center gap-fib-8 whitespace-nowrap text-base font-semibold text-ink-2 hover:text-ink"
                  >
                    <MarketFlag
                      code={m.code}
                      alt=""
                      eager
                      className="h-5 w-[1.875rem] flex-none rounded-[3px] border border-rule-strong"
                    />
                    <span className="link-draw">{isAr ? m.ar.name : m.en.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        }
      />

      <PageSheet>
        {/* ATLAS: one pinned stage, the markets scroll past it. */}
        <section className="pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)] lg:pb-0 lg:pt-0">
          <div className="shell">
            <MarketAtlas items={items} cta={t.cta.viewDetails} flagAlt={(name) => `${name} flag`} />
          </div>
        </section>

        {/* DELIVERY: how every engagement runs, beside the route drawn out. */}
        <section className="section-pad border-t border-rule bg-paper-2/50">
          <div className="shell lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34">
            <div className="lg:col-span-8">
              <Words
                as="h2"
                className="t-section"
                text={isAr ? "مسجّلة في الولايات المتحدة. تُنفَّذ عن بُعد." : "Registered in the U.S. Delivered remotely."}
              />
              <ScrubText
                className="t-statement mt-fib-34 max-w-[34rem]"
                text={
                  isAr
                    ? "كل مشروع يمرّ عبر الاكتشاف والتخطيط والتطوير والإطلاق والدعم عن بُعد، بجدولة تتوافق مع ساعات عملكم."
                    : "Every engagement runs through remote discovery, planning, development, launch, and support, scheduled to overlap your working hours."
                }
              />
            </div>
            <SchematicPicture
              src="/services/consulting.webp"
              spec={DELIVERY_SPEC}
              flip={isAr}
              from="end"
              className="mt-fib-34 aspect-[1.272/1] w-full lg:col-span-5 lg:col-start-9 lg:mt-0"
            />
          </div>
        </section>

        <ClosingBand
          title={isAr ? "هل أنت مستعد للبدء؟" : "Ready to get started?"}
          text={
            isAr
              ? "دعنا نناقش كيف يمكننا مساعدتك في بناء حلول ذكية لسوقك."
              : "Let's discuss how we can help you build intelligent solutions for your market."
          }
        >
          {/* The click is reported by hand so the event keeps the label it has
              always carried; the button's own tracking is switched off. */}
          <MagneticButton
            to="/contact"
            track={false}
            onClick={() => trackCta(isAr ? "تواصل معنا" : "Contact us", "markets_hub_cta")}
          >
            {isAr ? "تواصل معنا" : "Contact Us"}
          </MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
