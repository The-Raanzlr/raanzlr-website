import React from "react";
import { useLocation } from "react-router-dom";
import { useLang } from "../contexts/LanguageContext";
import { WHATSAPP_ENABLED, buildWhatsAppUrl, trackWhatsAppClick } from "../lib/analytics";
import MagneticButton from "./MagneticButton";

/** The standard WhatsApp glyph, from Simple Icons (CC0). */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

/** Opening message for the visitor to complete. It names the page they came from. */
function openingMessage(isAr: boolean, pageName?: string): string {
  if (!pageName) {
    return isAr
      ? "السلام عليكم، أتواصل معكم من موقع رانزلر. استفساري: "
      : "Hello, I am writing from the Raanzlr website. My question: ";
  }
  return isAr
    ? `السلام عليكم، أتواصل معكم من صفحة "${pageName}" في موقع رانزلر. استفساري: `
    : `Hello, I am writing from the "${pageName}" page on the Raanzlr website. My question: `;
}

/**
 * WhatsApp button that sits in the page like any other call to action.
 * Renders nothing until VITE_WHATSAPP_NUMBER is set.
 */
export function WhatsAppButton({
  pageName,
  location,
  className,
}: {
  /** Name of the current page, in the current language. */
  pageName: string;
  /** Sent to analytics as `cta_location`. */
  location: string;
  className?: string;
}) {
  const { isAr } = useLang();
  if (!WHATSAPP_ENABLED) return null;

  return (
    <MagneticButton
      href={buildWhatsAppUrl(openingMessage(isAr, pageName))}
      variant="ghost"
      ctaLocation={location}
      className={className}
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0 text-[#128C7E] dark:text-[#25D366]" />
      {isAr ? "راسلنا على واتساب" : "Message us on WhatsApp"}
    </MagneticButton>
  );
}

/**
 * Floating WhatsApp button for phones, on every page except the contact page.
 *
 * The contact page has its own button in the layout, so nothing can end up on
 * top of the form's submit button. Elsewhere the button steps aside while the
 * visitor is typing in a form. It sits on the end side: right in English, left
 * in Arabic. Renders nothing until VITE_WHATSAPP_NUMBER is set.
 */
export function WhatsAppFloatingButton() {
  const { isAr, lang } = useLang();
  const { pathname } = useLocation();
  const page = pathname.replace(/^\/(en|ar)(?=\/|$)/, "").replace(/\/+$/, "");
  if (!WHATSAPP_ENABLED || page === "/contact") return null;

  // The page heading is the clearest name for the page, and it is only known
  // once the page has rendered, so the link is completed when it is pressed.
  const nameThePage = (event: React.SyntheticEvent<HTMLAnchorElement>) => {
    const heading = document.querySelector("main h1")?.textContent?.replace(/\s+/g, " ").trim();
    const pageName = page === "" ? (isAr ? "الرئيسية" : "Home") : heading;
    event.currentTarget.href = buildWhatsAppUrl(openingMessage(isAr, pageName));
  };

  return (
    <a
      href={buildWhatsAppUrl(openingMessage(isAr))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={isAr ? "راسلنا على واتساب" : "Message us on WhatsApp"}
      onPointerDown={nameThePage}
      onClick={(event) => {
        nameThePage(event);
        trackWhatsAppClick("floating_button", lang);
      }}
      className="fixed end-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#128C7E] text-white shadow-lg shadow-black/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground md:hidden [body:has(main_form:focus-within)_&]:hidden"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
