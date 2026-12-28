/**
 * Copy for /whatsapp-bot-saudi-arabia, both languages.
 *
 * Every statement about WhatsApp, Meta, Salla, Zid or Saudi law was read on the
 * official page linked next to it, in December 2026. Meta changes prices and
 * terms often: when you edit one of these answers, open its link first and
 * update `checkedOn`.
 */
import type { PageLink } from "../components/TextLink";

export const WHATSAPP_BOT_PATH = "/whatsapp-bot-saudi-arabia";

export interface WhatsappBotContent {
  seoTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  lead: string;
  cta: string;
  answer: { q: string; a: string };
  problem: { title: string; items: { title: string; desc: string }[] };
  tasks: {
    title: string;
    items: { title: string; desc: string }[];
    rulesTitle: string;
    rules: string[];
    rulesSource: PageLink;
  };
  examples: {
    title: string;
    tag: string;
    customer: string;
    bot: string;
    items: { title: string; message: string; reply: string; result: string }[];
  };
  comparison: {
    title: string;
    intro: string;
    aspect: string;
    colA: string;
    colB: string;
    rows: { aspect: string; a: string; b: string }[];
    noteTitle: string;
    note: string;
  };
  process: { title: string; intro: string; steps: { title: string; desc: string }[] };
  faq: { title: string; items: { q: string; a: string; links?: PageLink[] }[] };
  checkedOn: string;
  sourceLabel: string;
  related: { title: string; links: PageLink[] };
  contact: { title: string; desc: string; cta: string; emailLabel: string };
}

const META_DOCS = "https://developers.facebook.com/documentation/business-messaging/whatsapp";
const META_POLICY = "https://whatsappbusiness.com/policy/";
const META_TERMS = "https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform";
const SALLA_ORDERS = "https://docs.salla.dev/orders";
const ZID_ORDERS = "https://docs.zid.sa/orders-2535293m0";
const PDPL = "https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL";

const en: WhatsappBotContent = {
  seoTitle: "WhatsApp Bot for Businesses in Saudi Arabia | Raanzlr",
  metaDescription:
    "A WhatsApp bot that answers customers and records orders and bookings in your own system. When a ready-made platform is enough, and how the cost is worked out.",
  eyebrow: "WhatsApp Business in Saudi Arabia",
  h1: "WhatsApp Bot for Businesses in Saudi Arabia",
  lead: "A WhatsApp bot is software that answers your customers from your business number and records the order or booking in your own system. It suits small and mid-size businesses that take requests on WhatsApp and can no longer keep up by hand.",
  cta: "Get a free consultation",
  answer: {
    q: "What is a WhatsApp bot for business?",
    a: "A WhatsApp bot for business is software connected to Meta's WhatsApp Business Platform. It reads a customer's message, works out what they want and replies from the business number. It answers from information the business has approved and records the order or booking in its system. When a question is outside its limits, it passes the whole chat to a person.",
  },
  problem: {
    title: "What happens when the business grows and WhatsApp stays on one phone?",
    items: [
      {
        title: "An order gets lost between chats",
        desc: "The customer writes the order in the middle of a long thread. The employee is busy with another chat and only finds it when the customer asks again.",
      },
      {
        title: "Replies come late after working hours",
        desc: "Questions arrive in the evening and at the weekend. Someone who asks for a price at night reads the answer in the morning, and may have bought elsewhere by then.",
      },
      {
        title: "Several people share one number",
        desc: "Two employees quote two prices to the same customer, or each one assumes the other has already replied.",
      },
      {
        title: "Nobody can say who asked for what",
        desc: "The details stay on an employee's phone. When that person is away or leaves, the promised appointments go with them.",
      },
    ],
  },
  tasks: {
    title: "What does the bot do in the chat?",
    items: [
      {
        title: "Understands the message as written",
        desc: "It copes with short messages, spelling mistakes and an English word in the middle of an Arabic sentence. If something is missing, it asks one question.",
      },
      {
        title: "Records the order or booking",
        desc: "It collects the details you choose, such as item, quantity, branch and pickup time. Then it reads them back so the customer can confirm.",
      },
      {
        title: "Hands the chat to a person",
        desc: "The employee receives the full conversation with a short summary of the request. The bot stays silent until the employee has finished.",
      },
      {
        title: "Writes to the system you already use",
        desc: "The record goes to a Google sheet or your CRM, or to your Salla or Zid store where the platform's API allows it. Your team sees it in the place where they already work.",
      },
    ],
    rulesTitle: "Two WhatsApp rules that shape the design",
    rules: [
      "A business that automates its replies must give the customer a clear way to reach a person, such as a transfer inside the chat or a phone number. So the handover is a fixed part of every bot we build.",
      "The bot can reply freely for 24 hours after the customer's last message. After that, WhatsApp only delivers message templates approved in advance, and only to customers who agreed to be contacted.",
    ],
    rulesSource: { label: "WhatsApp Business Messaging Policy", href: META_POLICY },
  },
  examples: {
    title: "What does this look like in practice?",
    tag: "Illustrative example",
    customer: "Customer",
    bot: "Bot",
    items: [
      {
        title: "Online store",
        message: "Hello, when will order 482 arrive?",
        reply: "Hello. Your order left for delivery today. Is the address still the same?",
        result: "The bot reads the order status from the store. If the customer wants to change the address after shipping, the chat moves to the employee in charge of delivery.",
      },
      {
        title: "Clinic bookings",
        message: "I'd like a dental appointment on Sunday, late afternoon",
        reply: "On Sunday the North branch has 4:30 or 5:15. Which one suits you?",
        result: "The appointment is added to the clinic's schedule once the patient confirms. Any question about symptoms or treatment goes to reception.",
      },
      {
        title: "Maintenance or delivery company",
        message: "The AC isn't cooling, when can you come?",
        reply: "Which district are you in? And would tomorrow be better before noon or after?",
        result: "The bot opens a service request with the district and preferred time. The supervisor receives it and assigns a technician.",
      },
    ],
  },
  comparison: {
    title: "Ready-made platform or custom bot?",
    intro: "Both can work. The difference shows when the reply depends on information inside your own system.",
    aspect: "What to compare",
    colA: "Ready-made platform",
    colB: "Custom bot",
    rows: [
      {
        aspect: "Who it suits",
        a: "A team that wants a shared inbox and set replies, and has someone to configure them.",
        b: "A business with its own steps, or with a system the bot must read from and write to.",
      },
      {
        aspect: "Shape of the cost",
        a: "A monthly subscription that may rise with users or usage. Meta's message fees are extra.",
        b: "A project cost, then a monthly cost for hosting and the AI model. Meta's message fees are extra.",
      },
      {
        aspect: "Connection to your systems",
        a: "Ready integrations with well-known systems. A system that is not on the list may stay disconnected.",
        b: "A connection to any system with a documented API, including an internal one.",
      },
      {
        aspect: "Who owns the setup",
        a: "The flows live inside your account on the platform. If you change platform, you usually build them again.",
        b: "The WhatsApp account is registered to your business, and you receive the running bot with its documentation. The code stays with us, so changes to the bot go through Raanzlr.",
      },
      {
        aspect: "When it is the wrong choice",
        a: "When the answer depends on data in a system the platform does not support.",
        b: "When your questions are few and fixed, or when one employee keeps up without delay.",
      },
    ],
    noteTitle: "When is a subscription platform enough?",
    note: "If you need a shared inbox and replies to repeated questions, start with a subscription platform. It is quicker to start and costs less at the beginning. If one person answers every message on time, the free WhatsApp Business app is enough for now.",
  },
  process: {
    title: "How do we work on your bot?",
    intro: "All the work is remote, because Raanzlr has no office in Saudi Arabia. We give you a schedule after we know which systems have to be connected.",
    steps: [
      {
        title: "We read your chats",
        desc: "On a first call we go through a sample of conversations with customer details removed, and list the requests that repeat.",
      },
      {
        title: "We write the scope",
        desc: "You receive a document that states what the bot answers, what it passes to a person and which systems it connects to, with the price.",
      },
      {
        title: "We build and test with you",
        desc: "The bot runs on a test number first. Your team writes to it the way customers do, and we correct the answers before it goes on your number.",
      },
      {
        title: "We launch and hand over",
        desc: "We start with one type of request and review the chats where the bot got stuck, then add the next type. You receive the documentation and access to the accounts in your name.",
      },
    ],
  },
  faq: {
    title: "Questions business owners ask",
    items: [
      {
        q: "Do I need a new number?",
        a: "Not necessarily. Meta lets you connect a number that is already used in the WhatsApp Business app and keep the app on your phone. This is done through one of Meta's partners. If the number is on the regular WhatsApp app, its account there has to be deleted first. After the connection you can no longer send from broadcast lists in the app, so we check your number before any step.",
        links: [
          { label: "Meta: connecting a WhatsApp Business app number", href: `${META_DOCS}/embedded-signup/onboarding-business-app-users` },
          { label: "Meta: phone number rules", href: `${META_DOCS}/business-phone-numbers/phone-numbers` },
        ],
      },
      {
        q: "Does it understand Saudi dialect?",
        a: "Yes, including messages that mix Arabic and English. The harder part is the vocabulary of your own business, such as shortened product names and district names. We collect these words from your chats and test the bot on them. When it is not sure what the customer means, it asks and does not guess.",
      },
      {
        q: "What happens if it does not know the answer?",
        a: "It tells the customer that a person will take over, then passes on the whole chat. Outside working hours it records the question and says when to expect a reply. You also decide in advance which topics it never answers, such as complaints or refunds. Questions it could not answer appear in a list, and you approve the answers before it uses them.",
      },
      {
        q: "Does it connect to Salla, Zid or my current system?",
        a: "Yes, within what each platform's API allows. The Salla and Zid documentation covers reading and creating orders, reading abandoned carts and an instant notice when an order status changes. There are limits too: Zid states that the payment status cannot be changed through its API. For an internal system, we need an API or a regular data export.",
        links: [
          { label: "Salla: orders documentation", href: SALLA_ORDERS },
          { label: "Zid: orders documentation", href: ZID_ORDERS },
        ],
      },
      {
        q: "How is the cost worked out?",
        a: "There are two parts. The build cost depends on how many types of request the bot handles and how many systems it connects to. The monthly cost covers hosting and the AI model, plus the message fees that go to Meta. Since 1 October 2026 Meta also charges for replies to customers, after the first 1,000 free replies each month for each number. That is why we design the bot to answer in one clear message where several short ones would cost more.",
        links: [
          { label: "Meta: message pricing", href: `${META_DOCS}/pricing` },
          { label: "Our article: how much does AI automation cost?", href: "/insights/how-much-does-ai-automation-cost" },
        ],
      },
      {
        q: "Where is my customers' data stored?",
        a: "A message passes through four places: Meta, the bot's server, the AI model provider and your own system. Meta keeps messages for up to 30 days. It also offers storage in a chosen country, but in December 2026 that list includes the UAE and Bahrain and does not include Saudi Arabia. We agree on the server and the model provider with you in writing before we build. The Saudi Personal Data Protection Law counts names and contact numbers as personal data.",
        links: [
          { label: "Meta: storage and retention", href: `${META_DOCS}/data-privacy-and-security` },
          { label: "Meta: countries available for storage", href: `${META_DOCS}/local-storage` },
          { label: "Text of the Personal Data Protection Law (Arabic)", href: PDPL },
        ],
      },
      {
        q: "Does WhatsApp allow AI bots?",
        a: "Yes, when the bot serves your own customers. Since 15 January 2026 Meta's terms bar AI companies from offering a general assistant on WhatsApp, where the AI itself is the main service, with exceptions in certain countries. A bot that handles your store's orders or your clinic's appointments uses AI to serve your business. Meta makes the final decision on what falls under the ban. The same terms forbid using WhatsApp chats to train general AI models.",
        links: [
          { label: "Meta: WhatsApp Business Platform terms, section 4.7", href: META_TERMS },
          { label: "Meta: rules for AI providers", href: `${META_DOCS}/pricing/ai-providers` },
        ],
      },
    ],
  },
  checkedOn: "We checked these official pages in December 2026.",
  sourceLabel: "Read more:",
  related: {
    title: "Related pages",
    links: [
      { label: "AI agents on WhatsApp, websites and Instagram", href: "/services/ai-chatbots" },
      { label: "How we work with businesses in Saudi Arabia", href: "/markets/saudi-arabia" },
      { label: "Connecting CRM and business systems", href: "/services/crm-integration" },
      { label: "Workflow automation", href: "/services/workflow-automation" },
      { label: "Article: where Saudi businesses can start with AI automation", href: "/insights/ai-automation-saudi-arabia-businesses" },
      { label: "Raanzlr home page", href: "/" },
    ],
  },
  contact: {
    title: "Which question do your customers repeat most?",
    desc: "Tell us what it is and where you record your orders today. We will tell you whether you need a custom bot or a ready-made tool will do.",
    cta: "Contact us",
    emailLabel: "Or by email:",
  },
};

const ar: WhatsappBotContent = {
  seoTitle: "بوت واتساب للشركات في السعودية | Raanzlr",
  metaDescription:
    "بوت واتساب يرد على عملائك ويسجل الطلبات والمواعيد في نظامك. متى تكفيك منصة جاهزة، وكيف تُحسب التكلفة، وماذا تسمح به شروط Meta.",
  eyebrow: "واتساب للأعمال في السعودية",
  h1: "بوت واتساب للشركات في السعودية",
  lead: "بوت واتساب برنامج يرد على عملائك من رقم منشأتك، ويسجل الطلب أو الموعد في نظامك مباشرة. يناسب المنشآت الصغيرة والمتوسطة التي تصلها الطلبات على واتساب ولم يعد الرد اليدوي يكفيها.",
  cta: "احصل على استشارة مجانية",
  answer: {
    q: "ما هو بوت واتساب للشركات؟",
    a: "بوت واتساب للشركات برنامج متصل بمنصة واتساب للأعمال من Meta. يقرأ رسالة العميل ويفهم ما يطلبه، ثم يرد عليه من رقم المنشأة. يجيب من معلومات اعتمدتها المنشأة، ويسجل الطلب أو الموعد في نظامها. وإذا خرج السؤال عن حدوده، نقل المحادثة كاملة إلى موظف.",
  },
  problem: {
    title: "ماذا يحدث حين يكبر العمل ويبقى واتساب على جوال واحد؟",
    items: [
      {
        title: "طلب يضيع بين المحادثات",
        desc: "يكتب العميل طلبه وسط محادثة طويلة. ينشغل الموظف بمحادثة أخرى، ولا ينتبه إلى الطلب إلا حين يسأل عنه العميل مرة ثانية.",
      },
      {
        title: "رد متأخر بعد الدوام",
        desc: "تصل الأسئلة في المساء وفي الإجازة. من يسأل عن السعر ليلاً يقرأ الرد في الصباح، وقد يكون اشترى من متجر آخر.",
      },
      {
        title: "عدة موظفين على رقم واحد",
        desc: "يعطي موظفان سعرين مختلفين للعميل نفسه، أو يظن كل منهما أن زميله رد عليه.",
      },
      {
        title: "لا سجل لمن طلب ماذا",
        desc: "تبقى التفاصيل في جوال الموظف. وإذا غاب أو ترك العمل، غابت معه المواعيد التي اتفق عليها.",
      },
    ],
  },
  tasks: {
    title: "ماذا يفعل البوت داخل المحادثة؟",
    items: [
      {
        title: "يفهم الرسالة كما كتبها العميل",
        desc: "يتعامل مع الرسالة المختصرة والخطأ الإملائي والكلمة الإنجليزية وسط الجملة. وإذا نقصته معلومة، سأل عنها سؤالاً واحداً.",
      },
      {
        title: "يسجل الطلب أو الموعد",
        desc: "يجمع البيانات التي تحددها أنت، مثل الصنف والكمية والفرع ووقت الاستلام. ثم يعرضها على العميل ليؤكدها.",
      },
      {
        title: "يسلّم المحادثة لموظف",
        desc: "يستلم الموظف المحادثة كاملة مع ملخص قصير للطلب. ويتوقف البوت عن الرد حتى ينتهي الموظف.",
      },
      {
        title: "يكتب في النظام الذي تستخدمه",
        desc: "يضيف السجل إلى جدول Google أو نظام إدارة العملاء، أو إلى متجرك على سلة أو زد حين تسمح الواجهة البرمجية بذلك. يراه فريقك في المكان الذي يعمل فيه أصلاً.",
      },
    ],
    rulesTitle: "قاعدتان من واتساب تحددان التصميم",
    rules: [
      "على المنشأة التي تستخدم الردود الآلية أن تتيح للعميل طريقاً واضحاً للوصول إلى شخص، مثل التحويل داخل المحادثة أو رقم هاتف. لذلك التحويل إلى موظف جزء ثابت من كل بوت نبنيه.",
      "يرد البوت بحرية خلال ٢٤ ساعة من آخر رسالة للعميل. بعدها لا تصل إلا قوالب رسائل معتمدة مسبقاً، ولعملاء وافقوا على التواصل معهم.",
    ],
    rulesSource: { label: "سياسة المراسلة في واتساب للأعمال (بالإنجليزية)", href: META_POLICY },
  },
  examples: {
    title: "كيف يبدو ذلك في العمل اليومي؟",
    tag: "مثال توضيحي",
    customer: "العميل",
    bot: "البوت",
    items: [
      {
        title: "متجر إلكتروني",
        message: "السلام عليكم، متى يوصل طلبي رقم ٤٨٢؟",
        reply: "وعليكم السلام. طلبك خرج للتوصيل اليوم. هل العنوان نفسه؟",
        result: "يقرأ البوت حالة الطلب من المتجر. وإذا أراد العميل تغيير العنوان بعد الشحن، تنتقل المحادثة إلى الموظف المسؤول عن التوصيل.",
      },
      {
        title: "حجوزات عيادة",
        message: "أبغى موعد أسنان يوم الأحد بعد العصر",
        reply: "المتاح يوم الأحد في فرع الشمال ٤:٣٠ أو ٥:١٥. أي وقت يناسبك؟",
        result: "يُضاف الموعد إلى جدول العيادة بعد أن يؤكده المراجع. وأي سؤال عن الأعراض أو العلاج ينتقل إلى الاستقبال.",
      },
      {
        title: "شركة صيانة أو توصيل",
        message: "المكيف ما يبرد، متى تقدرون تجون؟",
        reply: "في أي حي أنت؟ وهل يناسبك غداً قبل الظهر أم بعده؟",
        result: "ينشئ البوت طلب صيانة فيه الحي والوقت المناسب. يصل الطلب إلى المشرف ليحدد الفني.",
      },
    ],
  },
  comparison: {
    title: "منصة جاهزة أم بوت مخصص؟",
    intro: "كلاهما قد ينجح. ويظهر الفرق حين يعتمد الرد على معلومة موجودة في نظامك.",
    aspect: "وجه المقارنة",
    colA: "منصة جاهزة",
    colB: "بوت مخصص",
    rows: [
      {
        aspect: "من يناسب",
        a: "فريق يريد صندوق محادثات مشتركاً وردوداً محددة، ولديه من يضبطها.",
        b: "منشأة لها خطوات خاصة بها، أو لديها نظام يجب أن يقرأ منه البوت ويكتب فيه.",
      },
      {
        aspect: "شكل التكلفة",
        a: "اشتراك شهري قد يزيد مع عدد المستخدمين أو حجم الاستخدام. رسوم رسائل Meta منفصلة.",
        b: "تكلفة مشروع، ثم تكلفة شهرية للاستضافة ونموذج الذكاء الاصطناعي. رسوم رسائل Meta منفصلة.",
      },
      {
        aspect: "الربط مع أنظمتك",
        a: "تكاملات جاهزة مع الأنظمة المعروفة. والنظام غير المدعوم قد يبقى دون ربط.",
        b: "ربط مع أي نظام له واجهة برمجية موثقة، حتى لو كان نظاماً داخلياً.",
      },
      {
        aspect: "من يملك الإعداد",
        a: "تبقى المسارات داخل حسابك في المنصة. وإذا غيّرت المنصة، تبنيها غالباً من جديد.",
        b: "حساب واتساب مسجل باسم منشأتك، وتستلم البوت جاهزاً للعمل مع توثيقه. ويبقى الكود لدينا، فأي تعديل على البوت يكون عن طريقنا.",
      },
      {
        aspect: "متى يكون خياراً خاطئاً",
        a: "حين يعتمد الجواب على بيانات في نظام لا تدعمه المنصة.",
        b: "حين تكون الأسئلة قليلة وثابتة، أو حين يرد موظف واحد على كل الرسائل دون تأخير.",
      },
    ],
    noteTitle: "متى تكفيك منصة الاشتراك؟",
    note: "إذا كان ما تحتاجه صندوق محادثات مشتركاً وردوداً على الأسئلة المتكررة، فابدأ بمنصة اشتراك. تشغيلها أسرع وتكلفة بدايتها أقل. وإذا كان موظف واحد يرد على كل الرسائل في وقتها، فتطبيق واتساب للأعمال المجاني يكفيك الآن.",
  },
  process: {
    title: "كيف نعمل على البوت معك؟",
    intro: "العمل كله عن بُعد، لأن Raanzlr لا تملك مكتباً في السعودية. ونعطيك جدولاً زمنياً بعد أن نعرف الأنظمة المطلوب ربطها.",
    steps: [
      {
        title: "نقرأ محادثاتك",
        desc: "في المكالمة الأولى نراجع معك عينة من المحادثات بعد حذف بيانات العملاء منها، ونحصر الطلبات التي تتكرر.",
      },
      {
        title: "نكتب نطاق العمل",
        desc: "يصلك مستند يوضح ما يجيب عنه البوت وما ينقله إلى موظف، ومعه الأنظمة التي يرتبط بها والسعر.",
      },
      {
        title: "نبني ونختبر معك",
        desc: "يعمل البوت أولاً على رقم اختبار. يكتب له فريقك كما يكتب العملاء، ونصحح الإجابات قبل نقله إلى رقمك.",
      },
      {
        title: "نشغّل البوت ونسلّمه",
        desc: "نبدأ بنوع واحد من الطلبات ونراجع المحادثات التي تعثر فيها البوت، ثم نضيف النوع التالي. وتستلم التوثيق وصلاحيات الحسابات المسجلة باسمك.",
      },
    ],
  },
  faq: {
    title: "أسئلة يطرحها أصحاب المنشآت",
    items: [
      {
        q: "هل أحتاج رقماً جديداً؟",
        a: "ليس بالضرورة. تسمح Meta بربط رقم مستخدم في تطبيق واتساب للأعمال مع بقاء التطبيق على جوالك، ويتم ذلك عبر أحد شركائها. أما الرقم المسجل في تطبيق واتساب العادي فيجب حذف حسابه منه أولاً. وبعد الربط لا يمكنك الإرسال من قوائم البث في التطبيق، لذلك نتحقق من وضع رقمك قبل أي خطوة.",
        links: [
          { label: "Meta: ربط رقم تطبيق واتساب للأعمال (بالإنجليزية)", href: `${META_DOCS}/embedded-signup/onboarding-business-app-users` },
          { label: "Meta: شروط أرقام الهاتف (بالإنجليزية)", href: `${META_DOCS}/business-phone-numbers/phone-numbers` },
        ],
      },
      {
        q: "هل يفهم اللهجة السعودية؟",
        a: "نعم، ويفهم الرسالة التي تخلط العربية بالإنجليزية. الأصعب هو كلمات منشأتك، مثل أسماء الأصناف المختصرة وأسماء الأحياء. نجمع هذه الكلمات من محادثاتك ونختبر البوت عليها. وإذا لم يتأكد من قصد العميل، سأله ولم يخمّن.",
      },
      {
        q: "ماذا يحدث إذا لم يعرف الجواب؟",
        a: "يخبر العميل بأن موظفاً سيتابع معه، ثم ينقل المحادثة كاملة. خارج الدوام يسجل السؤال ويخبر العميل متى يتوقع الرد. وتحدد أنت مسبقاً المواضيع التي لا يجيب عنها، مثل الشكاوى أو استرداد المبالغ. والأسئلة التي لم يعرفها تظهر في قائمة، فتعتمد إجاباتها قبل أن يستخدمها.",
      },
      {
        q: "هل يرتبط بسلة أو زد أو نظامي الحالي؟",
        a: "نعم، ضمن ما تتيحه الواجهة البرمجية لكل منصة. يشمل توثيق سلة وتوثيق زد قراءة الطلبات وإنشاءها، وقراءة السلات المتروكة، ووصول إشعار فوري عند تغيّر حالة الطلب. وهناك حدود أيضاً، فتوثيق زد يذكر أن حالة الدفع لا تتغير عبر الواجهة البرمجية. أما نظامك الداخلي فنحتاج معه إلى واجهة برمجية أو تصدير منتظم للبيانات.",
        links: [
          { label: "توثيق سلة: الطلبات (بالإنجليزية)", href: SALLA_ORDERS },
          { label: "توثيق زد: الطلبات (بالإنجليزية)", href: ZID_ORDERS },
        ],
      },
      {
        q: "كيف تُحسب التكلفة؟",
        a: "التكلفة جزآن. تكلفة البناء تعتمد على عدد أنواع الطلبات وعدد الأنظمة المطلوب ربطها. والتكلفة الشهرية تشمل الاستضافة ونموذج الذكاء الاصطناعي، ومعها رسوم الرسائل التي تذهب إلى Meta. ومنذ ١ أكتوبر ٢٠٢٦ تحسب Meta رسوماً على الردود أيضاً، بعد أول ١٠٠٠ رد مجاني في الشهر لكل رقم. لذلك نصمم البوت ليجيب في رسالة واحدة واضحة، لأن الرسائل القصيرة المتتابعة تكلف أكثر.",
        links: [
          { label: "Meta: أسعار الرسائل (بالإنجليزية)", href: `${META_DOCS}/pricing` },
          { label: "مقالنا: كم تكلّف الأتمتة بالذكاء الاصطناعي؟", href: "/insights/how-much-does-ai-automation-cost" },
        ],
      },
      {
        q: "أين تُحفظ بيانات عملائي؟",
        a: "تمر الرسالة بأربعة أماكن: Meta وخادم البوت ومزود نموذج الذكاء الاصطناعي ونظامك. تحتفظ Meta بالرسائل ٣٠ يوماً كحد أقصى. وتتيح أيضاً حفظ الرسائل في دولة محددة، لكن القائمة في ديسمبر ٢٠٢٦ تضم الإمارات والبحرين ولا تضم السعودية. نتفق معك كتابةً على مكان الخادم ومزود النموذج قبل البناء. ويعدّ نظام حماية البيانات الشخصية في السعودية الاسم وأرقام التواصل بيانات شخصية.",
        links: [
          { label: "Meta: حفظ الرسائل ومدته (بالإنجليزية)", href: `${META_DOCS}/data-privacy-and-security` },
          { label: "Meta: الدول المتاحة للحفظ (بالإنجليزية)", href: `${META_DOCS}/local-storage` },
          { label: "نص نظام حماية البيانات الشخصية", href: PDPL },
        ],
      },
      {
        q: "هل تسمح واتساب ببوتات الذكاء الاصطناعي؟",
        a: "نعم، إذا كان البوت يخدم عملاء منشأتك. منذ ١٥ يناير ٢٠٢٦ تمنع شروط Meta شركات الذكاء الاصطناعي من تقديم مساعد عام على واتساب يكون الذكاء الاصطناعي نفسه هو الخدمة الأساسية فيه، مع استثناءات في دول محددة. أما البوت الذي يتابع طلبات متجرك أو مواعيد عيادتك فيستخدم الذكاء الاصطناعي لخدمة نشاطك. والقرار النهائي في ما يشمله المنع يعود إلى Meta. وتمنع الشروط نفسها استخدام محادثات واتساب لتدريب نماذج ذكاء اصطناعي عامة.",
        links: [
          { label: "Meta: شروط منصة واتساب للأعمال، البند 4.7 (بالإنجليزية)", href: META_TERMS },
          { label: "Meta: قواعد مزودي الذكاء الاصطناعي (بالإنجليزية)", href: `${META_DOCS}/pricing/ai-providers` },
        ],
      },
    ],
  },
  checkedOn: "راجعنا هذه الصفحات الرسمية في ديسمبر ٢٠٢٦.",
  sourceLabel: "للمزيد:",
  related: {
    title: "صفحات مرتبطة",
    links: [
      { label: "وكلاء الذكاء الاصطناعي على واتساب والموقع وإنستغرام", href: "/services/ai-chatbots" },
      { label: "كيف نعمل مع المنشآت في السعودية", href: "/markets/saudi-arabia" },
      { label: "ربط نظام إدارة العملاء بأنظمتك", href: "/services/crm-integration" },
      { label: "أتمتة سير العمل", href: "/services/workflow-automation" },
      { label: "مقال: أتمتة الأعمال بالذكاء الاصطناعي في السعودية", href: "/insights/ai-automation-saudi-arabia-businesses" },
      { label: "الصفحة الرئيسية لموقع رانزلر", href: "/" },
    ],
  },
  contact: {
    title: "ما أكثر سؤال يكرره عملاؤك؟",
    desc: "أخبرنا به وأين تسجل طلباتك اليوم. سنخبرك هل تحتاج إلى بوت مخصص أم تكفيك أداة جاهزة.",
    cta: "تواصل معنا",
    emailLabel: "أو عبر البريد:",
  },
};

export const WHATSAPP_BOT: Record<"en" | "ar", WhatsappBotContent> = { en, ar };
