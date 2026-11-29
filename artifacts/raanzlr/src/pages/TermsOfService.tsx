import React from "react";
import { FileText, Scale, AlertCircle, CreditCard, MessageSquare } from "lucide-react";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import LegalDocument from "../components/site/LegalDocument";

/**
 * Terms of service.
 *
 * A compact hero (title, date, opening paragraph) over a picture, then the
 * terms as one reading column with a contents list that sticks beside it
 * on wide screens. The layout is LegalDocument; this file holds the text.
 */

/** One id per clause, in order. The same in both languages. */
const SECTION_IDS = [
  "use-of-the-website",
  "services",
  "pricing-and-payments",
  "intellectual-property",
  "limitation-of-liability",
  "amendments",
  "contact",
] as const;

const SECTIONS_EN = [
  { icon: FileText, title: "Use of the Website", content: ["You may use the website to browse our services, contact us, or request additional information, provided that you do not use it in a manner that violates laws, affects its operation, or infringes on the rights of others."] },
  { icon: Scale, title: "Services", content: ["Raanzlr provides software development services, AI solutions, business automation, and technical consulting.", "The scope, phases, duration, costs, and terms of each project are determined through a separate agreement or quote agreed upon with the client."] },
  { icon: CreditCard, title: "Pricing and Payments", content: ["All fees and payment terms are specified within the agreement for each project.", "Project execution does not begin until agreed-upon requirements are met, including initial deposits if applicable."] },
  { icon: AlertCircle, title: "Intellectual Property", content: ["Unless otherwise stated in the agreement, ownership of outputs developed specifically for the client transfers after all agreed financial obligations are completed.", "Raanzlr retains ownership rights to tools, libraries, frameworks, and general technologies previously developed or used in multiple projects."] },
  { icon: Scale, title: "Limitation of Liability", content: ["We make reasonable efforts to deliver high-quality services, however we do not guarantee services are completely error-free or guarantee specific business results, as outcomes also depend on factors beyond our control."] },
  { icon: MessageSquare, title: "Amendments", content: ["We may update these terms when necessary, and the version published on the website becomes the approved version from its publication date."] },
  { icon: MessageSquare, title: "Contact", content: ["For any inquiries related to these terms, you can contact us via:", "info@raanzlr.com", "4030 Plaza Dr #3 #15 (10030), Casper, WY 82604, USA"] },
];

const SECTIONS_AR = [
  { icon: FileText, title: "استخدام الموقع", content: ["يجوز لك استخدام الموقع للاطلاع على خدماتنا أو التواصل معنا أو طلب معلومات إضافية، بشرط عدم استخدامه بطريقة تخالف القوانين أو تؤثر على تشغيله أو على حقوق الآخرين."] },
  { icon: Scale, title: "الخدمات", content: ["تقدم Raanzlr خدمات تطوير البرمجيات، وحلول الذكاء الاصطناعي، وأتمتة الأعمال، والاستشارات التقنية.", "ويتم تحديد نطاق كل مشروع، ومراحله، ومدته، وتكاليفه، وشروطه من خلال اتفاقية أو عرض سعر مستقل يتم الاتفاق عليه مع العميل."] },
  { icon: CreditCard, title: "الأسعار والمدفوعات", content: ["تحدد جميع الرسوم وشروط الدفع ضمن الاتفاقية الخاصة بكل مشروع.", "ولا يبدأ تنفيذ المشروع إلا بعد استكمال المتطلبات المتفق عليها، بما في ذلك الدفعات الأولية إن وجدت."] },
  { icon: AlertCircle, title: "الملكية الفكرية", content: ["ما لم يُنص على خلاف ذلك في الاتفاقية، تنتقل ملكية المخرجات التي يتم تطويرها خصيصاً للعميل بعد استكمال جميع الالتزامات المالية المتفق عليها.", "وتحتفظ Raanzlr بحقوق ملكية الأدوات والمكتبات والأطر البرمجية والتقنيات العامة التي تم تطويرها مسبقاً أو المستخدمة في أكثر من مشروع."] },
  { icon: Scale, title: "حدود المسؤولية", content: ["نبذل جهداً معقولاً لتقديم خدمات عالية الجودة، إلا أننا لا نضمن خلو الخدمات من الأخطاء بشكل كامل أو تحقيق نتائج تجارية محددة، إذ تعتمد النتائج أيضاً على عوامل خارج نطاق سيطرتنا."] },
  { icon: MessageSquare, title: "التعديلات", content: ["يجوز لنا تحديث هذه الشروط عند الحاجة، ويصبح الإصدار المنشور على الموقع هو الإصدار المعتمد من تاريخ نشره."] },
  { icon: MessageSquare, title: "التواصل", content: ["لأي استفسار يتعلق بهذه الشروط، يمكنك التواصل معنا عبر:", "info@raanzlr.com", "4030 Plaza Dr #3 #15 (10030), Casper, WY 82604, USA"] },
];

export default function TermsOfService() {
  const { isAr } = useLang();
  const sections = isAr ? SECTIONS_AR : SECTIONS_EN;
  const lastUpdated = "May 9, 2026";

  return (
    <div className="relative isolate bg-canvas text-ink">
      <SEO pageKey="termsOfService" path="/terms-of-service" />

      <LegalDocument
        title={isAr ? "شروط الخدمة" : "Terms of Service"}
        intro={
          isAr
            ? "تنظم هذه الشروط استخدامك لموقع Raanzlr والخدمات التي نقدمها. باستخدام الموقع أو طلب أي من خدماتنا، فإنك توافق على الالتزام بهذه الشروط."
            : "These terms govern your use of the Raanzlr website and the services we provide. By using the website or requesting any of our services, you agree to comply with these terms."
        }
        updated={
          <p className="text-[0.9375rem] font-medium text-ink-2">
            {isAr ? "آخر تحديث:" : "Last updated:"}{" "}
            <time dateTime="2026-05-09" dir="ltr" className="inline-block text-ink">
              {lastUpdated}
            </time>
          </p>
        }
        image="/industries/legal.webp"
        imageWidth={1600}
        imageHeight={893}
        imagePosition="50% 46%"
        sections={sections}
        ids={SECTION_IDS}
        navLabel={isAr ? "أقسام الصفحة" : "Page sections"}
      >
        <MagneticButton to="/contact">{isAr ? "تواصل بشأن الشروط" : "Questions About These Terms"}</MagneticButton>
      </LegalDocument>
    </div>
  );
}
