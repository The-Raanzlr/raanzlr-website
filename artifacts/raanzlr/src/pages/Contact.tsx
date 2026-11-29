import React, { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  ChevronDown,
  CircleAlert,
  MapPin,
  MessageSquareText,
  Send,
} from "lucide-react";
import { useLang } from "../contexts/LanguageContext";
import SEO from "../components/SEO";
import PhoneInput from "../components/PhoneInputWithSearch";
import Turnstile from "../components/Turnstile";
import Words from "../components/motion/Words";
import type { SchematicSpec } from "../components/home/Schematic";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SchematicPicture from "../components/site/SchematicPicture";
import DrawRule from "../components/site/DrawRule";
import Rise from "../components/site/Rise";
import { EASE_OUT, IN_VIEW } from "../lib/motion";
import {
  trackContactSubmit,
  trackServiceSubmit,
  trackEmailClick,
  trackSocialClick,
} from "../lib/analytics";

/**
 * Contact page.
 *
 * Section by section:
 *   hero   the title and the invitation over a picture, with two actions
 *          that open the matching form further down
 *   next   what happens after you write and what is worth including, beside
 *          a picture on which that path draws itself
 *   form   the two forms (general inquiry and project brief) on a raised
 *          panel, and beside it the response time, the email address, the
 *          office address and the social links
 *
 * The form logic (fields, validation, the phone input, the captcha, the
 * submit calls, the toasts and the tracking) is unchanged; only its dress is
 * new. The page has no closing call to action of its own, because the form
 * is the call to action.
 */

const SUPABASE_ANON_KEY = ((import.meta.env.VITE_SUPABASE_ANON_KEY as string) || "").trim().replace(/^﻿/, "");
const N8N_CONTACT = import.meta.env.VITE_N8N_CONTACT_WEBHOOK;
const N8N_SERVICE = import.meta.env.VITE_N8N_SERVICE_WEBHOOK;

const SERVICES_LIST = ["AI Agents & Chatbots", "Workflow Automation", "AI Video Dubbing & Localization", "Web Platforms & Apps", "Mobile App Development", "Custom AI Solutions", "API & Systems Integration", "UI/UX & Product Design", "Technical Audits & Consulting"];
const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "500+"];
const BUDGETS = ["< $5k", "$5k to $15k", "$15k to $50k", "$50k to $150k", "$150k+"];

// ── form dress ──────────────────────────────────────────────────────────────

// Every control is at least 46px tall and set at 16px, so phones do not zoom
// on focus. Focus shows as a signal edge plus the site's focus outline; a
// field the visitor has left invalid takes the danger edge.
const fieldCls =
  "block min-h-[2.875rem] w-full rounded-md border border-field-edge bg-paper px-fib-13 text-base text-ink placeholder:text-ink-3 hover:border-ink-3 focus:border-signal [&:user-invalid]:border-danger [color-scheme:light] dark:[color-scheme:dark]";
const areaCls = `${fieldCls} resize-y py-fib-13 leading-relaxed`;
const selectCls = `${fieldCls} cursor-pointer appearance-none pr-fib-34`;
const labelCls = "mb-fib-8 block text-base font-medium text-ink";
const optionCls = "bg-paper-2 text-ink";

/**
 * The phone input keeps its own markup and behaviour (country list, search,
 * dial code). These descendant rules only bring it onto the form's tokens
 * and sizes.
 */
const phoneCls = [
  // dial code button
  "[&>div>button]:min-h-[2.875rem] [&>div>button]:rounded-l-[0.625rem] [&>div>button]:border-field-edge [&>div>button]:bg-paper [&>div>button]:py-0 [&>div>button]:w-[7.75rem]",
  "[&>div>button:hover]:border-ink-3 [&>div>button>span]:text-base [&>div>button>span]:text-ink [&>div>button>svg]:text-ink-3",
  // number field
  "[&>input]:min-h-[2.875rem] [&>input]:min-w-0 [&>input]:rounded-r-[0.625rem] [&>input]:border-field-edge [&>input]:bg-paper [&>input]:py-0",
  "[&>input]:text-base [&>input]:text-ink [&>input]:placeholder:text-ink-3 [&>input:focus]:border-signal [&>input:focus]:ring-0",
  // country list
  "[&>div>div]:border-rule-strong [&>div>div]:bg-paper-2 [&>div>div_input]:min-h-11 [&>div>div_input]:text-base [&>div>div_input]:text-ink [&>div>div_button:hover]:bg-paper-3",
].join(" ");

function Field({
  id,
  label,
  required = false,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}
        {required ? (
          <span aria-hidden className="ms-fib-5 text-signal-text">
            *
          </span>
        ) : null}
      </label>
      {children}
    </div>
  );
}

// Styled select wrapper with chevron. The select itself stays left-to-right
// in both languages (its options are Latin), so its padding and its chevron
// are set on the physical right, where a left-to-right control ends.
function SelectField({ id, label, value, onChange, children }: { id: string; label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <Field id={id} label={label}>
      <div className="relative">
        <select
          id={id}
          className={selectCls}
          value={value}
          onChange={e => onChange(e.target.value)}
          dir="ltr"
        >
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
      </div>
    </Field>
  );
}

/** The phone input under a visible label. It is a group of two controls, so
    the label names the group. */
function PhoneField({ label, children }: { label: string; children: React.ReactNode }) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId}>
      <span id={labelId} className={labelCls}>
        {label}
      </span>
      <div dir="ltr">{children}</div>
    </div>
  );
}

function RobotError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="mt-fib-8 flex items-center gap-fib-8 text-base font-medium text-danger">
      <CircleAlert aria-hidden className="h-4 w-4 flex-none" />
      {children}
    </p>
  );
}

// ── pictures and drawings ───────────────────────────────────────────────────

/** What happens next: the message goes in, it is read, a reply and a call come out. */
const NEXT_SPEC: SchematicSpec = {
  width: 320,
  height: 200,
  nodes: [
    { id: "send", x: 44, y: 100, icon: Send },
    { id: "core", x: 138, y: 100, kind: "emblem" },
    { id: "reply", x: 260, y: 52, icon: MessageSquareText },
    { id: "call", x: 260, y: 148, icon: CalendarCheck, kind: "signal" },
  ],
  wires: [
    { from: "send", to: "core" },
    { from: "core", to: "reply" },
    { from: "core", to: "call" },
  ],
};

/** The picture behind the response panel; it drifts with the scroll. */
function PanelPicture({ src, width, height }: { src: string; width: number; height: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <div ref={ref} aria-hidden className="absolute inset-0 -z-10 overflow-clip">
      <motion.img
        src={src}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover"
        style={live && !reduce ? { y } : undefined}
      />
      <div className="absolute inset-0 bg-canvas/75" />
    </div>
  );
}

/** One pulse along a line, drawn once when the panel comes into view. */
function PulseLine() {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 240 28" className="mt-fib-21 h-7 w-full max-w-[16.5rem]" aria-hidden="true" focusable="false" fill="none">
      <path d="M 2 14 H 238" stroke="var(--rule-strong)" strokeWidth={1.25} strokeLinecap="round" />
      <motion.path
        d="M 2 14 H 84 l 9 -11 l 14 22 l 11 -16 l 7 9 l 7 -4 H 238"
        stroke="var(--signal)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={IN_VIEW}
        transition={
          reduce
            ? { duration: 0 }
            : {
                pathLength: { duration: 1.6, ease: EASE_OUT, delay: 0.3 },
                opacity: { duration: 0.2, delay: 0.3 },
              }
        }
      />
    </svg>
  );
}

const SOCIAL = [
  {
    key: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/Raanzlr",
    path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  {
    key: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/raanzlr.tech",
    path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/raanzlr",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
] as const;

/** Copy that is stored in lower case or capitals is shown with only its
    first letter capitalised. Arabic has no case and passes through unchanged. */
const sentenceCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

const arrowUp =
  "ease-move h-5 w-5 flex-none text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

// Submits through the submit-form edge function, which verifies the
// Turnstile CAPTCHA token server-side before inserting into the database.
async function submitContact(token: string, payload: Record<string, unknown>) {
  const url = "https://dnpaagicskxzukeczifj.supabase.co/functions/v1/submit-form";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ kind: "contact", token, data: payload }),
  });
  if (!res.ok) {
    const errText = await res.text();
    console.error("[Contact Form] Submit failed:", res.status, errText);
    throw new Error(`Submit error ${res.status}: ${errText}`);
  }
}

export default function Contact() {
  const { t, isAr, lang } = useLang();
  const reduce = useReducedMotion();
  const fid = useId();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<"general" | "service">("general");
  const preselect = params.get("service");

  useEffect(() => { if (preselect) setTab("service"); }, [preselect]);

  const [general, setGeneral] = useState({ name: "", email: "", phone_code: "+1", phone: "", subject: "", message: "", best_time: "" });
  const [generalLoading, setGeneralLoading] = useState(false);

  const [svc, setSvc] = useState({ service: preselect || SERVICES_LIST[0], full_name: "", email: "", phone_code: "+1", phone: "", role: "", company_type: "", company_size: "", budget_range: "", best_time: "", challenge: "" });
  const [svcLoading, setSvcLoading] = useState(false);

  const [generalToken, setGeneralToken] = useState<string | null>(null);
  const [svcToken, setSvcToken] = useState<string | null>(null);
  const [generalRobotError, setGeneralRobotError] = useState(false);
  const [svcRobotError, setSvcRobotError] = useState(false);
  const [generalCaptchaReset, setGeneralCaptchaReset] = useState(0);
  const [svcCaptchaReset, setSvcCaptchaReset] = useState(0);

  const submitGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!generalToken) {
      setGeneralRobotError(true);
      setTimeout(() => setGeneralRobotError(false), 3000);
      return;
    }
    setGeneralLoading(true);
    try {
      const payload = {
        type: "general",
        name: general.name,
        email: general.email,
        phone: `${general.phone_code}${general.phone}`,
        subject: general.subject || null,
        message: general.message,
        best_time: general.best_time || null,
      };
      await submitContact(generalToken, payload);
      if (N8N_CONTACT) fetch(N8N_CONTACT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).catch(() => {});
      // Conversion signal. Only the form identity and page context, never the
      // submitted field values (see the privacy rule in src/lib/analytics.ts).
      trackContactSubmit("contact_page", lang);
      toast.success(t.contact.success);
      setGeneral({ name: "", email: "", phone_code: "+1", phone: "", subject: "", message: "", best_time: "" });
      setGeneralToken(null);
      setGeneralCaptchaReset(n => n + 1);
    } catch (err) {
      console.error("[Contact Form] General submit error:", err);
      toast.error(t.contact.error);
      // Tokens are single-use; reset the widget so a retry can succeed
      setGeneralToken(null);
      setGeneralCaptchaReset(n => n + 1);
    } finally {
      setGeneralLoading(false);
    }
  };

  const submitService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!svcToken) {
      setSvcRobotError(true);
      setTimeout(() => setSvcRobotError(false), 3000);
      return;
    }
    setSvcLoading(true);
    try {
      const payload = {
        type: "service",
        name: svc.full_name,
        email: svc.email,
        phone: `${svc.phone_code}${svc.phone}`,
        service: svc.service,
        role: svc.role || null,
        company_type: svc.company_type || null,
        company_size: svc.company_size || null,
        budget_range: svc.budget_range || null,
        best_time: svc.best_time || null,
        challenge: svc.challenge,
      };
      await submitContact(svcToken, payload);
      if (N8N_SERVICE) fetch(N8N_SERVICE, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).catch(() => {});
      // Service name only. It is a catalogue value, not user-entered data.
      trackServiceSubmit(svc.service, "contact_page", lang);
      toast.success(t.contact.success);
      setSvc({ service: SERVICES_LIST[0], full_name: "", email: "", phone_code: "+1", phone: "", role: "", company_type: "", company_size: "", budget_range: "", best_time: "", challenge: "" });
      setSvcToken(null);
      setSvcCaptchaReset(n => n + 1);
    } catch (err) {
      console.error("[Contact Form] Service submit error:", err);
      toast.error(t.contact.error);
      // Tokens are single-use; reset the widget so a retry can succeed
      setSvcToken(null);
      setSvcCaptchaReset(n => n + 1);
    } finally {
      setSvcLoading(false);
    }
  };

  const datetimeLabel = isAr ? "أفضل وقت للتواصل" : "Best Time to Connect";
  const robotMessage = isAr ? "يرجى إكمال التحقق أولاً" : "Please complete the verification first.";

  // The form that is showing settles in when its tab is chosen.
  const formEnter = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: reduce
      ? { y: { duration: 0 }, opacity: { duration: 0.2 } }
      : { duration: 0.5, ease: EASE_OUT },
  };

  return (
    <div className="relative isolate bg-canvas text-ink">
      <SEO pageKey="contact" path="/contact" pageType="ContactPage" />

      <PageHero
        title={t.contact.title}
        lead={t.contact.sub}
        image="/services/ai-chatbots.webp"
        imagePosition="50% 50%"
      >
        {/* Each action opens its form further down the page. */}
        <a href="#contact-form" onClick={() => setTab("general")} className="btn btn-signal">
          {t.contact.generalTab}
          <ArrowDown aria-hidden className="h-4 w-4" />
        </a>
        <a href="#contact-form" onClick={() => setTab("service")} className="btn btn-quiet">
          {t.contact.serviceTab}
          <ArrowDown aria-hidden className="h-4 w-4" />
        </a>
      </PageHero>

      <PageSheet>
        {/* NEXT: the two questions a buyer has before writing (what happens
            next, and what to include), beside the path drawn as a schematic. */}
        <section id="next" className="pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]">
          <div className="shell lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34">
            <div className="space-y-fib-55 lg:col-span-8">
              <div>
                <DrawRule tone="signal" />
                <Words
                  as="h2"
                  className="t-title pt-fib-34 lg:text-3xl"
                  text={isAr ? "ماذا يحدث بعد إرسال النموذج؟" : "What happens after you send this"}
                />
                <Rise as="p" className="t-body mt-fib-13 max-w-[34rem] text-lg" delay={0.12}>
                  {isAr
                    ? "نقرأ الرسالة ونرد خلال يوم عمل واحد. إن كان المشروع ضمن نطاق عملنا، نقترح مكالمة اكتشاف مجانية من ٣٠ إلى ٤٥ دقيقة لفهم ما تحاولون حله. وإن لم يكن كذلك، سنقول ذلك بوضوح بدل إضاعة وقتكم."
                    : "We read it and reply within one business day. If the project is a fit, we propose a free 30 to 45 minute discovery call to understand what you are trying to solve. If it is not a fit, we say so plainly rather than take the meeting."}
                </Rise>
              </div>
              <div>
                <DrawRule tone="signal" delay={0.1} />
                <Words
                  as="h2"
                  className="t-title pt-fib-34 lg:text-3xl"
                  text={isAr ? "ما الذي يفيد ذكره في رسالتك" : "What helps us give you a useful answer"}
                />
                <Rise as="p" className="t-body mt-fib-13 max-w-[34rem] text-lg" delay={0.12}>
                  {isAr
                    ? "المشكلة التي تحاولون حلها، والأنظمة التي تشغّلونها اليوم، وأي موعد نهائي يحكم المشروع. لا حاجة إلى مواصفات جاهزة، فوصف الوضع الحالي يكفي تماماً لبدء محادثة مفيدة."
                    : "The problem you are trying to solve, the systems you run today, and any deadline the project has to meet. You do not need a written specification. A description of the current situation is enough to start a useful conversation."}
                </Rise>
              </div>
            </div>
            <SchematicPicture
              src="/services/workflow-automation.webp"
              spec={NEXT_SPEC}
              flip={isAr}
              from="end"
              className="mt-fib-55 aspect-[1.272/1] w-full lg:col-span-5 lg:col-start-9 lg:mt-0"
            />
          </div>
        </section>

        {/* FORM: the forms on a raised panel; the ways to reach us beside it. */}
        <section
          id="contact-form"
          className="scroll-mt-fib-89 border-t border-rule bg-paper-2/50 pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]"
        >
          <div className="shell lg:grid lg:grid-cols-13 lg:items-start lg:gap-x-fib-34">
            {/* Forms. The panel takes its frame from 40rem up; on phones the
                form uses the full width, which the captcha needs (it is 300px
                wide and does not shrink). */}
            <Rise className="sm:rounded-3xl sm:border sm:border-rule sm:bg-paper-2/90 sm:p-fib-34 lg:col-span-8 lg:col-start-6 lg:row-start-1">
              <div className="relative mb-fib-34 grid w-full max-w-[26.7rem] grid-cols-2 rounded-xl border border-rule-strong bg-paper p-fib-5">
                {/* the marker slides to the form that is showing */}
                <span
                  aria-hidden
                  className={`ease-move pointer-events-none absolute inset-y-1 start-1 w-[calc(50%-0.25rem)] rounded-lg bg-signal-soft [--ease-ms:350ms] ${
                    tab === "service" ? "translate-x-full rtl:-translate-x-full" : "translate-x-0"
                  }`}
                />
                {(["general", "service"] as const).map(tab_ => (
                  <button key={tab_} type="button" onClick={() => setTab(tab_)} aria-pressed={tab === tab_}
                    className={`focus-ring relative z-10 min-h-11 rounded-lg px-fib-13 text-base font-semibold ${tab === tab_ ? "text-signal-text" : "text-ink-2 hover:text-ink"}`}>
                    {tab_ === "general" ? t.contact.generalTab : t.contact.serviceTab}
                  </button>
                ))}
              </div>

              {tab === "general" ? (
                <motion.form key="general" onSubmit={submitGeneral} className="space-y-fib-21" {...formEnter}>
                  <div className="grid gap-fib-21 sm:grid-cols-2">
                    <Field id={`${fid}-g-name`} label={t.contact.general.name} required>
                      <input id={`${fid}-g-name`} type="text" required className={fieldCls} value={general.name} onChange={e => setGeneral(s => ({ ...s, name: e.target.value }))} />
                    </Field>
                    <Field id={`${fid}-g-email`} label={t.contact.general.email} required>
                      <input id={`${fid}-g-email`} type="email" required className={fieldCls} value={general.email} onChange={e => setGeneral(s => ({ ...s, email: e.target.value }))} />
                    </Field>
                  </div>
                  <PhoneField label={t.contact.general.phone}>
                    <PhoneInput className={phoneCls} value={general.phone} onChange={v => setGeneral(s => ({ ...s, phone: v }))} phoneCode={general.phone_code} onPhoneCodeChange={c => setGeneral(s => ({ ...s, phone_code: c }))} />
                  </PhoneField>
                  <Field id={`${fid}-g-subject`} label={t.contact.general.subject}>
                    <input id={`${fid}-g-subject`} type="text" className={fieldCls} value={general.subject} onChange={e => setGeneral(s => ({ ...s, subject: e.target.value }))} />
                  </Field>
                  <Field id={`${fid}-g-message`} label={t.contact.general.message} required>
                    <textarea id={`${fid}-g-message`} required rows={5} className={areaCls} value={general.message} onChange={e => setGeneral(s => ({ ...s, message: e.target.value }))} />
                  </Field>
                  <Field id={`${fid}-g-time`} label={datetimeLabel}>
                    <input id={`${fid}-g-time`} type="datetime-local" className={fieldCls} value={general.best_time} onChange={e => setGeneral(s => ({ ...s, best_time: e.target.value }))} />
                  </Field>
                  <div>
                    <Turnstile isAr={isAr} resetSignal={generalCaptchaReset} onToken={token => { setGeneralToken(token); if (token) setGeneralRobotError(false); }} />
                    {generalRobotError && (
                      <RobotError>{robotMessage}</RobotError>
                    )}
                  </div>
                  <button type="submit" disabled={generalLoading} className="btn btn-signal w-full sm:w-auto sm:min-w-[12rem]">
                    {generalLoading ? (isAr ? "جارٍ الإرسال..." : "Sending...") : t.cta.sendMessage}
                    <ArrowRight aria-hidden className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </motion.form>
              ) : (
                <motion.form key="service" onSubmit={submitService} className="space-y-fib-21" {...formEnter}>
                  <SelectField id={`${fid}-s-service`} label={t.contact.service.service} value={svc.service} onChange={v => setSvc(s => ({ ...s, service: v }))}>
                    {SERVICES_LIST.map(s => <option key={s} value={s} className={optionCls}>{s}</option>)}
                  </SelectField>
                  <div className="grid gap-fib-21 sm:grid-cols-2">
                    <Field id={`${fid}-s-name`} label={t.contact.service.fullName} required>
                      <input id={`${fid}-s-name`} type="text" required className={fieldCls} value={svc.full_name} onChange={e => setSvc(s => ({ ...s, full_name: e.target.value }))} />
                    </Field>
                    <Field id={`${fid}-s-email`} label={t.contact.service.email} required>
                      <input id={`${fid}-s-email`} type="email" required className={fieldCls} value={svc.email} onChange={e => setSvc(s => ({ ...s, email: e.target.value }))} />
                    </Field>
                  </div>
                  <PhoneField label={t.contact.service.phone}>
                    <PhoneInput className={phoneCls} value={svc.phone} onChange={v => setSvc(s => ({ ...s, phone: v }))} phoneCode={svc.phone_code} onPhoneCodeChange={c => setSvc(s => ({ ...s, phone_code: c }))} />
                  </PhoneField>
                  <div className="grid gap-fib-21 sm:grid-cols-2">
                    <Field id={`${fid}-s-role`} label={t.contact.service.role}>
                      <input id={`${fid}-s-role`} type="text" className={fieldCls} value={svc.role} onChange={e => setSvc(s => ({ ...s, role: e.target.value }))} />
                    </Field>
                    <Field id={`${fid}-s-type`} label={t.contact.service.companyType}>
                      <input id={`${fid}-s-type`} type="text" className={fieldCls} value={svc.company_type} onChange={e => setSvc(s => ({ ...s, company_type: e.target.value }))} />
                    </Field>
                  </div>
                  <div className="grid gap-fib-21 sm:grid-cols-2">
                    <SelectField id={`${fid}-s-size`} label={t.contact.service.companySize} value={svc.company_size} onChange={v => setSvc(s => ({ ...s, company_size: v }))}>
                      <option value="" className={optionCls}>-</option>
                      {COMPANY_SIZES.map(s => <option key={s} value={s} className={optionCls}>{s}</option>)}
                    </SelectField>
                    <SelectField id={`${fid}-s-budget`} label={t.contact.service.budget} value={svc.budget_range} onChange={v => setSvc(s => ({ ...s, budget_range: v }))}>
                      <option value="" className={optionCls}>-</option>
                      {BUDGETS.map(b => <option key={b} value={b} className={optionCls}>{b}</option>)}
                    </SelectField>
                  </div>
                  <Field id={`${fid}-s-time`} label={datetimeLabel}>
                    <input id={`${fid}-s-time`} type="datetime-local" className={fieldCls} value={svc.best_time} onChange={e => setSvc(s => ({ ...s, best_time: e.target.value }))} />
                  </Field>
                  <Field id={`${fid}-s-challenge`} label={t.contact.service.challenge} required>
                    <textarea id={`${fid}-s-challenge`} required rows={4} className={areaCls} value={svc.challenge} onChange={e => setSvc(s => ({ ...s, challenge: e.target.value }))} />
                  </Field>
                  <div>
                    <Turnstile isAr={isAr} resetSignal={svcCaptchaReset} onToken={token => { setSvcToken(token); if (token) setSvcRobotError(false); }} />
                    {svcRobotError && (
                      <RobotError>{robotMessage}</RobotError>
                    )}
                  </div>
                  <button type="submit" disabled={svcLoading} className="btn btn-signal w-full sm:w-auto sm:min-w-[12rem]">
                    {svcLoading ? (isAr ? "جارٍ الإرسال..." : "Submitting...") : t.cta.submitRequest}
                    <ArrowRight aria-hidden className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </motion.form>
              )}
            </Rise>

            {/* Sidebar */}
            <aside className="mt-fib-55 space-y-fib-34 lg:top-28 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:mt-0 lg:pe-fib-8 lg:[@media(min-height:760px)]:sticky">
              <Rise className="dark relative isolate overflow-clip rounded-3xl border border-rule bg-canvas p-fib-34 text-ink">
                <PanelPicture src="/about-hero-global.webp" width={2000} height={848} />
                <h2 className="text-base font-medium text-ink-2">{t.contact.responseTitle}</h2>
                <p className="t-title mt-fib-8 text-[1.825rem] leading-tight rtl:leading-snug">{t.contact.responseValue}</p>
                <PulseLine />
                <p className="t-body mt-fib-13">{t.contact.responseSub}</p>
              </Rise>

              <Rise delay={0.08}>
                <DrawRule />
                <h2 className="pt-fib-21 text-base font-medium text-ink-2">{sentenceCase(t.contact.emailUs)}</h2>
                <a
                  href="mailto:info@raanzlr.com"
                  onClick={() => trackEmailClick("contact_page", lang)}
                  className="focus-ring group mt-fib-5 inline-flex min-h-11 items-center gap-fib-8"
                >
                  <span dir="ltr" className="link-draw t-title">
                    info@raanzlr.com
                  </span>
                  <ArrowUpRight className={arrowUp} aria-hidden />
                </a>
                <address className="mt-fib-13 flex items-start gap-fib-13 not-italic">
                  <MapPin aria-hidden className="mt-fib-5 h-5 w-5 flex-none text-signal-text" strokeWidth={1.5} />
                  <span className="t-body">
                    <span dir="ltr" className="inline-block">
                      {t.about.address}
                    </span>
                  </span>
                </address>
              </Rise>

              <Rise delay={0.16}>
                <DrawRule />
                <h2 className="pt-fib-21 text-base font-medium text-ink-2">{isAr ? "تابعنا" : "Follow Us"}</h2>
                <div className="mt-fib-13 flex items-center gap-fib-13">
                  {SOCIAL.map((s) => (
                    <a
                      key={s.key}
                      href={s.href}
                      onClick={() => trackSocialClick(s.key, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="focus-ring ease-move flex h-11 w-11 items-center justify-center rounded-xl border border-rule-strong bg-paper-2/70 text-ink-2 [--ease-ms:300ms] hover:-translate-y-0.5 hover:border-signal hover:text-signal-text"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true" focusable="false">
                        <path d={s.path} />
                      </svg>
                    </a>
                  ))}
                </div>
              </Rise>
            </aside>
          </div>
        </section>
      </PageSheet>
    </div>
  );
}
