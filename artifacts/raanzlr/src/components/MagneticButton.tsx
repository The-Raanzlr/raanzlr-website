import React, { useRef, ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Link } from "./LocalizedLink";
import { SPRING_FOLLOW } from "../lib/motion";
import { trackCta, trackEmailClick, trackWhatsAppClick } from "../lib/analytics";

interface MagneticButtonProps {
  children: ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  variant?: "default" | "ghost";
  testId?: string;
  className?: string;
  type?: "button" | "submit";
  /**
   * Where on the page this CTA sits, sent as `cta_location`. Defaults to the
   * component name so an un-labelled CTA is still counted, just less precisely.
   */
  ctaLocation?: string;
  /** Set false for a non-conversion button that should not emit `cta_click`. */
  track?: boolean;
}

export default function MagneticButton({
  children,
  to,
  href,
  onClick,
  variant = "default",
  testId,
  className = "",
  type = "button",
  ctaLocation = "magnetic_button",
  track = true,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // Over-damped on purpose: the button leans toward the pointer and settles
  // without overshooting.
  const sx = useSpring(x, SPRING_FOLLOW);
  const sy = useSpring(y, SPRING_FOLLOW);

  const handleMove = (e: React.MouseEvent) => {
    if (!ref.current || reduce) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.22);
  };
  const handleLeave = () => { x.set(0); y.set(0); };

  /**
   * The button label is the clearest human name for a CTA, so it is read from
   * the rendered children rather than duplicated as a prop at ~20 call sites.
   * Non-string children fall back to the testId.
   */
  const ctaLabel = (): string => {
    const parts: string[] = [];
    React.Children.forEach(children, (child) => {
      if (typeof child === "string" || typeof child === "number") parts.push(String(child));
    });
    const label = parts.join(" ").replace(/\s+/g, " ").trim();
    return label || testId || "unlabelled";
  };

  const handleActivate = () => {
    if (track) {
      if (href?.startsWith("mailto:")) trackEmailClick(ctaLocation);
      else if (href?.includes("wa.me")) trackWhatsAppClick(ctaLocation);
      else trackCta(ctaLabel(), ctaLocation);
    }
    onClick?.();
  };

  const isGhost = variant === "ghost";

  // One filled control (the signal colour, solid) and one quiet one (a
  // hairline). The recipes live in index.css as .btn-signal / .btn-quiet.
  const baseClass = `btn ${isGhost ? "btn-quiet" : "btn-signal"} ${className}`;

  const MotionSpan = motion.span as any;

  if (to) {
    return (
      <Link to={to} onClick={handleActivate} data-testid={testId} style={{ display: "inline-block" }}>
        <MotionSpan
          ref={ref}
          style={{ x: sx, y: sy }}
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
          className={baseClass}
        >
          {children}
        </MotionSpan>
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} onClick={handleActivate} target="_blank" rel="noopener noreferrer" data-testid={testId} style={{ display: "inline-block" }}>
        <MotionSpan
          ref={ref}
          style={{ x: sx, y: sy }}
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
          className={baseClass}
        >
          {children}
        </MotionSpan>
      </a>
    );
  }

  return (
    <motion.button
      ref={ref as any}
      type={type}
      onClick={handleActivate}
      data-testid={testId}
      style={{ x: sx, y: sy }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={baseClass}
    >
      {children}
    </motion.button>
  );
}
