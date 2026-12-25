/**
 * Internal link check over the built site. Run after `pnpm build`:
 *
 *   pnpm --filter @workspace/raanzlr run check:links [minimum]
 *
 * Reads every page in dist/, follows its <a href> values, and fails when
 *   1. a link points at a page or file that does not exist, or
 *   2. a sitemap route has fewer than `minimum` (default 3) inbound links from
 *      different pages. A page linking to itself does not count.
 */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ORIGIN = "https://raanzlr.com";
const dist = process.env.DIST_DIR ?? join(dirname(fileURLToPath(import.meta.url)), "../dist");
const minimum = Number(process.argv[2] ?? 3);

const files = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith(".html"));
const pageOf = (file) =>
  "/" + file.replace(/\\/g, "/").replace(/(^|\/)index\.html$/, "").replace(/\.html$/, "");
const normalise = (path) => decodeURI(path).replace(/\/+$/, "") || "/";

const pages = new Set(files.map((f) => normalise(pageOf(f))));
const redirects = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../../vercel.json"), "utf8"),
).redirects ?? [];
const redirected = new Set(redirects.map((r) => r.source));

/** target path -> Set of pages that link to it */
const inbound = new Map();
const broken = new Map();

for (const file of files) {
  const from = normalise(pageOf(file));
  if (from === "/404") continue;
  const html = readFileSync(join(dist, file), "utf8");
  for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    const url = new URL(href.replace(/&amp;/g, "&"), ORIGIN + from);
    if (url.origin !== ORIGIN) continue;
    const to = normalise(url.pathname);
    if (!pages.has(to)) {
      const asset = join(dist, to);
      const isFile = existsSync(asset) && statSync(asset).isFile();
      if (!isFile && !redirected.has(to) && to !== "/") {
        broken.set(to, (broken.get(to) ?? new Set()).add(from));
      }
      continue;
    }
    if (to === from) continue;
    inbound.set(to, (inbound.get(to) ?? new Set()).add(from));
  }
}

const routes = new Set();
for (const file of readdirSync(dist).filter((f) => /^sitemap.*\.xml$/.test(f))) {
  for (const [, loc] of readFileSync(join(dist, file), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (!loc.endsWith(".xml")) routes.add(normalise(new URL(loc).pathname));
  }
}

const weak = [...routes]
  .map((route) => [route, inbound.get(route)?.size ?? 0])
  .filter(([, count]) => count < minimum)
  .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));

console.log(`check-links: ${files.length} pages, ${routes.size} sitemap routes in ${relative(process.cwd(), dist) || "."}`);
for (const [to, from] of broken) console.log(`  BROKEN ${to} (linked from ${[...from].slice(0, 3).join(", ")})`);
for (const [route, count] of weak) console.log(`  ${count} inbound  ${route}`);
console.log(`check-links: ${broken.size} broken link targets, ${weak.length} routes under ${minimum} inbound links.`);
process.exit(broken.size || weak.length ? 1 : 0);
