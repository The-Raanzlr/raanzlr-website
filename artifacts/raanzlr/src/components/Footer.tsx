import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { useLang } from "../contexts/LanguageContext";
import { trackCta, trackEmailClick, trackSocialClick } from "../lib/analytics";
import { EASE_OUT, IN_VIEW } from "../lib/motion";

/**
 * Site footer: a mast (the wordmark set large over one closing line) above
 * the real links. No canvas and no decoration behind it; the only motion is
 * the mast settling in once, and links drawing their underline on hover.
 */

const LINKS = {
  company: [
    { href: "/", en: "Home", ar: "الرئيسية" },
    { href: "/services", en: "Services", ar: "الخدمات" },
    { href: "/about", en: "About Us", ar: "من نحن" },
    { href: "/case-studies", en: "Solution Scenarios", ar: "سيناريوهات الحلول" },
    { href: "/insights", en: "Insights", ar: "المدونة" },
  ],
  resources: [
    { href: "/industries", en: "Industries", ar: "القطاعات" },
    { href: "/markets", en: "Markets", ar: "الأسواق" },
    { href: "/faq", en: "FAQ", ar: "الأسئلة الشائعة" },
    { href: "/contact", en: "Contact Us", ar: "تواصل معنا" },
  ],
  legal: [
    { href: "/privacy-policy", en: "Privacy Policy", ar: "سياسة الخصوصية" },
    { href: "/terms-of-service", en: "Terms of Service", ar: "شروط الخدمة" },
  ],
};

const SOCIAL = [
  {
    key: "facebook" as const,
    label: "Facebook",
    href: "https://www.facebook.com/Raanzlr",
    path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  {
    key: "instagram" as const,
    label: "Instagram",
    href: "https://www.instagram.com/raanzlr.tech",
    path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
  },
  {
    key: "linkedin" as const,
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/raanzlr",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
];

function Column({ title, links }: { title: string; links: { href: string; en: string; ar: string }[] }) {
  const { isAr, localizedPath } = useLang();
  return (
    <div>
      <h2 className="t-label mb-fib-13 font-semibold">{title}</h2>
      <ul className="space-y-fib-5">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              to={localizedPath(l.href)}
              className="focus-ring inline-flex min-h-9 items-center text-base text-ink-2 transition-colors duration-200 hover:text-ink"
            >
              <span className="link-draw">{isAr ? l.ar : l.en}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { t, isAr, lang, localizedPath } = useLang();

  return (
    <footer className="relative border-t border-rule bg-paper text-ink">
      <div className="shell py-fib-55 lg:py-fib-55">
        <div className="grid grid-cols-2 gap-x-fib-34 gap-y-fib-34 md:grid-cols-4 lg:grid-cols-13">
          {/* The brand sits inside the footer, as its first column: no
              separate band above it. */}
          <motion.div
            className="col-span-2 space-y-fib-13 md:col-span-4 lg:col-span-5"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={IN_VIEW}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          >
            <Link to={localizedPath("/")} className="focus-ring group flex w-fit items-center gap-fib-13">
              <img src="/logo-raanzlr.webp" alt={isAr ? "شعار راانزلر" : "Raanzlr logo"} width="160" height="92" loading="lazy" className="h-9 w-auto transition-transform duration-500 ease-out group-hover:translate-x-1 rtl:order-last" />
              {/* Dark wordmark for light theme, light wordmark for dark theme */}
              <img src="/Raanzlr-280-dark.webp" srcSet="/Raanzlr-280-dark.webp 280w, /Raanzlr-dark.webp 560w" sizes="190px" alt={isAr ? "راانزلر Raanzlr" : "Raanzlr"} width="280" height="42" loading="lazy" className="h-7 w-auto dark:hidden" />
              <img src="/Raanzlr-280.webp" srcSet="/Raanzlr-280.webp 280w, /Raanzlr.webp 560w" sizes="190px" alt={isAr ? "راانزلر Raanzlr" : "Raanzlr"} width="280" height="42" loading="lazy" className="hidden h-7 w-auto dark:block" />
            </Link>
            <p className="t-body max-w-[26.7rem] pb-fib-8 pt-fib-8">{t.footer.tagline}</p>
            <a
              href="mailto:info@raanzlr.com"
              onClick={() => trackEmailClick("footer", lang)}
              className="focus-ring flex min-h-9 w-fit items-center gap-fib-8 text-base text-ink-2 transition-colors duration-200 hover:text-ink"
            >
              <Mail aria-hidden className="h-4 w-4 flex-none text-signal-text" />
              <span className="link-draw">info@raanzlr.com</span>
            </a>
            <div className="flex items-start gap-fib-8 text-base text-ink-2">
              <MapPin aria-hidden className="mt-fib-2 h-4 w-4 flex-none text-signal-text" />
              <span>{t.about.address}</span>
            </div>
            <div className="flex items-center gap-fib-8 pt-fib-13">
              {SOCIAL.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  onClick={() => trackSocialClick(s.key, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="focus-ring flex h-11 w-11 items-center justify-center rounded-md border border-rule text-ink-3 transition-colors duration-200 hover:border-ink-3 hover:text-ink"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
          </motion.div>

          <div className="lg:col-span-3 lg:col-start-6">
            <Column title={isAr ? "الشركة" : "Company"} links={LINKS.company} />
          </div>
          <div className="lg:col-span-3">
            <Column title={isAr ? "الموارد" : "Resources"} links={LINKS.resources} />
          </div>
          <div className="lg:col-span-2">
            <Column title={isAr ? "قانوني" : "Legal"} links={LINKS.legal} />
            <Link
              to={localizedPath("/contact")}
              onClick={() => trackCta(isAr ? "تواصل معنا" : "Contact Us", "footer_cta")}
              className="btn btn-signal mt-fib-21"
            >
              {isAr ? "تواصل معنا" : "Contact Us"}
              <ArrowUpRight aria-hidden className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
          </div>
        </div>

        <div className="mt-fib-55 flex flex-col gap-fib-13 border-t border-rule pt-fib-21 sm:flex-row sm:items-center sm:justify-between">
          <p className="t-label">
            © {new Date().getFullYear()} {isAr ? "راانزلر Raanzlr" : "Raanzlr"}. {t.footer.rights}
          </p>
          <p className="t-label">{t.footer.engineered}</p>
        </div>
      </div>
    </footer>
  );
}
