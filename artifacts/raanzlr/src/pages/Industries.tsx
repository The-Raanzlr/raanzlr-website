import React, { useState } from "react";
import { motion, type MotionValue } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Factory,
  GraduationCap,
  Heart,
  Hotel,
  Scale,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { Link } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import Schematic from "../components/home/Schematic";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import ClosingBand from "../components/site/ClosingBand";
import IndustryReel from "../components/site/IndustryReel";
import { INDUSTRY_SCHEMATICS } from "../components/site/IndustryArt";
import { itemListSchema } from "../lib/pageSchema";

/**
 * Industries hub.
 *
 *   hero     the page heading over a picture, with a quick index of the
 *            eight industries at its foot on wide screens
 *   reel     the industries as a pinned, sideways-travelling row of posters:
 *            each poster's picture drifts as the row moves, and hovering one
 *            draws that industry as a schematic over it
 *   close    the closing band
 */

const INDUSTRIES = [
  {
    icon: Building2,
    key: "finance",
    en: { title: "Finance & Banking", desc: "AI-powered compliance monitoring, intelligent fraud detection, automated KYC, and 24/7 multilingual customer support bots for banks and fintech firms across the GCC.", tags: ["Fraud Detection", "KYC Automation", "Chatbots", "Compliance AI"] },
    ar: { title: "المالية والمصرفية", desc: "نساعد البنوك وشركات التقنية المالية على مراقبة الامتثال، كشف الاحتيال، أتمتة KYC، وخدمة العملاء بلغات متعددة على مدار الساعة.", tags: ["كشف الاحتيال", "أتمتة KYC", "روبوتات دعم", "امتثال ذكي"] },
    image: "/industries/finance.webp",
  },
  {
    icon: ShoppingCart,
    key: "retail",
    en: { title: "Retail & E-Commerce", desc: "Personalised product recommendations, AI-driven inventory forecasting, WhatsApp shopping assistants, and automated order tracking for MENA's booming retail sector.", tags: ["Recommendation AI", "Inventory AI", "WhatsApp Bot", "Order Automation"] },
    ar: { title: "التجزئة والتجارة الإلكترونية", desc: "توصيات منتجات أدق، توقع للمخزون، مساعدو تسوق عبر واتساب، وتتبع آلي للطلبات في قطاع سريع الحركة.", tags: ["توصيات ذكية", "ذكاء المخزون", "بوت واتساب", "أتمتة الطلبات"] },
    image: "/industries/retail.webp",
  },
  {
    icon: Heart,
    key: "healthcare",
    en: { title: "Healthcare", desc: "Patient intake automation, appointment scheduling bots, medical record summarization, and HIPAA-compliant AI tools for clinics and hospitals across the region.", tags: ["Appointment Bots", "Record Summarization", "Patient Intake", "Compliance"] },
    ar: { title: "الرعاية الصحية", desc: "أتمتة استقبال المرضى، روبوتات جدولة المواعيد، تلخيص السجلات الطبية، وأدوات ذكاء اصطناعي متوافقة للعيادات والمستشفيات.", tags: ["روبوتات المواعيد", "تلخيص السجلات", "استقبال المرضى", "الامتثال"] },
    image: "/industries/healthcare.webp",
  },
  {
    icon: GraduationCap,
    key: "education",
    en: { title: "Education & EdTech", desc: "Adaptive learning platforms, AI tutoring assistants, automated grading pipelines, and multilingual student support systems for universities and online academies.", tags: ["AI Tutoring", "Adaptive Learning", "Auto-Grading", "Student Support"] },
    ar: { title: "التعليم والتكنولوجيا التعليمية", desc: "منصات تعلم تكيفي، مساعدين للتدريس، تصحيح آلي، ودعم طلابي متعدد اللغات للجامعات والأكاديميات.", tags: ["توجيه ذكي", "تعلم تكيفي", "تصحيح آلي", "دعم الطلاب"] },
    image: "/industries/education.webp",
  },
  {
    icon: Truck,
    key: "logistics",
    en: { title: "Logistics & Supply Chain", desc: "Real-time shipment tracking bots, predictive maintenance AI, route optimization algorithms, and automated supplier communication for GCC freight and logistics operators.", tags: ["Shipment Tracking", "Route Optimization", "Predictive Maintenance", "Supplier Automation"] },
    ar: { title: "اللوجستيات وسلسلة التوريد", desc: "روبوتات تتبع الشحنات في الوقت الفعلي، ذكاء اصطناعي للصيانة التنبؤية، خوارزميات تحسين المسار، وتواصل آلي مع الموردين.", tags: ["تتبع الشحنات", "تحسين المسارات", "صيانة تنبؤية", "أتمتة الموردين"] },
    image: "/industries/logistics.webp",
  },
  {
    icon: Hotel,
    key: "hospitality",
    en: { title: "Hospitality & Tourism", desc: "AI concierge bots for hotels, automated reservation management, multilingual guest support in Arabic/English/Turkish, and review sentiment analysis for hospitality brands.", tags: ["AI Concierge", "Reservation Automation", "Guest Support", "Sentiment Analysis"] },
    ar: { title: "الضيافة والسياحة", desc: "كونسيرج ذكي للفنادق، إدارة حجوزات آلية، دعم ضيوف متعدد اللغات، وتحليل للتقييمات يساعد الإدارة على التحرك بسرعة.", tags: ["كونسيرج ذكي", "أتمتة الحجوزات", "دعم الضيوف", "تحليل المشاعر"] },
    image: "/industries/hospitality.webp",
  },
  {
    icon: Scale,
    key: "legal",
    en: { title: "Legal & Professional Services", desc: "Contract analysis AI, legal document summarization, client intake automation, and intelligent billing systems for law firms and professional service firms.", tags: ["Contract AI", "Document Summarization", "Client Intake", "Billing Automation"] },
    ar: { title: "الخدمات القانونية والمهنية", desc: "تحليل عقود، تلخيص مستندات قانونية، أتمتة استقبال العملاء، وفوترة أوضح للمكاتب القانونية وشركات الخدمات المهنية.", tags: ["تحليل العقود", "تلخيص الوثائق", "استقبال العملاء", "أتمتة الفوترة"] },
    image: "/industries/legal.webp",
  },
  {
    icon: Factory,
    key: "manufacturing",
    en: { title: "Manufacturing & Industry", desc: "Predictive quality control, automated defect detection with computer vision, smart production scheduling, and IoT data pipeline automation for factories.", tags: ["Quality Control AI", "Computer Vision", "Production Scheduling", "IoT Automation"] },
    ar: { title: "التصنيع والصناعة", desc: "ضبط جودة تنبؤي، كشف عيوب بالرؤية الحاسوبية، جدولة إنتاج أذكى، وأتمتة لبيانات أجهزة المصانع.", tags: ["جودة ذكية", "رؤية حاسوبية", "جدولة الإنتاج", "أتمتة IoT"] },
    image: "/industries/manufacturing.webp",
  },
];

type Industry = (typeof INDUSTRIES)[number];

const arrowUp =
  "ease-move h-4 w-4 text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

/**
 * One industry as a poster: a dark island in both themes, the picture full
 * bleed behind the words. Hovering (mouse) or focusing (keyboard) dims the
 * picture and draws the industry as a schematic in the space above the words.
 */
function Poster({
  industry,
  index,
  drift,
  drawn,
  onDraw,
}: {
  industry: Industry;
  index: number;
  drift: MotionValue<string>;
  drawn: boolean;
  onDraw: (key: string | null) => void;
}) {
  const { isAr } = useLang();
  const content = isAr ? industry.ar : industry.en;
  const Icon = industry.icon;
  const spec = INDUSTRY_SCHEMATICS[industry.key];

  return (
    <Link
      to={`/industries/${industry.key}`}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") onDraw(industry.key);
      }}
      onPointerLeave={() => onDraw(null)}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) onDraw(industry.key);
      }}
      onBlur={() => onDraw(null)}
      className="group dark relative flex h-[33rem] w-[min(84vw,21rem)] flex-col overflow-clip rounded-3xl border border-rule bg-canvas text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal lg:h-[max(32rem,min(66svh,38rem))] lg:w-[clamp(21rem,30vw,28rem)]"
    >
      <motion.img
        src={industry.image}
        alt=""
        width={1600}
        height={893}
        loading="lazy"
        decoding="async"
        className="ease-move absolute inset-y-0 -left-[7%] h-full w-[114%] max-w-none object-cover [--ease-ms:700ms] group-hover:scale-105 group-focus-visible:scale-105"
        style={{ x: drift }}
      />
      {/* quiet ground under the words; the whole picture dims on hover */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/85 via-50% to-canvas/15" />
      <div
        aria-hidden
        className="ease-fade absolute inset-0 bg-canvas/60 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
      />

      <div className="relative flex items-center justify-between p-fib-21">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-rule-strong bg-canvas/60 text-signal-text">
          <Icon aria-hidden className="h-5 w-5" strokeWidth={1.5} />
        </span>
        <span aria-hidden dir="ltr" className="t-data text-ink-2">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* how it works, drawn in the space above the words */}
      <div className="relative min-h-0 flex-1 px-fib-21">
        {drawn && spec ? <Schematic spec={spec} flip={isAr} className="h-full w-full" /> : null}
      </div>

      <div className="relative p-fib-21 pt-fib-13">
        <h2 className="t-title text-[1.435rem]">{content.title}</h2>
        <p className="t-body mt-fib-8 text-base">{content.desc}</p>
        <ul className="mt-fib-13 flex flex-wrap gap-fib-5">
          {content.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-rule-strong bg-canvas/40 px-fib-8 py-fib-5 text-xs leading-none text-ink-2"
            >
              {tag}
            </li>
          ))}
        </ul>
        <span className="mt-fib-8 inline-flex min-h-11 items-center gap-fib-8 text-sm font-semibold text-ink-2 group-hover:text-ink">
          {isAr ? "اكتشف المزيد" : "Explore"}
          <ArrowUpRight className={arrowUp} aria-hidden />
        </span>
      </div>
    </Link>
  );
}

export default function Industries() {
  const { isAr } = useLang();
  const [drawn, setDrawn] = useState<string | null>(null);
  const pageTitle = isAr ? "القطاعات" : "Industries";

  return (
    <div data-testid="industries-page" className="relative isolate bg-canvas text-ink">
      <SEO
        pageKey="industries"
        path="/industries"
        pageType="CollectionPage"
        schema={itemListSchema(
          isAr ? "ar" : "en",
          "/industries",
          INDUSTRIES.map((i) => ({
            name: isAr ? i.ar.title : i.en.title,
            path: `/industries/${i.key}`,
          })),
          isAr ? "القطاعات التي نخدمها" : "Industries Raanzlr serves",
        )}
      />

      <PageHero
        title={pageTitle}
        lead={
          isAr
            ? "لكل قطاع تحدياته ومتطلباته الخاصة، لذلك نصمم حلول الذكاء الاصطناعي والبرمجيات بما يتناسب مع طبيعة كل نشاط، مع التركيز على تحسين الكفاءة، وأتمتة العمليات، وتقديم حلول مرنة تدعم نمو الأعمال."
            : "Each industry has its unique challenges and requirements, so we design AI and software solutions tailored to each sector's nature, focusing on improving efficiency, automating processes, and delivering flexible solutions that support business growth."
        }
        image="/industries/logistics.webp"
        imageWidth={1600}
        imageHeight={893}
        imagePosition="50% 42%"
        foot={
          <nav aria-label={pageTitle} className="border-t border-rule pt-fib-8">
            {/* one swipeable line on narrow screens, a wrapping row on wide ones */}
            <ul className="-mx-[var(--gutter)] flex gap-x-fib-34 overflow-x-auto px-[var(--gutter)] py-fib-5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
              {INDUSTRIES.map((ind) => (
                <li key={ind.key} className="flex-none">
                  <Link
                    to={`/industries/${ind.key}`}
                    className="focus-ring inline-flex min-h-11 items-center whitespace-nowrap text-base font-semibold text-ink-2 hover:text-ink"
                  >
                    <span className="link-draw">{isAr ? ind.ar.title : ind.en.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        }
      />

      <PageSheet>
        {/* REEL: the industries travel sideways past a pinned frame. */}
        <IndustryReel items={INDUSTRIES} itemKey={(ind) => ind.key} label={pageTitle}>
          {(ind, i, drift) => (
            <Poster industry={ind} index={i} drift={drift} drawn={drawn === ind.key} onDraw={setDrawn} />
          )}
        </IndustryReel>

        <ClosingBand
          title={isAr ? "لم تجد قطاعك هنا؟" : "Don't see your industry here?"}
          text={
            isAr
              ? "نعمل مع شركات في طيف واسع من القطاعات. تواصل معنا لنناقش كيف يمكننا تطبيق تخصصنا في حل تحديات قطاعك."
              : "We work with companies across a wide spectrum of verticals. Reach out to discuss how we can apply our expertise to your industry's unique challenges."
          }
        >
          <MagneticButton to="/contact" ctaLocation="industries_hub_cta">
            {isAr ? "تحدث مع خبير" : "Talk to an Expert"}
          </MagneticButton>
          <MagneticButton to="/services" variant="ghost">
            {isAr ? "استعرض الخدمات" : "View Our Services"}
          </MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
