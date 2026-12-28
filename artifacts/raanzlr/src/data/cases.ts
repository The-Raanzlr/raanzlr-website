/**
 * Illustrative solution scenarios. None of them is a client project, so
 * `metrics` holds scope facts of the example only (how many sources, languages
 * or systems it covers). Never add results, percentages, ratings or timings.
 */
export const CASES = [
  {
    slug: "gcc-real-estate-lead-automation",
    date: "2025-03-15",
    tag: { en: "Workflow Automation", ar: "أتمتة سير العمل" },
    title: { en: "Unifying 8 Lead Sources Into One Platform", ar: "كيف يمكن لأتمتة سير العمل أن توحد ٨ مصادر للعملاء في منصة واحدة؟" },
    desc: { en: "Illustrative scenario: leads from 8 channels pass through one n8n workflow that merges duplicates, checks each record, sorts it with AI and assigns it.", ar: "سيناريو توضيحي: يمر العملاء المحتملون من ٨ قنوات عبر سير عمل واحد في n8n يدمج المكرر ويتحقق من البيانات، ثم يصنف كل عميل ويحوله إلى المستشار المناسب." },
    challenge: {
      en: "Imagine a real estate development company receiving potential leads from multiple sources such as the website, WhatsApp, social media ads, property portals, and campaign forms. Often, the variety of data sources leads to duplicate records, delayed follow-ups, and difficulty distributing leads to sales teams appropriately, affecting response speed and deal closure opportunities.",
      ar: "تخيل شركة تطوير عقاري تستقبل العملاء المحتملين من مصادر متعددة مثل الموقع الإلكتروني، وواتساب، وإعلانات منصات التواصل الاجتماعي، وبوابات العقارات، ونماذج الحملات التسويقية. في كثير من الأحيان يؤدي اختلاف مصادر البيانات إلى تكرار السجلات، وتأخر المتابعة، وصعوبة توزيع العملاء على فرق المبيعات بالشكل المناسب، مما يؤثر على سرعة الاستجابة وفرص إتمام الصفقات.",
    },
    solution: {
      en: "An intelligent workflow can be built using automation tools like n8n to connect all lead sources in one central point. After receiving data, it's unified, validated for completeness, then AI is used to classify leads according to specific criteria such as property type, budget, or location, before routing each lead automatically to the most suitable consultant or team. The system can also be integrated with WhatsApp, website forms, ad platforms, and CRM systems, so all operations are done automatically without the need for manual data entry.",
      ar: "يمكن بناء سير عمل ذكي يعتمد على أدوات الأتمتة مثل n8n لربط جميع مصادر العملاء في نقطة مركزية واحدة. بعد استقبال البيانات، يتم توحيدها، والتحقق من اكتمالها، ثم استخدام الذكاء الاصطناعي لتصنيف العملاء وفق معايير محددة مثل نوع العقار أو الميزانية أو الموقع، قبل توجيه كل عميل تلقائياً إلى المستشار أو الفريق الأنسب. كما يمكن ربط النظام مع واتساب، ونماذج الموقع، ومنصات الإعلانات، وأنظمة CRM، بحيث تتم جميع العمليات بشكل آلي دون الحاجة إلى إدخال البيانات يدوياً.",
    },
    metrics: [
      { label: { en: "Lead sources in the example", ar: "مصادر العملاء في المثال" }, value: "8" },
      { label: { en: "Steps before a lead is assigned", ar: "خطوات قبل تعيين العميل" }, value: "4" },
      { label: { en: "Sorting criteria: type, budget, location", ar: "معايير الفرز: النوع والميزانية والموقع" }, value: "3" },
    ],
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80",
    industry: { en: "Real Estate & Development", ar: "العقارات والتطوير العقاري" },
  },
  {
    slug: "uae-retail-whatsapp-ai-agent",
    date: "2025-02-20",
    tag: { en: "AI Chatbot", ar: "روبوت محادثة AI" },
    title: { en: "A WhatsApp AI Agent for High Inquiry Volume", ar: "كيف يمكن لوكيل ذكاء اصطناعي عبر واتساب إدارة آلاف استفسارات العملاء شهرياً؟" },
    desc: { en: "Illustrative scenario: a WhatsApp AI agent answers product, order and returns questions in three languages, and hands over to a person when a case needs one.", ar: "سيناريو توضيحي: وكيل ذكاء اصطناعي على واتساب يجيب بثلاث لغات عن المنتجات وحالة الطلب والاسترجاع، ويحول المحادثة إلى موظف حين تحتاج الحالة إلى ذلك." },
    challenge: {
      en: "Imagine a retail store receiving thousands of messages monthly via WhatsApp and various communication channels. Often a large percentage of these inquiries are repetitive, such as inquiries about products, prices, order status, and exchange and return policies, which increases pressure on customer service teams and leads to delayed responses during peak times.",
      ar: "تخيل متجراً للتجزئة يستقبل آلاف الرسائل شهرياً عبر واتساب وقنوات التواصل المختلفة. غالباً ما تكون نسبة كبيرة من هذه الاستفسارات متكررة، مثل الاستعلام عن المنتجات، والأسعار، وحالة الطلبات، وسياسة الاستبدال والاسترجاع، مما يزيد الضغط على فرق خدمة العملاء ويؤدي إلى تأخر الاستجابة خلال أوقات الذروة.",
    },
    solution: {
      en: "An AI agent can be developed to work via WhatsApp to handle repetitive questions, search product catalogs, verify order status, and answer shipping and return policies, with the ability to support multiple languages depending on customer nature. The system can also automatically transfer the conversation to a customer service employee when the case requires human intervention or when there are complex inquiries that need direct follow-up.",
      ar: "يمكن تطوير وكيل ذكاء اصطناعي يعمل عبر واتساب ليتولى الرد على الأسئلة المتكررة، والبحث في كتالوج المنتجات، والتحقق من حالة الطلبات، والإجابة عن سياسات الشحن والاسترجاع، مع إمكانية دعم عدة لغات حسب طبيعة العملاء. كما يمكن للنظام تحويل المحادثة تلقائياً إلى أحد موظفي خدمة العملاء عندما تتطلب الحالة تدخلاً بشرياً أو عند وجود استفسارات معقدة تحتاج إلى متابعة مباشرة.",
    },
    metrics: [
      { label: { en: "Channel: WhatsApp", ar: "قنوات التواصل: واتساب" }, value: "1" },
      { label: { en: "Question types covered", ar: "أنواع الأسئلة" }, value: "4" },
      { label: { en: "Conversation languages", ar: "لغات المحادثة" }, value: "3" },
    ],
    image: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=1200&q=80",
    industry: { en: "Retail & E-Commerce", ar: "التجزئة والتجارة الإلكترونية" },
  },
  {
    slug: "saudi-fintech-saas-dashboard",
    date: "2025-01-10",
    tag: { en: "Web Platform", ar: "منصة ويب" },
    title: { en: "A Bilingual Fintech Platform With Six Integrations", ar: "كيف تُبنى منصة تقنية مالية ثنائية اللغة بستة تكاملات خارجية؟" },
    desc: { en: "Illustrative scenario: how we would plan an Arabic and English fintech platform with user permissions, live dashboards and six external integrations.", ar: "سيناريو توضيحي: كيف نخطط لمنصة تقنية مالية بالعربية والإنجليزية، بصلاحيات للمستخدمين ولوحات تعرض البيانات مباشرة وستة تكاملات خارجية." },
    challenge: {
      en: "Imagine a startup in the fintech sector that started with an initial version of its product that doesn't meet growth and expansion requirements. With increasing user numbers and the need for advanced features, it becomes necessary to build a more stable platform that supports multiple languages, provides high performance, and offers a professional user experience.",
      ar: "تخيل شركة ناشئة في قطاع التقنية المالية بدأت بنسخة أولية من منتجها لا تلبي متطلبات النمو والتوسع. ومع زيادة عدد المستخدمين والحاجة إلى ميزات متقدمة، يصبح من الضروري بناء منصة أكثر استقراراً، تدعم أكثر من لغة، وتوفر أداءً عالياً وتجربة استخدام احترافية.",
    },
    solution: {
      en: "A modern web platform can be developed using advanced technologies supporting Arabic and English, with a scalable architecture, flexible user permissions management, and interactive dashboards displaying data in real-time. The platform can also be integrated with payment systems, financial services, analytics tools, and various APIs, enabling seamless data exchange and supporting future platform growth.",
      ar: "يمكن تطوير منصة ويب حديثة باستخدام تقنيات متقدمة تدعم اللغتين العربية والإنجليزية، مع بنية قابلة للتوسع، وإدارة مرنة لصلاحيات المستخدمين، ولوحات تحكم تفاعلية تعرض البيانات بصورة مباشرة. كما يمكن دمج المنصة مع أنظمة الدفع، والخدمات المالية، وأدوات التحليلات، وواجهات برمجة التطبيقات المختلفة، بما يتيح تبادل البيانات بسلاسة ويدعم نمو المنصة مستقبلاً.",
    },
    metrics: [
      { label: { en: "Interface languages", ar: "لغات الواجهة" }, value: "2" },
      { label: { en: "External integrations", ar: "تكاملات خارجية" }, value: "6" },
    ],
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    industry: { en: "Fintech", ar: "التقنية المالية (FinTech)" },
  },
  {
    slug: "kuwait-legal-rag-system",
    date: "2024-12-05",
    tag: { en: "Custom AI", ar: "ذكاء اصطناعي مخصص" },
    title: { en: "AI Search Across Arabic Legal Documents", ar: "كيف يمكن للذكاء الاصطناعي تسريع البحث في الوثائق القانونية العربية؟" },
    desc: { en: "Illustrative scenario: a retrieval system over Arabic legal documents, so a team can search case files by meaning and see the source of each answer.", ar: "سيناريو توضيحي: نظام بحث في الوثائق القانونية العربية يفهم معنى السؤال، ويعرض مع كل إجابة المصدر الذي استند إليه." },
    challenge: {
      en: "Imagine a law firm or legal department that owns thousands of contracts, rulings, regulations, and scanned documents, and the team must manually search through them to extract information or legal precedents. As the archive grows, accessing information becomes slower and consumes significant time from lawyers and legal researchers.",
      ar: "تخيل مكتب محاماة أو إدارة قانونية تمتلك آلاف العقود، والأحكام، واللوائح، والوثائق الممسوحة ضوئياً، ويضطر فريق العمل إلى البحث اليدوي داخلها لاستخراج المعلومات أو السوابق القانونية. ومع ازدياد حجم الأرشيف، تصبح عملية الوصول إلى المعلومات أكثر بطئاً وتستهلك وقتاً كبيراً من المحامين والباحثين القانونيين.",
    },
    solution: {
      en: "An intelligent legal search platform can be developed based on AI to process Arabic and English documents, convert scanned files into searchable text, and then index them within a smart knowledge base. Users can then ask questions in natural language, and the system searches the documents, extracts relevant articles or clauses, and displays the references and sources it relied on in the answer, speeding up access to information and facilitating legal document review.",
      ar: "يمكن تطوير منصة بحث قانوني ذكية تعتمد على الذكاء الاصطناعي لمعالجة الوثائق العربية والإنجليزية، وتحويل الملفات الممسوحة ضوئياً إلى نصوص قابلة للبحث، ثم فهرستها داخل قاعدة معرفة ذكية. بعد ذلك يستطيع المستخدم طرح الأسئلة باللغة الطبيعية، ليقوم النظام بالبحث داخل الوثائق، واستخراج المواد أو البنود ذات الصلة، مع إظهار المراجع والمصادر التي استند إليها في الإجابة، مما يسرّع الوصول إلى المعلومات ويُسهّل مراجعة الوثائق القانونية.",
    },
    metrics: [
      { label: { en: "Document languages", ar: "لغات الوثائق" }, value: "2" },
      { label: { en: "Document types in the archive", ar: "أنواع الوثائق في الأرشيف" }, value: "4" },
    ],
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
    industry: { en: "Legal Services & Law Firms", ar: "الخدمات القانونية ومكاتب المحاماة" },
  },
  {
    slug: "turkish-manufacturing-crm-erp-bridge",
    date: "2024-11-18",
    tag: { en: "Systems Integration", ar: "تكامل الأنظمة" },
    title: { en: "Bridging SAP and Salesforce to Kill Manual Reports", ar: "كيف يمكن لربط SAP مع Salesforce أن يلغي التقارير اليدوية المتكررة؟" },
    desc: { en: "Illustrative scenario: an integration layer between SAP and Salesforce, so production and sales data match without repeated manual reports.", ar: "سيناريو توضيحي: طبقة تكامل بين SAP وSalesforce تطابق بيانات الإنتاج والمبيعات، فلا يعيد الموظفون إعداد التقارير يدوياً." },
    challenge: {
      en: "Imagine a manufacturing company that relies on more than one system to manage operations, where one platform is used for sales management and another for resource and operations management, with no direct integration between them. In this case, employees must manually transfer data and prepare matching reports periodically, increasing the likelihood of errors and consuming significant time from work teams.",
      ar: "تخيل شركة تصنيع تعتمد على أكثر من نظام لإدارة العمليات، حيث تُستخدم منصة لإدارة المبيعات وأخرى لإدارة الموارد والتشغيل، دون وجود تكامل مباشر بينهما. في هذه الحالة، يضطر الموظفون إلى نقل البيانات يدوياً، وإعداد تقارير مطابقة بشكل دوري، مما يزيد من احتمالية الأخطاء ويستهلك وقتاً كبيراً من فرق العمل.",
    },
    solution: {
      en: "An integration layer can be created to connect different business systems such as ERP and CRM systems, so that data is exchanged automatically and in real-time without the need to enter it more than once. The system can also monitor data changes, synchronize information between systems, and manage conflict cases, while providing tools to monitor integration operations and alert when any problem occurs, ensuring business continuity and data accuracy.",
      ar: "يمكن إنشاء طبقة تكامل تربط بين أنظمة الأعمال المختلفة مثل أنظمة ERP وCRM، بحيث يتم تبادل البيانات بشكل تلقائي وفي الوقت الفعلي دون الحاجة إلى إدخالها أكثر من مرة. كما يمكن للنظام مراقبة التغييرات في البيانات، ومزامنة المعلومات بين الأنظمة، وإدارة حالات التعارض، مع توفير أدوات لمراقبة عمليات التكامل والتنبيه عند حدوث أي مشكلة، بما يضمن استمرارية العمل ودقة البيانات.",
    },
    metrics: [
      { label: { en: "Systems connected: ERP and CRM", ar: "الأنظمة المرتبطة: ERP وCRM" }, value: "2" },
      { label: { en: "Business units in the example", ar: "وحدات الأعمال في المثال" }, value: "4" },
    ],
    image: "https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?auto=format&fit=crop&w=1200&q=80",
    industry: { en: "Manufacturing & Industry", ar: "التصنيع والصناعة" },
  },
  {
    slug: "qatar-healthcare-patient-app",
    date: "2024-10-25",
    tag: { en: "Mobile App", ar: "تطبيق موبايل" },
    title: { en: "A Patient App for Appointments and Records", ar: "كيف يمكن لتطبيق ذكي للرعاية الصحية تحسين تجربة المرضى وإدارة المواعيد؟" },
    desc: { en: "Illustrative scenario: a patient app in Arabic and English for booking and changing appointments, receiving reminders and reaching the clinic.", ar: "سيناريو توضيحي: تطبيق للمرضى بالعربية والإنجليزية لحجز الموعد وتعديله، مع تذكيرات تلقائية وتواصل مع العيادة." },
    challenge: {
      en: "Imagine a network of clinics or medical centers that rely on phone booking and manual procedures to manage appointments, leading to high no-show rates, delayed appointment confirmations, and increased pressure on reception staff and customer service.",
      ar: "تخيل شبكة من العيادات أو المراكز الطبية تعتمد على الحجز الهاتفي وإجراءات يدوية لإدارة المواعيد، مما يؤدي إلى ارتفاع معدلات عدم الحضور، وتأخر تأكيد المواعيد، وزيادة الضغط على موظفي الاستقبال وخدمة العملاء.",
    },
    solution: {
      en: "A dedicated healthcare app can be developed that allows patients to easily book and manage appointments, with support for both Arabic and English, automatic reminders, and the ability to communicate with service providers through an easy and secure user interface. The app can also be integrated with hospital management systems or electronic medical records, and add smart features such as suggesting suitable appointments, answering frequently asked questions, and directing patients to appropriate services according to their needs.",
      ar: "يمكن تطوير تطبيق مخصص للرعاية الصحية يتيح للمرضى حجز المواعيد وإدارتها بسهولة، مع دعم اللغتين العربية والإنجليزية، وإرسال تذكيرات تلقائية، وإتاحة التواصل مع مقدمي الخدمة عبر واجهة استخدام سهلة وآمنة. كما يمكن دمج التطبيق مع أنظمة إدارة المستشفيات أو السجلات الطبية الإلكترونية، وإضافة ميزات ذكية مثل اقتراح المواعيد المناسبة، والإجابة عن الأسئلة الشائعة، وتوجيه المرضى إلى الخدمات المناسبة وفق احتياجاتهم.",
    },
    metrics: [
      { label: { en: "App languages", ar: "لغات التطبيق" }, value: "2" },
      { label: { en: "Core functions for the patient", ar: "الوظائف الأساسية للمريض" }, value: "4" },
    ],
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
    industry: { en: "Healthcare", ar: "الرعاية الصحية" },
  },
];
