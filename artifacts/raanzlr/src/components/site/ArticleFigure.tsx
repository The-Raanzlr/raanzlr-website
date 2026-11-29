import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Pause, Play, Sparkles } from "lucide-react";
import { EASE_OUT } from "../../lib/motion";

/**
 * ArticleFigure: a picture or a short silent clip inside an article, in a
 * rounded frame with its caption, credit and "AI generated" note underneath.
 *
 * The frame wipes open from the bottom the first time it scrolls into view
 * while the picture settles from a slight scale. Unlike RevealImage the
 * picture is never cropped: the frame starts at 16:9 (the house format, so
 * the page does not jump) and takes the picture's own proportions once they
 * are known. A portrait picture is held to a narrower frame.
 *
 * A clip plays muted and looped with the picture as its poster, but only
 * while it is on screen, and a 44px control pauses it. Under reduced motion
 * it does not start by itself; the same control plays it.
 *
 * The hidden state is inline (`opacity:0` plus the clip), and index.css
 * un-hides both when scripting is off. Under reduced motion the frame fades.
 *
 * Props
 * - image        picture src (also the clip's poster)
 * - video        clip src (mp4 or webm); shown in place of the picture
 * - alt          alt text for the picture, or the clip's accessible name
 * - caption      caption text, already in the reader's language
 * - credit       { label, url? } for media that is not Raanzlr's own
 * - aiGenerated  show the "AI generated" note
 * - isAr         Arabic labels
 * - className    extra classes for the <figure>, for example margins
 */
export interface ArticleFigureProps {
  image?: string;
  video?: string;
  alt: string;
  caption?: string;
  credit?: { label: string; url?: string };
  aiGenerated?: boolean;
  isAr: boolean;
  className?: string;
}

const OPEN = "inset(0% 0% 0% 0%)";
const CLOSED = "inset(100% 0% 0% 0%)";
const HOUSE_RATIO = 16 / 9;

export default function ArticleFigure({
  image,
  video,
  alt,
  caption,
  credit,
  aiGenerated = false,
  isAr,
  className = "my-fib-34",
}: ArticleFigureProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const onScreen = useInView(ref, { margin: "8% 0px 8% 0px" });

  const [ratio, setRatio] = useState(HOUSE_RATIO);
  const [playing, setPlaying] = useState(false);
  // null until the reader touches the control; then their choice wins.
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);

  const fit = (w: number, h: number) => {
    if (w > 0 && h > 0) setRatio(w / h);
  };

  // A cached picture can finish loading before React attaches onLoad.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete) fit(img.naturalWidth, img.naturalHeight);
  }, []);

  // The clip runs only while it can be seen.
  useEffect(() => {
    const clip = videoRef.current;
    if (!clip) return;
    const wanted = choice === "play" || (choice === null && !reduce);
    if (onScreen && wanted) {
      clip.muted = true;
      clip.play().catch(() => {
        /* autoplay refused: the poster stays and the control still works */
      });
    } else {
      clip.pause();
    }
  }, [onScreen, choice, reduce]);

  const hasCaption = Boolean(caption || credit || aiGenerated);
  const portrait = ratio < 0.92;
  const generatedNote = isAr
    ? video
      ? "مولّد بالذكاء الاصطناعي"
      : "مولّدة بالذكاء الاصطناعي"
    : "AI generated";
  const toggleLabel = playing
    ? isAr
      ? "إيقاف الفيديو مؤقتاً"
      : "Pause video"
    : isAr
      ? "تشغيل الفيديو"
      : "Play video";

  if (!image && !video) return null;

  return (
    <figure className={className}>
      <div
        ref={ref}
        className="relative mx-auto w-full"
        style={{ aspectRatio: String(ratio), maxWidth: portrait ? "30rem" : undefined }}
      >
        <motion.div
          className="reveal-clip absolute inset-0 overflow-clip rounded-2xl border border-rule bg-paper-3"
          initial={{ opacity: 0, clipPath: CLOSED }}
          animate={seen ? { opacity: 1, clipPath: OPEN } : { opacity: 0, clipPath: CLOSED }}
          transition={
            reduce
              ? { clipPath: { duration: 0 }, opacity: { duration: 0.3 } }
              : { clipPath: { duration: 1.15, ease: EASE_OUT }, opacity: { duration: 0.25 } }
          }
        >
          <motion.div
            className="h-full w-full"
            initial={{ scale: 1.08 }}
            animate={{ scale: seen ? 1 : 1.08 }}
            transition={reduce ? { duration: 0 } : { duration: 1.6, ease: EASE_OUT }}
          >
            {video ? (
              <video
                ref={videoRef}
                src={video}
                poster={image || undefined}
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={alt}
                onLoadedMetadata={(e) => fit(e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                ref={imgRef}
                src={image}
                alt={alt}
                width={1600}
                height={900}
                loading="lazy"
                decoding="async"
                onLoad={(e) => fit(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
                className="h-full w-full object-cover"
              />
            )}
          </motion.div>

          {video ? (
            <button
              type="button"
              onClick={() => setChoice(playing ? "pause" : "play")}
              aria-label={toggleLabel}
              className="dark absolute bottom-3 end-3 flex h-11 w-11 items-center justify-center rounded-full border border-rule-strong bg-canvas/75 text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              {playing ? (
                <Pause aria-hidden className="h-4 w-4" />
              ) : (
                <Play aria-hidden className="h-4 w-4 translate-x-px" />
              )}
            </button>
          ) : null}
        </motion.div>
      </div>

      {hasCaption ? (
        <figcaption
          className="mx-auto mt-fib-13 flex flex-wrap items-center gap-x-fib-13 gap-y-fib-5 text-sm leading-relaxed text-ink-3"
          style={{ maxWidth: portrait ? "30rem" : undefined }}
        >
          {caption ? <span className="text-ink-2">{caption}</span> : null}
          {credit ? (
            <span>
              {isAr ? "المصدر: " : "Credit: "}
              {credit.url ? (
                <a
                  href={credit.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm underline decoration-rule-strong underline-offset-[3px] hover:text-ink hover:decoration-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                >
                  {credit.label}
                </a>
              ) : (
                credit.label
              )}
            </span>
          ) : null}
          {aiGenerated ? (
            <span className="inline-flex min-h-7 items-center gap-fib-5 rounded-full border border-rule-strong px-fib-8 text-xs font-medium leading-none text-ink-2">
              <Sparkles aria-hidden className="h-3.5 w-3.5 text-signal-text" />
              {generatedNote}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
