/**
 * Hand-picked internal links.
 *
 * Kept apart from markets.ts and cases.ts on purpose: the footer is on every
 * page, and importing those files there would pull all their copy into the
 * main bundle. `pnpm check:links` fails when an entry points at a page that
 * does not exist, or when a sitemap route ends up with too few inbound links.
 */
export interface RelatedLink {
  href: string;
  en: string;
  ar: string;
}

/** Every market page, Saudi Arabia first. Rendered in the footer. */
export const MARKET_LINKS: RelatedLink[] = [
  { href: "/markets/saudi-arabia", en: "Saudi Arabia", ar: "السعودية" },
  { href: "/markets/uae", en: "UAE", ar: "الإمارات" },
  { href: "/markets/qatar", en: "Qatar", ar: "قطر" },
  { href: "/markets/kuwait", en: "Kuwait", ar: "الكويت" },
  { href: "/markets/bahrain", en: "Bahrain", ar: "البحرين" },
  { href: "/markets/oman", en: "Oman", ar: "عُمان" },
  { href: "/markets/turkey", en: "Türkiye", ar: "تركيا" },
  { href: "/markets/syria", en: "Syria", ar: "سوريا" },
  { href: "/markets/europe", en: "Europe", ar: "أوروبا" },
  { href: "/markets/united-states", en: "United States", ar: "الولايات المتحدة" },
  { href: "/markets/canada", en: "Canada", ar: "كندا" },
];

const SAUDI: RelatedLink = {
  href: "/markets/saudi-arabia",
  en: "How we work with businesses in Saudi Arabia",
  ar: "كيف نعمل مع المنشآت في السعودية",
};

/** The Saudi WhatsApp bot page. Linked from the footer and the chatbots service. */
export const WHATSAPP_BOT_LINK: RelatedLink = {
  href: "/whatsapp-bot-saudi-arabia",
  en: "WhatsApp bot for Saudi businesses",
  ar: "بوت واتساب للشركات في السعودية",
};

/** Two to four links per service page: the Saudi page and what fits the service. */
export const SERVICE_LINKS: Record<string, RelatedLink[]> = {
  "ai-chatbots": [
    WHATSAPP_BOT_LINK,
    SAUDI,
    { href: "/case-studies/uae-retail-whatsapp-ai-agent", en: "Scenario: a WhatsApp agent for a retail store", ar: "سيناريو: وكيل واتساب لمتجر تجزئة" },
    { href: "/industries/hospitality", en: "Guest messages and bookings in hospitality", ar: "رسائل الضيوف والحجوزات في قطاع الضيافة" },
  ],
  "workflow-automation": [
    SAUDI,
    { href: "/case-studies/gcc-real-estate-lead-automation", en: "Scenario: 8 lead sources in one workflow", ar: "سيناريو: ٨ مصادر للعملاء في سير عمل واحد" },
    { href: "/industries/logistics", en: "Automation in logistics and supply chains", ar: "الأتمتة في اللوجستيات وسلاسل التوريد" },
  ],
  "ai-video-dubbing": [
    SAUDI,
    { href: "/industries/education", en: "Course and training video in education", ar: "فيديو الدورات والتدريب في قطاع التعليم" },
  ],
  "web-development": [
    SAUDI,
    { href: "/case-studies/saudi-fintech-saas-dashboard", en: "Scenario: a bilingual fintech platform", ar: "سيناريو: منصة تقنية مالية بلغتين" },
    { href: "/industries/retail", en: "Websites and stores for retail", ar: "المواقع والمتاجر في قطاع التجزئة" },
  ],
  "mobile-apps": [
    SAUDI,
    { href: "/case-studies/qatar-healthcare-patient-app", en: "Scenario: a patient app for appointments", ar: "سيناريو: تطبيق مواعيد للمرضى" },
    { href: "/industries/healthcare", en: "Systems for clinics and hospitals", ar: "أنظمة العيادات والمستشفيات" },
  ],
  "custom-ai": [
    SAUDI,
    { href: "/case-studies/kuwait-legal-rag-system", en: "Scenario: search across Arabic legal documents", ar: "سيناريو: البحث في الوثائق القانونية العربية" },
    { href: "/industries/legal", en: "AI for legal and professional services", ar: "الذكاء الاصطناعي في الخدمات القانونية والمهنية" },
  ],
  "crm-integration": [
    SAUDI,
    { href: "/case-studies/turkish-manufacturing-crm-erp-bridge", en: "Scenario: connecting SAP and Salesforce", ar: "سيناريو: الربط بين SAP وSalesforce" },
    { href: "/industries/manufacturing", en: "Connected systems in manufacturing", ar: "ربط الأنظمة في قطاع التصنيع" },
  ],
  "ui-ux": [
    SAUDI,
    { href: "/case-studies/saudi-fintech-saas-dashboard", en: "Scenario: a bilingual fintech platform", ar: "سيناريو: منصة تقنية مالية بلغتين" },
    { href: "/industries/education", en: "Interfaces for education platforms", ar: "واجهات المنصات التعليمية" },
  ],
  dashboards: [
    SAUDI,
    { href: "/case-studies/turkish-manufacturing-crm-erp-bridge", en: "Scenario: production and sales data in step", ar: "سيناريو: تطابق بيانات الإنتاج والمبيعات" },
    { href: "/industries/logistics", en: "Shipment and fleet data in logistics", ar: "بيانات الشحن والأسطول في اللوجستيات" },
  ],
  consulting: [
    SAUDI,
    { href: "/markets/uae", en: "How we work with businesses in the UAE", ar: "كيف نعمل مع الشركات في الإمارات" },
    { href: "/case-studies/gcc-real-estate-lead-automation", en: "Scenario: planning a lead workflow", ar: "سيناريو: التخطيط لسير عمل العملاء المحتملين" },
  ],
};
