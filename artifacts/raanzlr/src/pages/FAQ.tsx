import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useInView } from "framer-motion";
import {
  ArrowDown,
  Banknote,
  CodeXml,
  FileText,
  Globe,
  Headphones,
  ListChecks,
  Mail,
  MessageCircle,
  MessageSquareText,
  Milestone,
  PenTool,
  Rocket,
  ScanSearch,
  Search,
  SearchX,
  Smartphone,
  Workflow,
  X,
} from "lucide-react";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import Words from "../components/motion/Words";
import Schematic, { type SchematicSpec } from "../components/home/Schematic";
import SignalRail, { type RailItem } from "../components/home/SignalRail";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SchematicPicture from "../components/site/SchematicPicture";
import PictureStage from "../components/site/PictureStage";
import AccordionRow from "../components/site/AccordionRow";
import ClosingBand from "../components/site/ClosingBand";
import Rise from "../components/site/Rise";

/**
 * FAQ page.
 *
 * Section by section:
 *   hero       the title, the search field and an index of the four topics
 *   questions  one stage pinned beside the list: as each topic scrolls past
 *              the centre of the screen its picture wipes in and the topic
 *              is drawn as a schematic. Every answer is in the HTML whether
 *              its row is open or not, and a search only hides rows; it
 *              never removes them from the page.
 *   close      the closing band
 */

interface FAQ { q: string; a: string; }
interface FAQCat { title: string; questions: FAQ[]; }

// One picture and one wordless drawing per topic. Each drawing only pictures
// what the answers in that topic already say.

const W = 320;
const H = 200;

/** Services: one team, the things it builds. */
const SERVICES_SPEC: SchematicSpec = {
  width: W,
  height: H,
  nodes: [
    { id: "core", x: 60, y: 100, kind: "emblem" },
    { id: "agent", x: 250, y: 28, icon: MessageCircle, w: 60, h: 36 },
    { id: "flow", x: 250, y: 76, icon: Workflow, w: 60, h: 36, kind: "signal" },
    { id: "web", x: 250, y: 124, icon: Globe, w: 60, h: 36 },
    { id: "mobile", x: 250, y: 172, icon: Smartphone, w: 60, h: 36 },
  ],
  wires: [
    { from: "core", to: "agent" },
    { from: "core", to: "flow" },
    { from: "core", to: "web" },
    { from: "core", to: "mobile" },
  ],
};

/** Pricing: the scope, a written quote, milestones, payments. */
const PRICING_SPEC: SchematicSpec = {
  width: W,
  height: H,
  nodes: [
    { id: "scope", x: 40, y: 100, icon: ScanSearch },
    { id: "quote", x: 120, y: 100, icon: FileText, kind: "signal" },
    { id: "stage", x: 200, y: 100, icon: Milestone },
    { id: "pay", x: 280, y: 100, icon: Banknote },
  ],
  wires: [
    { from: "scope", to: "quote" },
    { from: "quote", to: "stage" },
    { from: "stage", to: "pay" },
  ],
};

/** Process: discovery, design, development, testing, launch. */
const PROCESS_SPEC: SchematicSpec = {
  width: W,
  height: H,
  nodes: [
    { id: "discover", x: 34, y: 100, icon: ScanSearch },
    { id: "design", x: 97, y: 100, icon: PenTool },
    { id: "develop", x: 160, y: 100, icon: CodeXml, kind: "signal" },
    { id: "test", x: 223, y: 100, icon: ListChecks },
    { id: "launch", x: 286, y: 100, icon: Rocket },
  ],
  wires: [
    { from: "discover", to: "design" },
    { from: "design", to: "develop" },
    { from: "develop", to: "test" },
    { from: "test", to: "launch" },
  ],
};

/** Support: a message comes in, the team replies and keeps supporting. */
const SUPPORT_SPEC: SchematicSpec = {
  width: W,
  height: H,
  nodes: [
    { id: "mail", x: 44, y: 100, icon: Mail },
    { id: "core", x: 138, y: 100, kind: "emblem" },
    { id: "reply", x: 260, y: 52, icon: MessageSquareText },
    { id: "support", x: 260, y: 148, icon: Headphones, kind: "signal" },
  ],
  wires: [
    { from: "mail", to: "core" },
    { from: "core", to: "reply" },
    { from: "core", to: "support" },
  ],
};

const TOPIC_ART: Record<string, { picture: string; spec: SchematicSpec }> = {
  services: { picture: "/services/workflow-automation.webp", spec: SERVICES_SPEC },
  pricing: { picture: "/industries/finance.webp", spec: PRICING_SPEC },
  process: { picture: "/services/web-development.webp", spec: PROCESS_SPEC },
  support: { picture: "/services/ai-chatbots.webp", spec: SUPPORT_SPEC },
};

/**
 * One topic: its heading, its drawing on narrow screens (wide screens have
 * the pinned stage instead) and its questions. It reports itself as the
 * active topic while it crosses the centre line of the screen.
 */
function Topic({
  id,
  index,
  title,
  art,
  flip,
  hidden,
  onActive,
  children,
}: {
  id: string;
  index: number;
  title: string;
  art?: { picture: string; spec: SchematicSpec };
  flip: boolean;
  hidden: boolean;
  onActive: (i: number) => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const centred = useInView(ref, { margin: "-48% 0px -48% 0px" });
  useEffect(() => {
    if (centred) onActive(index);
  }, [centred, index, onActive]);

  const titleId = `${id}-title`;
  return (
    <section
      ref={ref}
      id={id}
      hidden={hidden}
      aria-labelledby={titleId}
      className="scroll-mt-fib-89 border-t border-rule py-fib-55 first:border-t-0 first:pt-0 lg:py-fib-89"
    >
      <Words as="h2" id={titleId} className="t-section" text={title} />
      {art ? (
        <SchematicPicture
          src={art.picture}
          spec={art.spec}
          flip={flip}
          className="mt-fib-34 aspect-[1.618/1] w-full lg:hidden"
        />
      ) : null}
      <Rise className="mt-fib-34 border-t border-rule" delay={0.1}>
        {children}
      </Rise>
    </section>
  );
}

export default function FAQ() {
  const { isAr } = useLang();
  const [searchQuery, setSearchQuery] = useState("");
  const searchId = useId();
  const [active, setActive] = useState(0);
  const onActive = useCallback((i: number) => setActive(i), []);

  const faqData: Record<string, FAQCat> = useMemo(() => isAr ? {
    services: { title: "الخدمات", questions: [
      { q: "ما الخدمات التي تقدمها Raanzlr؟", a: "نطوّر حلولاً برمجية مخصصة تعتمد على الذكاء الاصطناعي، تشمل وكلاء الذكاء الاصطناعي، روبوتات المحادثة، أتمتة العمليات، تطوير تطبيقات الويب والجوال، ربط الأنظمة المختلفة، بالإضافة إلى بناء حلول ذكاء اصطناعي مخصصة تعتمد على بيانات شركتك وآليات عملها." },
      { q: "هل تدعمون اللغة العربية في مشاريعكم؟", a: "نعم. نصمم حلولاً تدعم العربية والإنجليزية والتركية بشكل أصلي، مع دعم كامل لاتجاه الكتابة من اليمين إلى اليسار، وواجهات وتجربة استخدام تبدو طبيعية للمستخدم العربي، وليست مجرد ترجمة." },
      { q: "ما الفرق بين روبوتات المحادثة التقليدية ووكلاء الذكاء الاصطناعي؟", a: "روبوتات المحادثة التقليدية تعتمد على قواعد ومسارات محددة مسبقاً، بينما يستطيع وكيل الذكاء الاصطناعي فهم السياق، الاستفادة من بيانات شركتك، وتنفيذ إجراءات داخل أنظمتك مثل إنشاء الحجوزات، تحديث بيانات العملاء، أو تنفيذ المهام المختلفة دون تدخل يدوي." },
      { q: "هل يمكنكم التكامل مع الأنظمة التي نستخدمها حالياً؟", a: "بالتأكيد. نتخصص في ربط حلولنا مع أنظمة إدارة العملاء (CRM)، تخطيط الموارد (ERP)، قواعد البيانات، منصات التجارة الإلكترونية، أدوات الدعم، إضافة إلى أي واجهات برمجية (APIs) تعتمد عليها شركتك." },
      { q: "هل تعملون على تطوير أنظمتنا الحالية أم تفضّلون البدء من الصفر؟", a: "يعتمد ذلك على وضعك الحالي. نبدأ دائماً بمراجعة البنية التقنية الموجودة لتقييم ما يمكن الاستفادة منه وما يحتاج إلى تطوير أو إعادة بناء. في كثير من الحالات يكون تحسين النظام الحالي أكثر جدوى من استبداله بالكامل، وسنوصيك بالخيار الأنسب بناءً على احتياجات المشروع." },
      { q: "هل تعملون مع الشركات الكبيرة فقط؟", a: "لا. نعمل مع الشركات الناشئة، الشركات الصغيرة والمتوسطة، وكذلك المؤسسات الكبيرة. ما يهمنا هو وجود تحدٍ حقيقي يمكن للتقنية أن تساعد في حله، بغض النظر عن حجم الشركة." },
    ]},
    pricing: { title: "التسعير والميزانية", questions: [
      { q: "كيف يتم تسعير المشاريع؟", a: "يعتمد التسعير على نطاق العمل، مستوى التعقيد، التكاملات المطلوبة، والجدول الزمني للتنفيذ. بعد مرحلة الاكتشاف ستحصل على عرض واضح يوضح ما يشمله المشروع وما لا يشمله، مع تفاصيل التكلفة بالكامل." },
      { q: "ما تكلفة مشروع روبوت محادثة ذكي؟", a: "تبدأ المشاريع البسيطة عادة من نحو 5,000 دولار، وقد تصل إلى 15,000 دولار أو أكثر بحسب حجم قاعدة المعرفة، عدد التكاملات، والوظائف المطلوبة." },
      { q: "هل توفرون خطط دفع مرنة؟", a: "نعم. في المشاريع الأكبر نقسم الدفعات على مراحل تنفيذ واضحة، كما يمكن إضافة عقد دعم أو تطوير شهري بعد إطلاق المشروع." },
      { q: "هل توجد رسوم إضافية غير مذكورة؟", a: "لا. نوضح جميع التكاليف قبل بدء العمل، وأي تعديل خارج نطاق المشروع لا يتم تنفيذه إلا بعد موافقة العميل بشكل واضح." },
      { q: "هل يمكنني الحصول على تقدير مبدئي قبل بدء المشروع؟", a: "بالتأكيد. يمكننا تقديم تقدير تقريبي بعد فهم احتياجاتك بشكل أولي. ولتكوين فكرة عامة: روبوتات الذكاء الاصطناعي غالباً بين 5,000 و15,000 دولار، منصات الويب المخصصة غالباً بين 15,000 و40,000 دولار، حلول الذكاء الاصطناعي المتقدمة والتكاملات الكبيرة تبدأ عادة من 20,000 دولار. يبقى السعر النهائي مرتبطاً بمتطلبات المشروع الفعلية." },
      { q: "هل تقبلون العمل مقابل حصة في الشركة الناشئة؟", a: "لا نعتمد هذا النموذج كآلية أساسية للتعاقد، لأننا نفضل وضوح العلاقة بين الطرفين. ومع ذلك، إذا كان المشروع في مرحلة مبكرة ويملك مؤشرات نمو قوية، فقد نناقش بعض النماذج المرنة حسب الحالة." },
    ]},
    process: { title: "العملية والجدول الزمني", questions: [
      { q: "كم يستغرق تنفيذ مشروع نموذجي؟", a: "يعتمد ذلك على نوع المشروع، لكن بصورة عامة: روبوتات المحادثة أو الأتمتة البسيطة من أسبوعين إلى أربعة أسابيع، منصات الويب المتوسطة من شهر إلى شهرين، تطبيقات الجوال أو حلول الذكاء الاصطناعي المتقدمة قد تحتاج إلى فترة أطول بحسب حجم المشروع والتكاملات المطلوبة." },
      { q: "كيف تسير عملية العمل؟", a: "نبدأ بفهم أهداف المشروع والتحديات الحالية، ثم نحدد نطاق العمل، نصمم الحل، وننفذه على مراحل قصيرة مع مراجعات مستمرة، قبل إجراء الاختبارات والإطلاق النهائي." },
      { q: "هل يمكن طلب تعديلات أثناء التنفيذ؟", a: "نعم. تتم مراجعة المشروع معك في مراحل مختلفة، والتعديلات التي تقع ضمن نطاق العمل تكون جزءاً من عملية التطوير. أما في حال تغير نطاق المشروع بشكل كبير، فسيتم توضيح أثر ذلك على الوقت والتكلفة قبل البدء بالتنفيذ." },
      { q: "ماذا يحدث بعد إطلاق المشروع؟", a: "بعد الإطلاق نستمر في متابعة النظام ومعالجة أي ملاحظات تظهر أثناء الاستخدام الفعلي، كما يمكنك اختيار باقة صيانة أو تطوير مستمر لضمان تطور النظام واستقراره مع مرور الوقت." },
      { q: "ما مقدار المشاركة المطلوبة من فريقنا؟", a: "نحتاج إلى تعاون وثيق في بداية المشروع لفهم المتطلبات واتخاذ القرارات الأساسية، ثم يتولى فريقنا التنفيذ مع إبقائك على اطلاع بالمستجدات من خلال اجتماعات ومراجعات دورية دون إثقال فريقك بالمتابعة اليومية." },
      { q: "ماذا لو تغير نطاق المشروع أو احتاج إلى وقت إضافي؟", a: "نحرص على تحديد نطاق العمل بدقة منذ البداية لتقليل هذا الاحتمال. وإذا ظهرت متطلبات جديدة أثناء التنفيذ، فسنناقش تأثيرها على الجدول الزمني والتكلفة بشكل واضح قبل تنفيذ أي أعمال إضافية." },
    ]},
    support: { title: "الدعم والتواصل", questions: [
      { q: "كيف يمكنني التواصل معكم؟", a: "يمكنك التواصل عبر نموذج الاتصال في الموقع أو مراسلتنا على info@raanzlr.com، وسنرد خلال يوم عمل واحد في معظم الحالات." },
      { q: "هل تقدمون استشارة أولية مجانية؟", a: "نعم. نوفر جلسة تعريفية أولية لفهم احتياجاتك، مناقشة التحديات التي تواجهها، واقتراح أفضل نقطة للبدء دون أي التزام." },
      { q: "في أي مناطق زمنية تعملون؟", a: "تعمل راانزلر عن بُعد عبر مناطق العملاء الزمنية، وتغطّي عن بُعد مراحل الاكتشاف والتخطيط والتطوير والإطلاق والدعم المستمر. تُجدوَل المكالمات بما يتوافق مع ساعات عملكم." },
      { q: "ما اللغات التي يمكن التواصل بها؟", a: "ندعم التواصل بالعربية والإنجليزية والتركية، سواء في الاجتماعات أو الوثائق أو أثناء تنفيذ المشروع." },
      { q: "هل تقدمون دعماً مستمراً بعد التسليم؟", a: "نعم. نوفر باقات دعم وصيانة مرنة تشمل المراقبة، التحديثات، التحسينات، والتطوير المستمر، ويمكن اختيار الباقة المناسبة بحسب طبيعة النظام واحتياجاته." },
      { q: "هل يمكن البدء بمشروع صغير ثم التوسع لاحقاً؟", a: "بالتأكيد، وهذا هو النهج الذي نوصي به في كثير من الحالات. نبدأ بحل مشكلة واضحة تحقق قيمة مباشرة، ثم نبني عليها تدريجياً وفق النتائج واحتياجات العمل، مما يساعد على تقليل المخاطر وتحقيق أفضل عائد على الاستثمار." },
    ]},
  } : {
    services: { title: "Services", questions: [
      { q: "What services does Raanzlr offer?", a: "We offer a comprehensive range of software engineering and AI services: AI agents & chatbots, workflow automation, web & mobile app development, custom AI solutions, systems integration & APIs, UI/UX design, and technical audits & consulting." },
      { q: "Do you support Arabic in your projects?", a: "Absolutely! We specialize in building multilingual solutions with full support for Arabic (RTL), English, and Turkish. All our products are designed to work seamlessly with the languages your target markets use." },
      { q: "What's the difference between regular chatbots and AI agents?", a: "Traditional chatbots rely on predefined rules and canned responses. The AI agents we develop use advanced LLMs to understand context, learn from conversations, and integrate with your existing systems." },
      { q: "Can you integrate with our existing systems?", a: "Yes, we specialize in systems integration. We connect our solutions with CRM platforms (HubSpot, Salesforce, Zoho), ERP systems, databases, and any custom APIs." },
      { q: "Can you work with our existing tech stack, or do you start from scratch?", a: "We start from where you are. Our first step is always a technical audit to understand what you have, what's working, and what's holding you back. Sometimes the best move is rebuilding something properly. Sometimes it's adding a layer on top of what already exists. We'll tell you honestly which is which." },
      { q: "Do you only work with large enterprises, or do you also work with SMBs?", a: "We work across the board, from early-stage startups launching their first product to regional enterprises deploying automation at scale. What matters is that you have a real business problem you want solved. Company size doesn't change how we approach the work." },
    ]},
    pricing: { title: "Pricing & Budget", questions: [
      { q: "How do you price your projects?", a: "We price based on project scope, complexity, timeline, and required technologies. After discussing your requirements, we provide a transparent, detailed quote outlining costs, deliverables, and milestones." },
      { q: "What's the average cost of an AI chatbot project?", a: "A basic AI chatbot ranges from $5,000 to $15,000, while advanced solutions with CRM integration and custom training can range from $15,000 to $50,000+. We offer a free consultation to assess your needs." },
      { q: "Do you offer monthly payment plans or subscriptions?", a: "Yes, we offer flexible pricing models. For larger projects, we provide milestone-based payments (30-50% upfront). We also offer monthly maintenance and support contracts after project launch." },
      { q: "Are there any hidden costs or additional fees?", a: "No, we believe in complete transparency. All costs (development, hosting, licenses, third-party services) are clearly outlined in the quote. Any scope changes are discussed and approved in writing." },
      { q: "Can I get a rough estimate before committing to a full consultation?", a: "Sure. A basic AI chatbot typically runs $5k to $15k. A bilingual web platform usually falls between $15k and $40k. Custom AI systems with complex integrations start around $20k and scale up from there. These are honest ballparks. The actual number depends on your specific requirements, which is why the consultation matters." },
      { q: "Do you take equity instead of cash for early-stage startups?", a: "We don't take equity as a primary payment model. We've found it creates misaligned incentives and complicates the relationship. That said, if you're at a genuinely early stage with interesting traction and the right fit, we're open to a conversation about hybrid arrangements. Reach out and we'll be straight with you." },
    ]},
    process: { title: "Process & Timeline", questions: [
      { q: "How long does a typical project take?", a: "Simple chatbot: 2-4 weeks. Medium-complexity website: 4-8 weeks. Full mobile app: 8-16 weeks. Custom AI solutions: 6-12 weeks. We provide a detailed timeline with clear milestones at project start." },
      { q: "What does your development process look like?", a: "We follow an Agile methodology: (1) Discovery & Planning, (2) Design & Prototyping, (3) Iterative Development, (4) Testing & QA, (5) Launch & Support." },
      { q: "Can I request changes during development?", a: "Yes, we welcome feedback and revisions! We provide regular review cycles at each stage. Minor adjustments within the agreed scope are included. Major scope changes are assessed and priced separately." },
      { q: "What happens after the project launches?", a: "We provide a warranty period (typically 30-90 days) to fix any bugs or issues. After that, we offer optional maintenance and support contracts." },
      { q: "How involved do I need to be during the project?", a: "As involved as the project demands, but we don't create unnecessary overhead. In the first two weeks, we'll need your input on requirements and decisions. After that, we move independently and sync with you at meaningful milestones. You won't get 10 Slack messages a day, but you'll always know exactly where things stand." },
      { q: "What happens if the project runs over budget or timeline?", a: "We scope carefully to avoid this, and it's rare. But when things change, because they sometimes do, we tell you immediately, explain why, and give you options. We don't present surprises at the finish line. If the scope expands, we agree in writing before we build." },
    ]},
    support: { title: "Support & Communication", questions: [
      { q: "How can I get in touch to start a project?", a: "You can reach us through the contact form on our website, or email us directly at info@raanzlr.com. One of our engineers will respond within 24 business hours." },
      { q: "Do you offer free consultations?", a: "Yes! We offer a free initial consultation (30-45 minutes) to understand your needs, discuss possible solutions, and provide a preliminary cost and timeline estimate." },
      { q: "What time zones do you operate in?", a: "Raanzlr works remotely across client time zones and supports remote discovery, planning, development, launch, and ongoing support. Calls are scheduled to overlap your working hours." },
      { q: "What languages do you support for communication?", a: "We are fluent in Arabic, English, and Turkish. All our meetings, documentation, and support are available in your preferred language." },
      { q: "Do you offer ongoing retainer or support after launch?", a: "Yes, we offer monthly maintenance and support retainers ranging from basic uptime monitoring to active development capacity. Most clients keep a small retainer running after launch for peace of mind. The exact scope depends on what you've built and how actively it needs to evolve." },
      { q: "Can we start small and expand the project later?", a: "That's actually how we prefer to work. Start with one well-scoped problem, build something that works, measure the result, then decide what to expand. The teams that get the best outcomes are the ones who resist the urge to build everything at once. We'll push back if we think you're overreaching." },
    ]},
  }, [isAr]);

  const allQ = useMemo(() => Object.entries(faqData).flatMap(([catKey, cat]) =>
    cat.questions.map((q, idx) => ({ ...q, category: cat.title, catKey, id: `${catKey}-${idx}` }))
  ), [faqData]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return allQ;
    const q = searchQuery.toLowerCase();
    return allQ.filter(i => i.q.toLowerCase().includes(q) || i.a.toLowerCase().includes(q));
  }, [searchQuery, allQ]);

  // A search hides the rows that do not match. It never unmounts them, so
  // every answer stays in the page and an open row stays open.
  const visible = useMemo(() => new Set(filtered.map((q) => q.id)), [filtered]);
  const topics = useMemo(
    () =>
      Object.entries(faqData).map(([key, cat]) => ({
        key,
        title: cat.title,
        questions: cat.questions,
        art: TOPIC_ART[key],
        shown: cat.questions.some((_, idx) => visible.has(`${key}-${idx}`)),
      })),
    [faqData, visible],
  );
  // The stage follows the topic being read, or the first one still showing
  // when a search has hidden that topic.
  const firstShown = topics.findIndex((topic) => topic.shown);
  const anyShown = firstShown >= 0;
  const staged = topics[active]?.shown || !anyShown ? Math.min(active, topics.length - 1) : firstShown;
  const stagedTopic = topics[staged];

  // Enter in the search field brings the list into view; the filtering
  // itself happens as you type.
  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    document.getElementById("questions")?.scrollIntoView();
  };

  const contactLabel = isAr ? "تواصل معنا" : "Contact Us";
  const searchLabel = isAr ? "ابحث في الأسئلة..." : "Search questions...";
  // The rail is built once per language and kept out of the re-renders that
  // typing in the search field causes (its marker is a shared-layout element,
  // which is measured again every time it renders).
  const rail = useMemo(() => {
    const items: RailItem[] = [
      ...Object.entries(faqData).map(([key, cat]) => ({ id: key, label: cat.title })),
      { id: "start", label: contactLabel },
    ];
    return <SignalRail items={items} label={isAr ? "أقسام الصفحة" : "Page sections"} />;
  }, [faqData, contactLabel, isAr]);

  // Build FAQPage schema directly from the visible, locale-aware faqData so the
  // structured data always matches the rendered text and emits Arabic JSON-LD on /ar.
  const faqSchema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "inLanguage": isAr ? "ar" : "en",
    "mainEntity": Object.values(faqData).flatMap((cat) =>
      cat.questions.map((item) => ({
        "@type": "Question",
        "name": item.q,
        "acceptedAnswer": { "@type": "Answer", "text": item.a },
      }))
    ),
  }), [faqData, isAr]);

  return (
    <div className="relative isolate bg-canvas text-ink">
      <SEO pageKey="faq" path="/faq" schema={faqSchema} />
      {rail}

      <PageHero
        title={isAr ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
        lead={
          isAr
            ? "إجابات واضحة على أكثر الأسئلة التي نتلقاها. إذا لم تجد الإجابة التي تبحث عنها، يسعدنا مناقشة احتياجاتك مباشرة ومساعدتك في اختيار الحل الأنسب."
            : "Quick, clear answers to the most common questions about our services, pricing, process, and support."
        }
        image="/services/consulting.webp"
        imagePosition="50% 52%"
        foot={
          <nav aria-label={isAr ? "مواضيع الأسئلة" : "Question topics"} className="border-t border-rule pt-fib-13">
            <ul className="flex flex-wrap gap-x-fib-34">
              {topics.map((topic) => (
                <li key={topic.key}>
                  <a
                    href={`#${topic.key}`}
                    className="focus-ring group inline-flex min-h-11 items-center gap-fib-8 text-base font-semibold text-ink-2 hover:text-ink"
                  >
                    <span className="link-draw">{topic.title}</span>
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
      >
        <form role="search" onSubmit={onSearchSubmit} className="relative w-full max-w-[34rem]">
          <label htmlFor={searchId} className="sr-only">
            {searchLabel}
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3"
          />
          <input
            id={searchId}
            type="text"
            enterKeyHint="search"
            autoComplete="off"
            placeholder={searchLabel}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block min-h-[3.25rem] w-full rounded-xl border border-field-edge bg-canvas/75 pe-fib-55 ps-fib-55 text-base text-ink placeholder:text-ink-3 hover:border-ink-3 focus:border-signal"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={isAr ? "مسح البحث" : "Clear search"}
              className="focus-ring absolute end-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-ink-3 hover:text-ink"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>
          ) : null}
        </form>
      </PageHero>

      <PageSheet>
        {/* QUESTIONS: the stage holds while the topics scroll past it. */}
        <section
          id="questions"
          className="scroll-mt-fib-89 pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)] lg:pb-0 lg:pt-0"
        >
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            {/* The pin: a full-screen-tall column that sticks, with the stage
                centred in it. Narrow screens get a drawing inside each topic. */}
            <div className="hidden lg:col-span-5 lg:block">
              <div className="sticky top-0 flex h-[100svh] items-center">
                <PictureStage
                  pictures={topics.map((topic) => topic.art?.picture ?? "/services/consulting.webp")}
                  active={staged}
                  className="aspect-[1/1.272] max-h-[76.4svh] w-full"
                >
                  <div className="absolute inset-0 flex flex-col px-[9%] pb-fib-55 pt-[9%]">
                    <div className="min-h-0 flex-1">
                      {stagedTopic?.art ? (
                        <Schematic spec={stagedTopic.art.spec} flip={isAr} className="h-full w-full" />
                      ) : null}
                    </div>
                    <p aria-hidden className="t-title">
                      {stagedTopic?.title}
                    </p>
                  </div>
                </PictureStage>
              </div>
            </div>

            <div className="lg:col-span-8 lg:col-start-6 lg:py-[14.6svh]">
              {topics.map((topic, ti) => (
                <Topic
                  key={topic.key}
                  id={topic.key}
                  index={ti}
                  title={topic.title}
                  art={topic.art}
                  flip={isAr}
                  hidden={!topic.shown}
                  onActive={onActive}
                >
                  {topic.questions.map((item, idx) => {
                    const id = `${topic.key}-${idx}`;
                    return (
                      <div key={id} hidden={!visible.has(id)}>
                        <AccordionRow
                          question={item.q}
                          answer={item.a}
                          defaultOpen={ti === 0 && idx === 0}
                        />
                      </div>
                    );
                  })}
                </Topic>
              ))}

              <div role="status" aria-live="polite">
                {anyShown ? null : (
                  <div className="flex flex-col items-start gap-fib-21 py-fib-34">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rule-strong bg-paper-2/70 text-ink-3">
                      <SearchX aria-hidden className="h-6 w-6" strokeWidth={1.5} />
                    </span>
                    <p className="t-lead">{isAr ? "لم يتم العثور على نتائج." : "No results found."}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <ClosingBand
          title={isAr ? "لم تجد إجابة لسؤالك؟" : "Didn't Find Your Answer?"}
          text={
            isAr
              ? "إذا كان لديك استفسار لم يتم تناوله هنا، يسعدنا التحدث معك مباشرة والإجابة عن جميع أسئلتك، ومساعدتك في تحديد الحل الأنسب لاحتياجات شركتك."
              : "If you have a question that's not covered here, don't hesitate to reach out."
          }
        >
          <MagneticButton to="/contact">{contactLabel}</MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
