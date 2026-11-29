#!/usr/bin/env node
/**
 * Generate one Higgsfield illustration for an insight post, in the house
 * style, and save it as a light web image.
 *
 *   node tools/insights/hf-image.mjs --out <file.jpg|.webp|.png> --prompt "<subject>"
 *   node tools/insights/hf-image.mjs --out <file> --prompt-file <subject.txt>
 *   node tools/insights/hf-image.mjs --check     # can Higgsfield be used right now?
 *
 * - Uses the `higgsfield` command line tool. The Claude connector for
 *   Higgsfield can only read the balance and past results; it cannot generate.
 *   The tool has to be signed in once on this machine (`higgsfield auth login`).
 * - You write the subject only (what the picture shows). The house style is
 *   added here so every picture matches: deep navy ground, cyan light, no
 *   text, no people.
 * - The 2K PNG is downloaded, cropped to 16:9, resized to 1600x900 and saved
 *   in the format of --out with ffmpeg (about 100 to 250 KB, small enough for
 *   submit-draft.mjs to inline). Without ffmpeg the PNG is saved untouched
 *   next to --out and the result URL is printed for the post to reference.
 * - Exit codes: 0 saved. 2 Higgsfield cannot be used (not installed, signed
 *   out, out of credits): fall back to cover.mjs. 1 anything else.
 */
import { spawnSync, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync, rmSync } from "node:fs";
import { delimiter, dirname, extname, join, resolve } from "node:path";

const MODEL = "gpt_image_2_6";
const WIDTH = 1600;
const HEIGHT = 900;
const MIN_CREDITS = 4;

export const HOUSE_STYLE =
  " Editorial technology illustration for a business article. Thin luminous line work and softly glowing" +
  " translucent shapes on a deep navy, almost black ground (#060B14). Cyan (#27D8FF) and electric blue are the" +
  " only colours. Clean, minimal, calm composition with generous dark space around the subject, subject centred," +
  " slight depth, soft glow, crisp edges. Wide 16:9 frame. Strictly no text, no letters, no numbers, no logos," +
  " no labels, no interface words, no watermarks, no people, no faces, no hands, no robots, no flags." +
  " No yellow, orange, green, red, purple or warm tones.";

function fail(code, message) {
  console.error(message);
  process.exit(code);
}

function option(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

/** Run the Higgsfield tool. Prefers its script entry so no shell is involved. */
function higgsfield(args, input) {
  const options = { encoding: "utf8", input, timeout: 12 * 60 * 1000, maxBuffer: 16 * 1024 * 1024 };
  for (const dir of (process.env.PATH ?? "").split(delimiter)) {
    if (!dir) continue;
    const entry = join(dir, "node_modules", "@higgsfield", "cli", "bin", "higgsfield.js");
    if (existsSync(entry)) return spawnSync(process.execPath, [entry, ...args], options);
  }
  // Installed some other way: every argument here is a plain token, and the
  // prompt travels on stdin, so a shell cannot misread anything.
  return spawnSync("higgsfield", args, { ...options, shell: true });
}

const UNAVAILABLE = /not authenticated|session expired|insufficient|not enough credits|upgrade|not recognized|not found|ENOENT/i;

function credits() {
  const res = higgsfield(["account", "status"]);
  const text = `${res.stdout ?? ""}${res.stderr ?? ""}`;
  if (res.error || res.status !== 0) {
    fail(2, `HIGGSFIELD UNAVAILABLE: the higgsfield tool is missing or signed out (run "higgsfield auth login" once). ${text.trim().slice(0, 200)}`);
  }
  const found = text.match(/([\d,]+)\s+credits/i);
  return found ? Number(found[1].replace(/,/g, "")) : NaN;
}

const left = credits();
if (Number.isFinite(left) && left < MIN_CREDITS) {
  fail(2, `HIGGSFIELD UNAVAILABLE: only ${left} credits left.`);
}
if (process.argv.includes("--check")) {
  console.log(`Higgsfield ready: ${Number.isFinite(left) ? left : "unknown"} credits.`);
  process.exit(0);
}

const out = option("out");
const promptFile = option("prompt-file");
const subject = (promptFile ? readFileSync(promptFile, "utf8") : option("prompt") ?? "").trim();
if (!out || !subject) {
  fail(1, 'usage: node tools/insights/hf-image.mjs --out <file.jpg|.webp|.png> --prompt "<subject>" | --check');
}
const target = resolve(out);
const format = extname(target).toLowerCase();
if (![".jpg", ".jpeg", ".webp", ".png"].includes(format)) fail(1, "--out must end in .jpg, .webp or .png");
mkdirSync(dirname(target), { recursive: true });

const job = higgsfield(
  ["generate", "create", option("model") ?? MODEL, "--aspect_ratio", "16:9", "--resolution", "2k", "--quality", "high", "--wait", "--wait-timeout", "8m", "--json"],
  subject + HOUSE_STYLE,
);
const answer = `${job.stdout ?? ""}`;
const url = answer.match(/"result_url"\s*:\s*"([^"]+)"/)?.[1];
if (!url) {
  const said = `${answer} ${job.stderr ?? ""}`.replace(/\s+/g, " ").trim().slice(0, 400);
  fail(UNAVAILABLE.test(said) ? 2 : 1, `${UNAVAILABLE.test(said) ? "HIGGSFIELD UNAVAILABLE" : "Generation failed"}: ${said || "no result"}`);
}

const res = await fetch(url);
if (!res.ok) fail(1, `Download failed (${res.status}) for the generated image.`);
const raw = target.replace(/\.[^.]+$/, ".raw.png");
writeFileSync(raw, Buffer.from(await res.arrayBuffer()));

const fit = `scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=increase:flags=lanczos,crop=${WIDTH}:${HEIGHT}`;
const encode = {
  ".jpg": ["-q:v", "2", "-pix_fmt", "yuvj444p"],
  ".jpeg": ["-q:v", "2", "-pix_fmt", "yuvj444p"],
  ".webp": ["-c:v", "libwebp", "-quality", "88", "-compression_level", "6"],
  ".png": [],
}[format];

let saved = target;
try {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-vf", fit, "-frames:v", "1", ...encode, target], { stdio: "pipe" });
  if (!process.argv.includes("--keep-raw")) rmSync(raw, { force: true });
} catch {
  // No ffmpeg on this machine: keep the original PNG and say so.
  saved = raw;
  console.error("ffmpeg is not available: kept the original PNG. Reference result_url in the post instead of the local file.");
}

console.log(JSON.stringify({ out: saved, bytes: statSync(saved).size, result_url: url }));
