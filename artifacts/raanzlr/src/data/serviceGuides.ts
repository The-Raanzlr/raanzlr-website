/**
 * Page copy for the services that have a full guide instead of the standard
 * service layout: AI video dubbing, web development and CRM integration.
 *
 * Rules for editing:
 * - Statements about YouTube, ElevenLabs, Odoo, Salesforce, Zoho, HubSpot,
 *   Salla, Zid and Google were read on the official page linked next to them,
 *   in December 2026. Open the link before you change one, then update
 *   `GUIDE_LABELS.checkedOn`.
 * - No prices, durations or results. What affects them is described instead.
 * - English and Arabic keep the same structure, item for item.
 */
import type { PageLink } from "../components/TextLink";

interface Titled {
  title: string;
  desc: string;
}

export interface ServiceGuide {
  /** `<title>`, when it should differ from the service title used as the H1. */
  seoTitle: string;
  metaDescription: string;
  /** Two sentences: what it is and who it suits, then what sets time and cost. */
  lead: string;
  options: {
    title: string;
    columns: [string, string, string];
    rows: { name: string; enough: string; notEnough: string }[];
    note?: { text: string; link: PageLink };
  };
  /** Conditions set by other systems, each with its official page. */
  systems?: {
    title: string;
    intro: string;
    columns: [string, string, string];
    rows: { name: string; condition: string; source: PageLink }[];
  };
  steps: { title: string; intro: string; items: (Titled & { source?: PageLink })[] };
  factors: { title: string; items: Titled[] };
  exchange: { needTitle: string; need: string[]; getTitle: string; get: string[] };
  faq: { title: string; items: { q: string; a: string; links?: PageLink[] }[] };
  cta: Titled;
}

const YT_AUTO_DUB = "https://support.google.com/youtube/answer/15569972";
const YT_AUDIO_TRACKS = "https://support.google.com/youtube/answer/13338784";
const ELEVEN_DUBBING = "https://elevenlabs.io/docs/overview/capabilities/dubbing";
const WEB_VITALS = "https://web.dev/articles/vitals";
const GOOGLE_JS = "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics";
const GOOGLE_LANGUAGES = "https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites";
const GOOGLE_MOVE = "https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes";
const ODOO_API = "https://www.odoo.com/documentation/20.0/developer/reference/external_api.html";
const SALESFORCE_API = "https://developer.salesforce.com/docs/platform/api-rest/guide/intro-rest-compatible-editions.html";
const ZOHO_LIMITS = "https://www.zoho.com/crm/developer/docs/api/v8/api-limits.html";
const HUBSPOT_LIMITS = "https://developers.hubspot.com/docs/developer-tooling/platform/usage-guidelines";
const SALLA_DOCS = "https://docs.salla.dev/421119m0";
const ZID_DOCS = "https://docs.zid.sa/";
const PDPL = "https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL";

export const GUIDE_LABELS = {
  en: {
    checkedOn: "We checked the official pages linked here in December 2026.",
    sourceLabel: "Read more:",
  },
  ar: {
    checkedOn: "راجعنا الصفحات الرسمية المذكورة هنا في ديسمبر ٢٠٢٦.",
    sourceLabel: "للمزيد:",
  },
};

/* ------------------------------------------------------------- English */

const en: Record<string, ServiceGuide> = {
  "ai-video-dubbing": {
    seoTitle: "AI Video Dubbing Services for Businesses | Raanzlr",
    metaDescription:
      "How AI video dubbing works, what changes its time and cost, and when subtitles or YouTube's automatic dubbing are enough for your business.",
    lead:
      "AI video dubbing replaces the speech in a video you already have with a voice in another language, for businesses whose customers or staff do not speak the original one. Time and cost depend on the length of the video, the number of speakers and languages, and how much of the script a person reviews.",
    options: {
      title: "Do you need a dubbing service at all?",
      columns: ["Option", "When it is enough", "When it is not"],
      rows: [
        {
          name: "Subtitles only",
          enough: "Interviews, and clips people watch with the sound off. This is the cheapest option and it keeps the original voice.",
          notEnough: "When the viewer has to follow the screen while listening, such as equipment training or a software walkthrough.",
        },
        {
          name: "YouTube's automatic dubbing",
          enough: "Your videos are on YouTube and you need Arabic into English, or English into Arabic. It is on by default for eligible channels.",
          notEnough: "When an Arabic video has to go into a language other than English, or you publish outside YouTube. YouTube itself warns of possible errors with dialects and proper names.",
        },
        {
          name: "AI dubbing with human review",
          enough: "Training and advertising videos that you publish in several places and where the names must be right.",
          notEnough: "Drama and comedy, where the value is in the acting.",
        },
        {
          name: "Voice actors in a studio",
          enough: "Films and campaigns that depend on the performance.",
          notEnough: "Content that changes often, because every edit needs a new recording session.",
        },
      ],
      note: {
        text: "Languages and limits of the YouTube feature:",
        link: { label: "YouTube Help: automatic dubbing", href: YT_AUTO_DUB },
      },
    },
    steps: {
      title: "How we dub a video",
      intro: "All of it is done online. You send files and approve text; there is no recording session to attend.",
      items: [
        {
          title: "We test a short clip",
          desc: "You send the original file or a link. We dub a short part of it, so you can judge the voice before we agree on the rest.",
        },
        {
          title: "We settle the text first",
          desc: "We transcribe and translate the speech, and agree with you how product and people's names are said. We generate the voice only after you approve the script.",
        },
        {
          title: "We fit the translation to the timing",
          desc: "Arabic and English sentences differ in length. We reword a line until it ends when the speaker does, instead of speeding up the voice.",
        },
        {
          title: "We generate the voice and mix it",
          desc: "The new voice goes over your original music and sound effects. We use the speaker's own voice only with that person's written consent.",
        },
        {
          title: "We put the sound on your original file",
          desc: "A dubbing tool can export the video at a lower resolution than yours. So we take only the audio from it and place it on your file, and the picture stays as it was.",
          source: { label: "ElevenLabs: output quality", href: ELEVEN_DUBBING },
        },
      ],
    },
    factors: {
      title: "What changes the time and cost",
      items: [
        {
          title: "How clean the original sound is",
          desc: "A clean voice shortens the work. Noise, or music that is loud under the speech, has to be separated first. If you have the editing project with separate tracks, send that.",
        },
        {
          title: "Speakers and languages",
          desc: "Each speaker needs a voice. Each language needs its own script and its own review.",
        },
        {
          title: "Lip sync",
          desc: "It is worth paying for when the speaker's face fills the frame. For screen recordings and product shots we leave it out.",
        },
        {
          title: "Review",
          desc: "Prices and safety instructions are checked by a person who knows both languages. The longest wait is often script approval on your side.",
        },
      ],
    },
    exchange: {
      needTitle: "What we need from you",
      need: [
        "The original video file in the best quality you have",
        "Separate voice and music tracks, if you still have them",
        "A list of product names and terms",
        "Written consent from anyone whose voice will be copied",
      ],
      getTitle: "What you receive",
      get: [
        "The dubbed video, ready to publish",
        "The dubbed audio as a separate file",
        "The script in both languages",
        "Caption files in SRT or VTT format",
      ],
    },
    faq: {
      title: "What buyers ask before dubbing a video",
      items: [
        {
          q: "Can you dub into Saudi or Gulf Arabic?",
          a: "Modern Standard Arabic is the safest choice for training and product videos. A dialect depends on the voices available. ElevenLabs, one of the tools we use, lists Arabic and an Egyptian option for dubbing, and no Gulf option. If you want a Gulf voice, we adapt the script and test it on a sample. If it does not sound natural, we will tell you to use a voice actor.",
          links: [{ label: "ElevenLabs: dubbing languages and dialects", href: ELEVEN_DUBBING }],
        },
        {
          q: "Can the dub keep the speaker's own voice?",
          a: "Yes, if the speaker agrees in writing. The copy keeps the general character of the voice, and how close it gets depends on the language and the quality of the recording. You hear it on the sample. Without consent we use a ready-made voice.",
        },
        {
          q: "Can I add the dub to the same YouTube video?",
          a: "Yes, if your channel has access to YouTube's advanced features. YouTube lets you add audio tracks in other languages to one video, including videos you have already published. Viewers hear the track that matches their language, so you do not need a second channel.",
          links: [{ label: "YouTube Help: multi-language audio", href: YT_AUDIO_TRACKS }],
        },
        {
          q: "What if I change the video later?",
          a: "Keep the approved script we give you. We voice only the lines that changed and place them on the new cut, so you do not pay to dub the whole video again.",
        },
        {
          q: "Do I need permission to dub a video?",
          a: "You need the rights to the footage, the music and the voices in it. If an agency or a production company made the video, check that your contract covers versions in other languages.",
        },
        {
          q: "How much does it cost, and how long does it take?",
          a: "We give you a price and a delivery date after we see the video and you approve the sample. Both follow from the four points above. To spend less, start with one language and the videos people watch most.",
        },
      ],
    },
    cta: {
      title: "Send us a link to one video",
      desc: "Tell us the language you need. We will tell you whether dubbing is worth its cost or subtitles are enough.",
    },
  },

  "web-development": {
    seoTitle: "Custom Web Development & Web Applications | Raanzlr",
    metaDescription:
      "What custom web development covers, when Salla, Zid or a template is enough, and what changes the time and cost. Arabic and English, delivered remotely.",
    lead:
      "Custom web development means building a website or web system around the way your business works, for companies that a template or store platform no longer fits. Time and cost depend on the number of different page layouts, the systems it connects to, the number of languages, and whether your content is ready.",
    options: {
      title: "Do you need a custom build?",
      columns: ["Option", "When it is enough", "When it is not"],
      rows: [
        {
          name: "Store platform such as Salla or Zid",
          enough: "You sell products at fixed prices, and the platform covers payment and shipping the way you need. You start faster and spend less.",
          notEnough: "When your ordering steps do not fit the platform, such as a separate quote or an approval for each customer.",
        },
        {
          name: "Template site",
          enough: "A few pages that introduce the business and rarely change.",
          notEnough: "When customers have to log in, or a page shows live data from your systems.",
        },
        {
          name: "Custom build",
          enough: "A customer portal, or a booking and ordering system that follows your own steps.",
          notEnough: "When the steps themselves are not settled yet. Run them on a spreadsheet or a ready-made tool first, then build what you learned.",
        },
      ],
      note: {
        text: "There is a middle way. Keep the store on Salla or Zid and build only the missing part through the platform's API:",
        link: { label: "What each platform allows", href: "/services/crm-integration" },
      },
    },
    steps: {
      title: "How we build it",
      intro: "The work is remote, through calls and a private link where you can open every finished part.",
      items: [
        {
          title: "We agree on the scope in writing",
          desc: "We list each page layout and what the visitor does on it. You receive the scope with a price and a schedule before any design starts.",
        },
        {
          title: "We write before we design",
          desc: "Headings and main text are drafted in Arabic and English first. A layout drawn around filler text often has to be redone when the real words go in.",
        },
        {
          title: "We lay out the Arabic pages separately",
          desc: "Arabic gets its own font sizes and line spacing, and we check it on a phone before the desktop. Mirroring the English page is not enough.",
        },
        {
          title: "We build in parts you can try",
          desc: "You open each part on your own phone as soon as it works, and your notes reach us before the next part depends on it.",
        },
        {
          title: "We test speed before launch",
          desc: "We measure the pages on mobile against Google's published limits: main content within 2.5 seconds, response to a tap within 200 milliseconds, and layout shift of 0.1 or less.",
          source: { label: "Google: Core Web Vitals", href: WEB_VITALS },
        },
      ],
    },
    factors: {
      title: "What changes the time and cost",
      items: [
        {
          title: "Layouts, more than pages",
          desc: "All product pages that share one layout count as one piece of work. A few pages that each need their own layout can take longer than a large catalogue.",
        },
        {
          title: "Connections",
          desc: "Payment, shipping, accounting and customer records each add work, and each depends on what the provider's API allows.",
        },
        {
          title: "Two languages",
          desc: "Arabic and English mean two sets of text and two layouts to test. Search engines also need a separate address for each version.",
        },
        {
          title: "Your content",
          desc: "Projects often wait for photos and text. If yours are ready, the schedule is shorter.",
        },
      ],
    },
    exchange: {
      needTitle: "What we need from you",
      need: [
        "One person who can approve decisions",
        "Text and photos, or a note that you need them prepared",
        "Access to your domain and to any system we connect",
        "Real samples of the orders or forms you handle today",
      ],
      getTitle: "What you receive",
      get: [
        "The website's source code with its documentation",
        "Hosting and domain accounts in your company's name",
        "A screen for editing the content you change often, when it is in the scope",
        "A session that shows your team how to use it",
      ],
    },
    faq: {
      title: "What buyers ask before a web project",
      items: [
        {
          q: "Who owns the code?",
          a: "The code of a website we build for you becomes yours once the agreed payments are complete, unless your agreement says otherwise. We keep ownership of general tools and libraries that existed before your project. Systems are different: a WhatsApp bot or an integration is delivered to you running, and its code stays with us.",
          links: [{ label: "Our terms of service", href: "/terms-of-service" }],
        },
        {
          q: "Will the site appear on Google and in AI answers?",
          a: "Nobody can promise a position. What we control is the foundation. The important text is in the page's HTML, so search engines and AI assistants can read it without running scripts. Each language has its own address, linked to the other. Google's guidance recommends both.",
          links: [
            { label: "Google: rendering and JavaScript", href: GOOGLE_JS },
            { label: "Google: versions in several languages", href: GOOGLE_LANGUAGES },
          ],
        },
        {
          q: "Can you rebuild our site without losing its place on Google?",
          a: "We start with a list of your current addresses and keep the ones that bring visits. Every address that changes gets a permanent redirect to its new page. Google says to expect temporary changes in ranking during a move, so we avoid moving in your busiest season.",
          links: [{ label: "Google: moving a site to new addresses", href: GOOGLE_MOVE }],
        },
        {
          q: "Can I edit the site myself?",
          a: "Yes, when it is part of the scope. We ask what you change often, such as prices or offers, and build an editing screen for it. For something that changes once a year, a small request costs less than a screen.",
        },
        {
          q: "What happens after launch?",
          a: "Your agreement sets a warranty period that covers defects in what we built. After that you can take a support contract, or have another developer continue, because the website's code and documentation are with you.",
        },
        {
          q: "How much does it cost, and how long does it take?",
          a: "You receive a written scope with a price and a schedule after the first call. Both follow from the four points above. To spend less, launch with the one task your customers need most and add the rest later.",
        },
      ],
    },
    cta: {
      title: "What can your website not do today?",
      desc: "Describe it in a few lines. We will tell you whether a ready-made platform covers it.",
    },
  },

  "crm-integration": {
    seoTitle: "CRM Integration & API Integration Services | Raanzlr",
    metaDescription:
      "How we connect a CRM to your store and accounting, which Odoo, Salesforce and Zoho plans allow it, and what changes the time and cost.",
    lead:
      "CRM integration moves customer and order data between your CRM, store and accounting system automatically, for businesses whose staff still copy it from one screen to another. Time and cost depend on the number of systems, what their APIs allow, and the state of the records you already have.",
    options: {
      title: "Do you need a custom integration?",
      columns: ["Option", "When it is enough", "When it is not"],
      rows: [
        {
          name: "Ready-made connector",
          enough: "Both systems are well known and you need their standard fields. Look in your system's own app store first.",
          notEnough: "When you use custom fields, or the connector copies one way and you need both.",
        },
        {
          name: "Automation tool such as n8n or Zapier",
          enough: "Simple steps at low volume, such as adding a website form entry to the CRM.",
          notEnough: "When the same record can change in two places, or a missed step costs you an order.",
        },
        {
          name: "Custom integration",
          enough: "Orders or invoices depend on the data, or one of the systems is your own and has no connector.",
          notEnough: "When you plan to replace one of the systems soon. Choose the new one first.",
        },
      ],
      note: {
        text: "If the second row describes you:",
        link: { label: "Workflow automation", href: "/services/workflow-automation" },
      },
    },
    systems: {
      title: "Check your plan before you pay for an integration",
      intro: "Some systems open their API only on certain plans. We check this on the first call, because changing the plan changes your budget.",
      columns: ["System", "What its official page says", "Source"],
      rows: [
        {
          name: "Odoo",
          condition: "The external API is available on Custom plans only. One App Free and Standard do not include it.",
          source: { label: "Odoo documentation", href: ODOO_API },
        },
        {
          name: "Salesforce",
          condition: "API access is on by default in the Enterprise and Unlimited editions. Professional needs a paid add-on.",
          source: { label: "Salesforce documentation", href: SALESFORCE_API },
        },
        {
          name: "Zoho CRM",
          condition: "Every edition has a limit on API use. The free edition allows 5,000 credits in 24 hours.",
          source: { label: "Zoho documentation", href: ZOHO_LIMITS },
        },
        {
          name: "HubSpot",
          condition: "Free and Starter accounts allow 250,000 requests a day, shared by all private apps in the account.",
          source: { label: "HubSpot documentation", href: HUBSPOT_LIMITS },
        },
        {
          name: "Salla",
          condition: "Its public API covers orders and customers, and it can send an instant notification when something changes.",
          source: { label: "Salla documentation", href: SALLA_DOCS },
        },
        {
          name: "Zid",
          condition: "Its public API covers orders, customers and stock, with instant notifications for new orders.",
          source: { label: "Zid documentation", href: ZID_DOCS },
        },
      ],
    },
    steps: {
      title: "How we connect two systems",
      intro: "The work is remote. We begin with one flow, such as new orders into the CRM, and add the next after it has run without errors.",
      items: [
        {
          title: "We decide which system is right",
          desc: "For every field we write down which system has the last word. The price may come from accounting and the phone number from the CRM. You approve the list.",
        },
        {
          title: "We compare a copy of the records",
          desc: "We show you the duplicates and the conflicts, and you decide how each kind is merged. Nothing is written to your systems at this stage.",
        },
        {
          title: "We match on a number, never on a name",
          desc: "The same customer can be written as Mohammed, Muhammad or محمد. We match by customer number, or by a mobile number stored in one format.",
        },
        {
          title: "We test on a few records",
          desc: "The integration runs on a small group first. We compare the result with you in both systems before it runs on everything.",
        },
        {
          title: "We make failures visible",
          desc: "Every failed transfer is recorded and tried again. If it keeps failing, the person you name gets an alert with the record that did not arrive.",
        },
      ],
    },
    factors: {
      title: "What changes the time and cost",
      items: [
        {
          title: "One way or both ways",
          desc: "Copying in one direction is simple. Two-way sync needs a rule for what happens when both sides change the same record.",
        },
        {
          title: "What the API allows",
          desc: "A documented API with instant notifications is the easy case. An older system may offer only a file export or access to its database.",
        },
        {
          title: "The state of your records",
          desc: "Duplicates and free-text fields take time to sort out, and that has to happen before the systems are linked.",
        },
        {
          title: "How fast the data must arrive",
          desc: "An hourly update is simpler to build and run than an instant one. Many reports need only a daily update.",
        },
      ],
    },
    exchange: {
      needTitle: "What we need from you",
      need: [
        "The name of each system and the plan or version you use",
        "An access key for each system, sent through a secure channel",
        "Someone who knows how orders are entered today",
        "Your decision on duplicate records",
      ],
      getTitle: "What you receive",
      get: [
        "The integration, running on accounts in your company's name",
        "A field map: what moves, where it goes and which system decides",
        "A log of failed transfers, with alerts",
        "Documentation of the integration and how to run it",
      ],
    },
    faq: {
      title: "What buyers ask before connecting their systems",
      items: [
        {
          q: "Do we have to replace our current system?",
          a: "Usually not. We add a layer between the systems you already use, so your team keeps working on the same screens. We suggest a replacement only when a system offers no way to read its data, and we tell you that before you pay for the integration.",
        },
        {
          q: "Can you connect our Salla or Zid store to the CRM?",
          a: "Yes, within what their public APIs offer. A new order can create the customer in the CRM or be added to the customer's history. If the customer ordered before with the same mobile number, no second record is created.",
          links: [
            { label: "Salla documentation: instant notifications", href: SALLA_DOCS },
            { label: "Zid developer documentation", href: ZID_DOCS },
          ],
        },
        {
          q: "Our system is old and has no API. Can it be connected?",
          a: "Often, yes, through a scheduled file export or read access to its database. The data will not arrive instantly, and it may move in one direction only. We check this with a sample file before we give you a price.",
        },
        {
          q: "What happens when the connection stops?",
          a: "A provider can change its API, or an access key can expire. The failed records stay in a queue and are sent again when the connection returns, and an alert goes to the person you name. Your agreement sets a warranty period for defects in our work. After it, a support contract is optional. The integration's code stays with us, so changes to it go through Raanzlr.",
        },
        {
          q: "Where does our customers' data go?",
          a: "It moves between your own systems. The layer in between keeps only what it needs to retry a failed transfer. We agree with you in writing where that layer is hosted and how long it keeps a record. Saudi Arabia's Personal Data Protection Law counts names and contact numbers as personal data.",
          links: [{ label: "Text of the Personal Data Protection Law", href: PDPL }],
        },
        {
          q: "How much does it cost, and how long does it take?",
          a: "We review the two systems and a sample of the records first. Then you receive a written scope with a price and a schedule. To spend less, start with one flow in one direction.",
        },
      ],
    },
    cta: {
      title: "Which two systems do you copy between most?",
      desc: "Name them and the plan you are on. We will tell you whether they can be connected.",
    },
  },
};

/* -------------------------------------------------------------- Arabic */

const ar: Record<string, ServiceGuide> = {
  "ai-video-dubbing": {
    seoTitle: "دبلجة الفيديو بالذكاء الاصطناعي للشركات | Raanzlr",
    metaDescription:
      "كيف تتم دبلجة الفيديو بالذكاء الاصطناعي، وما الذي يحدد وقتها وتكلفتها، ومتى تكفيك الترجمة النصية أو الدبلجة التلقائية في يوتيوب.",
    lead:
      "دبلجة الفيديو بالذكاء الاصطناعي تستبدل الكلام في فيديو جاهز لديك بصوت بلغة أخرى، وتناسب المنشآت التي لا يتحدث كل عملائها أو موظفيها لغة الفيديو الأصلية. ويتحدد الوقت والتكلفة بطول الفيديو وعدد المتحدثين واللغات، وبمقدار ما يراجعه شخص من النص.",
    options: {
      title: "هل تحتاج إلى خدمة دبلجة أصلاً؟",
      columns: ["الخيار", "متى يكفيك", "متى لا يكفي"],
      rows: [
        {
          name: "ترجمة نصية فقط",
          enough: "المقابلات والمقاطع التي تُشاهد بدون صوت. هذا أقل الخيارات تكلفة، ويبقى فيه الصوت الأصلي.",
          notEnough: "حين يتابع المشاهد الشاشة وهو يستمع، مثل التدريب على جهاز أو شرح برنامج.",
        },
        {
          name: "الدبلجة التلقائية في يوتيوب",
          enough: "فيديوهاتك على يوتيوب، وتريد نقلها من العربية إلى الإنجليزية أو العكس. الميزة مفعّلة تلقائياً للقنوات المؤهلة.",
          notEnough: "حين تريد نقل فيديو عربي إلى لغة غير الإنجليزية، أو تنشر خارج يوتيوب. وينبّه يوتيوب نفسه إلى أخطاء محتملة في اللهجات وأسماء العلم.",
        },
        {
          name: "دبلجة بالذكاء الاصطناعي مع مراجعة بشرية",
          enough: "فيديوهات التدريب والإعلانات التي تنشرها في أكثر من مكان، ويجب أن تُنطق الأسماء فيها بشكل صحيح.",
          notEnough: "الدراما والكوميديا، لأن قيمتها في أداء الممثل.",
        },
        {
          name: "ممثلو صوت في استوديو",
          enough: "الأفلام والحملات التي تعتمد على الأداء.",
          notEnough: "المحتوى الذي يتغير كثيراً، لأن كل تعديل يحتاج إلى جلسة تسجيل جديدة.",
        },
      ],
      note: {
        text: "لغات ميزة يوتيوب وحدودها:",
        link: { label: "مساعدة يوتيوب: الدبلجة التلقائية (بالإنجليزية)", href: `${YT_AUTO_DUB}?hl=en` },
      },
    },
    steps: {
      title: "كيف ندبلج الفيديو؟",
      intro: "يتم العمل كله عبر الإنترنت. ترسل الملفات وتعتمد النص، ولا تحتاج إلى حضور جلسة تسجيل.",
      items: [
        {
          title: "نجرب على مقطع قصير",
          desc: "ترسل لنا الملف الأصلي أو رابطه. ندبلج جزءاً قصيراً منه، فتحكم على الصوت بنفسك قبل أن نتفق على الباقي.",
        },
        {
          title: "نثبّت النص أولاً",
          desc: "نفرّغ الكلام ونترجمه، ونتفق معك على طريقة نطق أسماء المنتجات والأشخاص. ولا نولّد الصوت إلا بعد أن تعتمد النص.",
        },
        {
          title: "نضبط الترجمة على التوقيت",
          desc: "تختلف الجملة العربية عن الإنجليزية في الطول. نعيد صياغة السطر حتى ينتهي مع نهاية كلام المتحدث، بدلاً من تسريع الصوت.",
        },
        {
          title: "نولّد الصوت ونمزجه",
          desc: "يوضع الصوت الجديد فوق الموسيقى والمؤثرات الأصلية. ولا نستخدم صوت المتحدث نفسه إلا بموافقته الكتابية.",
        },
        {
          title: "نركّب الصوت على ملفك الأصلي",
          desc: "قد تُخرج أداة الدبلجة الفيديو بدقة أقل من ملفك. لذلك نأخذ منها الصوت وحده ونضعه على ملفك، فتبقى الصورة كما كانت.",
          source: { label: "ElevenLabs: جودة الملف الناتج (بالإنجليزية)", href: ELEVEN_DUBBING },
        },
      ],
    },
    factors: {
      title: "ما الذي يغيّر الوقت والتكلفة؟",
      items: [
        {
          title: "نقاء الصوت الأصلي",
          desc: "الصوت النقي يختصر العمل. أما الضجيج أو الموسيقى العالية تحت الكلام فيجب فصلهما أولاً. وإذا كان لديك ملف المونتاج بمسارات منفصلة، فأرسله.",
        },
        {
          title: "عدد المتحدثين واللغات",
          desc: "كل متحدث يحتاج إلى صوت. وكل لغة تحتاج إلى نص ومراجعة خاصين بها.",
        },
        {
          title: "مزامنة الشفاه",
          desc: "تستحق تكلفتها حين يملأ وجه المتحدث الشاشة. أما تسجيلات الشاشة ولقطات المنتجات فلا تحتاج إليها.",
        },
        {
          title: "المراجعة",
          desc: "يراجع الأسعار وتعليمات السلامة شخص يتقن اللغتين. وأطول انتظار يكون غالباً في اعتماد النص من جهتك.",
        },
      ],
    },
    exchange: {
      needTitle: "ما نحتاجه منك",
      need: [
        "ملف الفيديو الأصلي بأفضل جودة لديك",
        "مسار الصوت ومسار الموسيقى منفصلين، إن وُجدا",
        "قائمة بأسماء المنتجات والمصطلحات",
        "موافقة كتابية من كل شخص سننسخ صوته",
      ],
      getTitle: "ما تستلمه",
      get: [
        "الفيديو المدبلج جاهزاً للنشر",
        "الصوت المدبلج في ملف منفصل",
        "النص باللغتين",
        "ملفات الترجمة النصية بصيغة SRT أو VTT",
      ],
    },
    faq: {
      title: "أسئلة قبل دبلجة الفيديو",
      items: [
        {
          q: "هل يمكن الدبلجة باللهجة السعودية أو الخليجية؟",
          a: "الفصحى هي الخيار الأضمن لفيديوهات التدريب والمنتجات. أما اللهجة فتعتمد على الأصوات المتاحة. وتوثيق ElevenLabs، وهي من الأدوات التي نستخدمها، يذكر للدبلجة العربية وخياراً مصرياً، ولا يذكر خياراً خليجياً. إذا أردت صوتاً خليجياً، نعدّل النص ونختبره على عينة. وإن لم يكن الصوت طبيعياً، سننصحك بممثل صوت.",
          links: [{ label: "ElevenLabs: لغات الدبلجة ولهجاتها (بالإنجليزية)", href: ELEVEN_DUBBING }],
        },
        {
          q: "هل يبقى صوت المتحدث نفسه؟",
          a: "نعم، إذا وافق المتحدث كتابةً. تحافظ النسخة على طابع الصوت العام، ويختلف قربها من الأصل بحسب اللغة وجودة التسجيل. ستسمع النتيجة في العينة. وبدون الموافقة نستخدم صوتاً جاهزاً.",
        },
        {
          q: "هل أضيف الدبلجة إلى فيديو يوتيوب نفسه؟",
          a: "نعم، إذا كانت الميزات المتقدمة متاحة لقناتك. يسمح يوتيوب بإضافة مسارات صوتية بلغات أخرى إلى الفيديو الواحد، حتى لو كان منشوراً من قبل. ويسمع المشاهد المسار المناسب للغته، فلا تحتاج إلى قناة ثانية.",
          links: [{ label: "مساعدة يوتيوب: الصوت متعدد اللغات (بالإنجليزية)", href: `${YT_AUDIO_TRACKS}?hl=en` }],
        },
        {
          q: "ماذا لو عدّلت الفيديو لاحقاً؟",
          a: "احتفظ بالنص المعتمد الذي نسلّمه لك. نولّد صوت الأسطر التي تغيرت فقط ونضعها على النسخة الجديدة، فلا تدفع مقابل دبلجة الفيديو كاملاً مرة ثانية.",
        },
        {
          q: "هل أحتاج إلى إذن لدبلجة فيديو؟",
          a: "تحتاج إلى حقوق المادة المصورة وما فيها من موسيقى وأصوات. وإذا أنتجت الفيديو وكالة أو شركة إنتاج، فتأكد من أن العقد يشمل نسخاً بلغات أخرى.",
        },
        {
          q: "كم تكلّف الدبلجة وكم تستغرق؟",
          a: "نعطيك السعر وموعد التسليم بعد أن نرى الفيديو وتعتمد العينة. وكلاهما يعتمد على النقاط الأربع أعلاه. ولتخفيض التكلفة، ابدأ بلغة واحدة وبالفيديوهات الأكثر مشاهدة.",
        },
      ],
    },
    cta: {
      title: "أرسل لنا رابط فيديو واحد",
      desc: "واذكر اللغة التي تحتاجها. سنخبرك هل تستحق الدبلجة تكلفتها أم تكفيك الترجمة النصية.",
    },
  },

  "web-development": {
    seoTitle: "تطوير مواقع وتطبيقات ويب مخصصة للشركات | Raanzlr",
    metaDescription:
      "ماذا يشمل تطوير المواقع المخصصة، ومتى تكفيك منصة مثل سلة أو زد، وما الذي يحدد الوقت والتكلفة. بالعربية والإنجليزية، والعمل عن بُعد.",
    lead:
      "تطوير المواقع المخصصة يعني بناء موقع أو نظام ويب حول طريقة عمل منشأتك، ويناسب الشركات التي لم يعد القالب الجاهز أو منصة المتاجر يكفيها. ويتحدد الوقت والتكلفة بعدد التصاميم المختلفة للصفحات والأنظمة المطلوب ربطها، وبعدد اللغات وجاهزية المحتوى.",
    options: {
      title: "هل تحتاج إلى موقع مخصص؟",
      columns: ["الخيار", "متى يكفيك", "متى لا يكفي"],
      rows: [
        {
          name: "منصة متاجر مثل سلة أو زد",
          enough: "تبيع منتجات بأسعار ثابتة، وتغطي المنصة الدفع والشحن كما تحتاج. تبدأ أسرع وبتكلفة أقل.",
          notEnough: "حين لا تناسب المنصة خطوات الطلب لديك، مثل عرض سعر خاص أو موافقة لكل عميل.",
        },
        {
          name: "موقع بقالب جاهز",
          enough: "صفحات قليلة تعرّف بالمنشأة ونادراً ما تتغير.",
          notEnough: "حين يحتاج العميل إلى تسجيل الدخول، أو تعرض الصفحة بيانات مباشرة من أنظمتك.",
        },
        {
          name: "موقع أو نظام مخصص",
          enough: "بوابة عملاء، أو نظام حجز وطلبات يتبع خطوات عملك.",
          notEnough: "حين لم تستقر الخطوات نفسها بعد. جرّبها أولاً على جدول أو أداة جاهزة، ثم ابنِ النظام على ما تعلمته.",
        },
      ],
      note: {
        text: "وهناك حل وسط: يبقى المتجر على سلة أو زد، ونبني الجزء الناقص فقط عبر الواجهة البرمجية للمنصة:",
        link: { label: "ما الذي تسمح به كل منصة", href: "/services/crm-integration" },
      },
    },
    steps: {
      title: "كيف نبني الموقع؟",
      intro: "نعمل عن بُعد عبر المكالمات، ونعطيك رابطاً خاصاً تفتح منه كل جزء ينتهي.",
      items: [
        {
          title: "نتفق على النطاق كتابةً",
          desc: "نحصر تصاميم الصفحات وما يفعله الزائر في كل منها. ويصلك النطاق مع السعر والجدول الزمني قبل أن يبدأ التصميم.",
        },
        {
          title: "نكتب قبل أن نصمم",
          desc: "نجهز مسودة العناوين والنصوص الرئيسية بالعربية والإنجليزية أولاً. فالتصميم المبني على نص وهمي يحتاج غالباً إلى إعادة عند وضع النص الحقيقي.",
        },
        {
          title: "نصمم الصفحات العربية بشكل مستقل",
          desc: "للعربية أحجام خطوط ومسافات أسطر خاصة بها، ونراجعها على الجوال قبل الكمبيوتر. قلب الصفحة الإنجليزية لا يكفي.",
        },
        {
          title: "نبني على أجزاء تجربها بنفسك",
          desc: "تفتح كل جزء على جوالك فور أن يعمل، وتصلنا ملاحظاتك قبل أن نبني عليه الجزء التالي.",
        },
        {
          title: "نختبر السرعة قبل الإطلاق",
          desc: "نقيس الصفحات على الجوال بحدود Google المنشورة: ظهور المحتوى الرئيسي خلال ٢٫٥ ثانية، والاستجابة للضغطة خلال ٢٠٠ ملي ثانية، وألا يتجاوز مؤشر تحرك العناصر ٠٫١.",
          source: { label: "Google: مؤشرات أداء الويب الأساسية (بالإنجليزية)", href: WEB_VITALS },
        },
      ],
    },
    factors: {
      title: "ما الذي يغيّر الوقت والتكلفة؟",
      items: [
        {
          title: "عدد التصاميم قبل عدد الصفحات",
          desc: "كل صفحات المنتجات التي تشترك في تصميم واحد تُعد عملاً واحداً. وقد تأخذ صفحات قليلة لكل منها تصميم خاص وقتاً أطول من دليل منتجات كبير.",
        },
        {
          title: "الربط مع الأنظمة",
          desc: "الدفع والشحن والمحاسبة وسجلات العملاء يضيف كل منها عملاً، ويعتمد على ما تسمح به الواجهة البرمجية لمزود الخدمة.",
        },
        {
          title: "لغتان",
          desc: "العربية والإنجليزية تعنيان نصين وتصميمين نختبرهما. وتحتاج محركات البحث أيضاً إلى رابط مستقل لكل نسخة.",
        },
        {
          title: "محتواك",
          desc: "كثيراً ما يتوقف المشروع بانتظار الصور والنصوص. وإذا كانت جاهزة، قصر الجدول الزمني.",
        },
      ],
    },
    exchange: {
      needTitle: "ما نحتاجه منك",
      need: [
        "شخص واحد يملك اعتماد القرارات",
        "النصوص والصور، أو إخبارنا أنك تحتاج إلى تجهيزها",
        "صلاحية الدخول إلى النطاق وإلى كل نظام سنربطه",
        "نماذج حقيقية من الطلبات التي تستقبلها اليوم",
      ],
      getTitle: "ما تستلمه",
      get: [
        "الكود المصدري للموقع مع التوثيق",
        "حسابات الاستضافة والنطاق باسم منشأتك",
        "شاشة لتعديل المحتوى الذي يتغير كثيراً، إذا شملها النطاق",
        "جلسة تشرح لفريقك طريقة الاستخدام",
      ],
    },
    faq: {
      title: "أسئلة قبل بدء مشروع الموقع",
      items: [
        {
          q: "من يملك الكود؟",
          a: "كود الموقع الذي نبنيه لك يصبح ملكك بعد اكتمال الدفعات المتفق عليها، ما لم تنص الاتفاقية على غير ذلك. ونحتفظ نحن بملكية الأدوات والمكتبات العامة التي كانت لدينا قبل مشروعك. أما الأنظمة، مثل بوت واتساب أو الربط بين نظامين، فتستلمها جاهزة للعمل ويبقى كودها لدينا.",
          links: [{ label: "شروط الخدمة", href: "/terms-of-service" }],
        },
        {
          q: "هل سيظهر الموقع في Google وفي إجابات الذكاء الاصطناعي؟",
          a: "لا أحد يستطيع أن يعدك بترتيب محدد. ما نتحكم به هو الأساس. نضع النص المهم داخل صفحة HTML نفسها، فتقرؤه محركات البحث وأدوات الذكاء الاصطناعي دون تشغيل برمجيات. ويكون لكل لغة رابط مستقل مرتبط بالنسخة الأخرى. وتوصي إرشادات Google بالأمرين.",
          links: [
            { label: "Google: عرض الصفحات وJavaScript (بالإنجليزية)", href: GOOGLE_JS },
            { label: "Google: نسخ الصفحة بعدة لغات (بالإنجليزية)", href: GOOGLE_LANGUAGES },
          ],
        },
        {
          q: "هل يمكن إعادة بناء موقعنا دون أن يخسر ظهوره في Google؟",
          a: "نبدأ بحصر الروابط الحالية ونبقي ما يجلب الزيارات منها. وكل رابط يتغير نحوّله تحويلاً دائماً إلى صفحته الجديدة. وتقول Google إن الترتيب قد يتذبذب مؤقتاً أثناء النقل، لذلك نتجنب النقل في موسمك المزدحم.",
          links: [{ label: "Google: نقل موقع إلى روابط جديدة (بالإنجليزية)", href: GOOGLE_MOVE }],
        },
        {
          q: "هل أستطيع تعديل الموقع بنفسي؟",
          a: "نعم، حين يشمل النطاق ذلك. نسألك عما تغيّره كثيراً، مثل الأسعار أو العروض، ونبني له شاشة تعديل. أما ما يتغير مرة في السنة، فطلب تعديل صغير أوفر من بناء شاشة له.",
        },
        {
          q: "ماذا بعد الإطلاق؟",
          a: "تحدد الاتفاقية فترة ضمان تغطي عيوب ما بنيناه. وبعدها يمكنك التعاقد معنا على الدعم، أو أن يكمل مطور آخر العمل، لأن كود الموقع وتوثيقه لديك.",
        },
        {
          q: "كم يكلّف الموقع وكم يستغرق؟",
          a: "يصلك نطاق مكتوب مع السعر والجدول الزمني بعد المكالمة الأولى. وكلاهما يعتمد على النقاط الأربع أعلاه. ولتخفيض التكلفة، أطلق الموقع بالمهمة التي يحتاجها عملاؤك أكثر، ثم أضف الباقي لاحقاً.",
        },
      ],
    },
    cta: {
      title: "ما الذي لا يستطيع موقعك فعله اليوم؟",
      desc: "اكتبه لنا في بضعة أسطر. سنخبرك هل تغطيه منصة جاهزة.",
    },
  },

  "crm-integration": {
    seoTitle: "ربط نظام إدارة العملاء CRM بأنظمة عملك | Raanzlr",
    metaDescription:
      "كيف نربط نظام إدارة العملاء بمتجرك ونظام المحاسبة، وأي باقات Odoo وSalesforce وZoho تسمح بالربط، وما الذي يحدد الوقت والتكلفة.",
    lead:
      "ربط نظام إدارة العملاء (CRM) ينقل بيانات العملاء والطلبات تلقائياً بينه وبين متجرك ونظام المحاسبة، ويناسب المنشآت التي ما زال موظفوها ينسخون البيانات من شاشة إلى أخرى. ويتحدد الوقت والتكلفة بعدد الأنظمة وما تسمح به واجهاتها البرمجية، وبحالة السجلات الموجودة لديك.",
    options: {
      title: "هل تحتاج إلى ربط مخصص؟",
      columns: ["الخيار", "متى يكفيك", "متى لا يكفي"],
      rows: [
        {
          name: "موصل جاهز",
          enough: "النظامان معروفان وتحتاج إلى الحقول الأساسية فقط. ابحث أولاً في متجر التطبيقات الخاص بنظامك.",
          notEnough: "حين تستخدم حقولاً مخصصة، أو ينقل الموصل في اتجاه واحد وأنت تحتاج إلى الاتجاهين.",
        },
        {
          name: "أداة أتمتة مثل n8n أو Zapier",
          enough: "خطوات بسيطة وعدد قليل من العمليات، مثل إضافة نموذج الموقع إلى نظام العملاء.",
          notEnough: "حين يتغير السجل نفسه في مكانين، أو تخسر طلباً إذا فاتت خطوة واحدة.",
        },
        {
          name: "ربط مخصص",
          enough: "تعتمد الطلبات أو الفواتير على هذه البيانات، أو أحد النظامين داخلي ولا موصل له.",
          notEnough: "حين تنوي استبدال أحد النظامين قريباً. اختر النظام الجديد أولاً.",
        },
      ],
      note: {
        text: "إذا كان الصف الثاني يصف حالتك:",
        link: { label: "أتمتة سير العمل", href: "/services/workflow-automation" },
      },
    },
    systems: {
      title: "تأكد من باقتك قبل أن تدفع مقابل الربط",
      intro: "بعض الأنظمة لا تفتح واجهتها البرمجية إلا في باقات معينة. نتحقق من ذلك في المكالمة الأولى، لأن تغيير الباقة يغيّر ميزانيتك.",
      columns: ["النظام", "ماذا تقول صفحته الرسمية", "المصدر"],
      rows: [
        {
          name: "Odoo",
          condition: "الواجهة البرمجية الخارجية متاحة في باقات Custom فقط، ولا تشملها باقتا One App Free وStandard.",
          source: { label: "توثيق Odoo (بالإنجليزية)", href: ODOO_API },
        },
        {
          name: "Salesforce",
          condition: "الواجهة البرمجية مفعّلة في إصداري Enterprise وUnlimited. أما Professional فيحتاج إلى إضافة مدفوعة.",
          source: { label: "توثيق Salesforce (بالإنجليزية)", href: SALESFORCE_API },
        },
        {
          name: "Zoho CRM",
          condition: "لكل إصدار حد لاستخدام الواجهة البرمجية. ويسمح الإصدار المجاني بعدد ٥٠٠٠ وحدة استخدام كل ٢٤ ساعة.",
          source: { label: "توثيق Zoho (بالإنجليزية)", href: ZOHO_LIMITS },
        },
        {
          name: "HubSpot",
          condition: "يسمح الحساب المجاني وحساب Starter بعدد ٢٥٠ ألف طلب برمجي يومياً، تتقاسمها كل التطبيقات الخاصة في الحساب.",
          source: { label: "توثيق HubSpot (بالإنجليزية)", href: HUBSPOT_LIMITS },
        },
        {
          name: "سلة",
          condition: "تشمل واجهتها البرمجية العامة الطلبات والعملاء، وترسل إشعاراً فورياً عند حدوث تغيير.",
          source: { label: "توثيق سلة (بالإنجليزية)", href: SALLA_DOCS },
        },
        {
          name: "زد",
          condition: "تشمل واجهتها البرمجية العامة الطلبات والعملاء والمخزون، مع إشعار فوري عند وصول طلب جديد.",
          source: { label: "توثيق زد (بالإنجليزية)", href: ZID_DOCS },
        },
      ],
    },
    steps: {
      title: "كيف نربط نظامين؟",
      intro: "نعمل عن بُعد. ونبدأ بمسار واحد، مثل وصول الطلبات الجديدة إلى نظام العملاء، ثم نضيف التالي بعد أن يعمل الأول دون أخطاء.",
      items: [
        {
          title: "نحدد أي نظام هو المرجع",
          desc: "نكتب لكل حقل النظام صاحب الكلمة الأخيرة فيه. قد يأتي السعر من المحاسبة ورقم الجوال من نظام العملاء. وتعتمد أنت القائمة.",
        },
        {
          title: "نقارن نسخة من السجلات",
          desc: "نعرض عليك السجلات المكررة والمتعارضة، وتقرر كيف يُدمج كل نوع منها. ولا نكتب شيئاً في أنظمتك في هذه المرحلة.",
        },
        {
          title: "نطابق بالرقم، ولا نعتمد على الاسم",
          desc: "قد يُكتب اسم العميل نفسه محمد أو Mohammed أو Muhammad. لذلك نطابق برقم العميل، أو برقم الجوال بعد توحيد صيغته.",
        },
        {
          title: "نختبر على سجلات قليلة",
          desc: "يعمل الربط أولاً على مجموعة صغيرة. ونراجع النتيجة معك في النظامين قبل تشغيله على كل السجلات.",
        },
        {
          title: "نجعل الأعطال ظاهرة",
          desc: "تُسجَّل كل عملية نقل فشلت وتُعاد المحاولة. وإذا تكرر الفشل، يصل تنبيه إلى الشخص الذي تحدده ومعه السجل الذي لم ينتقل.",
        },
      ],
    },
    factors: {
      title: "ما الذي يغيّر الوقت والتكلفة؟",
      items: [
        {
          title: "اتجاه واحد أم اتجاهان",
          desc: "النقل في اتجاه واحد بسيط. أما المزامنة في الاتجاهين فتحتاج إلى قاعدة تحدد ما يحدث إذا عدّل الطرفان السجل نفسه.",
        },
        {
          title: "ما تسمح به الواجهة البرمجية",
          desc: "أسهل الحالات واجهة موثقة ترسل إشعارات فورية. والنظام الأقدم قد لا يتيح سوى تصدير ملف أو الوصول إلى قاعدة بياناته.",
        },
        {
          title: "حالة سجلاتك",
          desc: "تحتاج السجلات المكررة والحقول المكتوبة بنص حر إلى وقت لترتيبها، ويجب أن يتم ذلك قبل الربط.",
        },
        {
          title: "سرعة وصول البيانات",
          desc: "التحديث كل ساعة أبسط في البناء والتشغيل من التحديث الفوري. ويكفي كثيراً من التقارير تحديث يومي.",
        },
      ],
    },
    exchange: {
      needTitle: "ما نحتاجه منك",
      need: [
        "اسم كل نظام والباقة أو الإصدار الذي تستخدمه",
        "مفتاح وصول لكل نظام، يُرسل عبر قناة آمنة",
        "شخص يعرف كيف تُدخل الطلبات اليوم",
        "قرارك في السجلات المكررة",
      ],
      getTitle: "ما تستلمه",
      get: [
        "الربط وهو يعمل على حسابات باسم منشأتك",
        "خريطة الحقول: ما الذي ينتقل، وإلى أين، وأي نظام هو المرجع",
        "سجل بعمليات النقل التي فشلت، مع التنبيهات",
        "توثيق الربط وطريقة تشغيله",
      ],
    },
    faq: {
      title: "أسئلة قبل ربط الأنظمة",
      items: [
        {
          q: "هل يجب أن نستبدل نظامنا الحالي؟",
          a: "غالباً لا. نضيف طبقة بين الأنظمة التي تستخدمها، فيبقى فريقك على الشاشات نفسها. ولا نقترح الاستبدال إلا إذا كان النظام لا يتيح أي طريقة لقراءة بياناته، ونخبرك بذلك قبل أن تدفع مقابل الربط.",
        },
        {
          q: "هل يمكن ربط متجرنا على سلة أو زد بنظام العملاء؟",
          a: "نعم، ضمن ما تتيحه الواجهة البرمجية لكل منصة. ينشئ الطلب الجديد سجل العميل في نظام العملاء، أو يُضاف إلى سجله السابق. وإذا طلب العميل من قبل برقم الجوال نفسه، فلا يُنشأ له سجل ثانٍ.",
          links: [
            { label: "توثيق سلة: الإشعارات الفورية (بالإنجليزية)", href: SALLA_DOCS },
            { label: "توثيق زد للمطورين (بالإنجليزية)", href: ZID_DOCS },
          ],
        },
        {
          q: "نظامنا قديم ولا يملك واجهة برمجية، هل يمكن ربطه؟",
          a: "نعم في حالات كثيرة، عبر تصدير ملف بموعد ثابت أو صلاحية قراءة من قاعدة بياناته. لن تصل البيانات فوراً، وقد تنتقل في اتجاه واحد فقط. نتحقق من ذلك على ملف تجريبي قبل أن نعطيك السعر.",
        },
        {
          q: "ماذا يحدث إذا توقف الربط؟",
          a: "قد يغيّر مزود الخدمة واجهته البرمجية، أو تنتهي صلاحية مفتاح الوصول. تبقى السجلات التي لم تنتقل في قائمة انتظار وتُرسل حين يعود الاتصال، ويصل تنبيه إلى الشخص الذي تحدده. وتحدد الاتفاقية فترة ضمان لعيوب عملنا، وبعدها يكون عقد الدعم اختيارياً. ويبقى كود الربط لدينا، فأي تعديل عليه يكون عن طريقنا.",
        },
        {
          q: "أين تذهب بيانات عملائنا؟",
          a: "تنتقل بين أنظمتك أنت. ولا تحتفظ الطبقة الوسيطة إلا بما تحتاجه لإعادة إرسال سجل لم يصل. ونتفق معك كتابةً على مكان استضافتها ومدة احتفاظها بالسجل. ويعدّ نظام حماية البيانات الشخصية في السعودية الاسم وأرقام التواصل بيانات شخصية.",
          links: [{ label: "نص نظام حماية البيانات الشخصية", href: PDPL }],
        },
        {
          q: "كم يكلّف الربط وكم يستغرق؟",
          a: "نراجع النظامين وعينة من السجلات أولاً. ثم يصلك نطاق مكتوب مع السعر والجدول الزمني. ولتخفيض التكلفة، ابدأ بمسار واحد في اتجاه واحد.",
        },
      ],
    },
    cta: {
      title: "بين أي نظامين تنسخ البيانات أكثر؟",
      desc: "اذكرهما مع الباقة التي تستخدمها. سنخبرك هل يمكن ربطهما.",
    },
  },
};

const guides = { en, ar };

/** The guide for a service, or undefined when it uses the standard layout. */
export function getServiceGuide(lang: "en" | "ar", slug: string): ServiceGuide | undefined {
  return guides[lang][slug];
}
