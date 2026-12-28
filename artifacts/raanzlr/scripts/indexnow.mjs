/**
 * Tell search engines which pages changed. Run by hand after a deploy:
 *
 *   pnpm indexnow              submit the changed pages
 *   pnpm indexnow --dry-run    list them, submit nothing
 *   pnpm indexnow --baseline   record the live pages as already known, submit nothing
 *
 * IndexNow reaches Bing and the other engines that support it, not Google.
 * Protocol: https://www.indexnow.org/documentation
 *
 * The script reads the live sitemaps and pages, so it needs no local build and
 * also picks up articles published from /admin. A page counts as changed when
 * its title, description or the text inside <main> differs from the hash in
 * indexnow-state.json. That file is updated after an accepted submission:
 * commit it with your next change.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITE = "https://raanzlr.com";
const ENDPOINT = "https://api.indexnow.org/indexnow";
/** Public by design: engines read it at SITE/KEY.txt (public/KEY.txt here) to confirm who is asking. */
const KEY = "27c41fafab1e7cf1b44143b7711b5013";
const STATE_FILE = fileURLToPath(new URL("./indexnow-state.json", import.meta.url));
const PARALLEL = 8;

const dryRun = process.argv.includes("--dry-run");
const baseline = process.argv.includes("--baseline");

function stop(message) {
  console.error(`indexnow: ${message}`);
  process.exit(1);
}

async function get(url) {
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
  if (response.status !== 200) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

const locations = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());

/** What a reader or a search result shows. Markup, scripts and spacing are left out. */
function fingerprint(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*)<\/main>/)?.[1];
  if (!main) throw new Error("no <main> in the page");
  const title = html.match(/<title[^>]*>([^<]*)/)?.[1] ?? "";
  const description = html.match(/<meta[^>]*name="description"[^>]*>/)?.[0].match(/content="([^"]*)"/)?.[1] ?? "";
  const text = main
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, "")
    .replace(/<!--[\s\S]*?-->|<[^>]+>/g, "");
  return createHash("sha256")
    .update([title, description, text].map((part) => part.replace(/\s+/g, "")).join("\n"))
    .digest("hex")
    .slice(0, 16);
}

/** Live pages by path. A page that does not open is reported and left as it was. */
async function readLivePages() {
  const sitemaps = locations(await get(`${SITE}/sitemap.xml`));
  const urls = (await Promise.all(sitemaps.map(get))).flatMap(locations);
  if (!urls.length) throw new Error("the sitemaps list no pages");

  const pages = new Map();
  const failed = new Set();
  const queue = [...urls];
  const worker = async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      const path = url.slice(SITE.length);
      try {
        pages.set(path, fingerprint(await get(url)));
      } catch (error) {
        failed.add(path);
        console.warn(`indexnow: skipped ${path} (${error.message})`);
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  return { pages, failed };
}

const saveState = (state) =>
  writeFileSync(STATE_FILE, `${JSON.stringify(Object.fromEntries([...state].sort()), null, 2)}\n`);

const known = new Map(existsSync(STATE_FILE) ? Object.entries(JSON.parse(readFileSync(STATE_FILE, "utf8"))) : []);
const { pages, failed } = await readLivePages().catch((error) => stop(`could not read ${SITE}: ${error.message}`));
if (failed.size) process.exitCode = 1;

/** The next state: every live page, plus the old entry of a page that did not open. */
const next = new Map(pages);
for (const path of failed) if (known.has(path)) next.set(path, known.get(path));

if (baseline) {
  saveState(next);
  console.log(`indexnow: recorded ${pages.size} live pages, submitted nothing.`);
  process.exit();
}

const added = [...pages.keys()].filter((path) => !known.has(path));
const updated = [...pages.keys()].filter((path) => known.has(path) && known.get(path) !== pages.get(path));
const removed = [...known.keys()].filter((path) => !next.has(path));
const changed = [...added, ...updated, ...removed];

for (const [label, paths] of Object.entries({ added, updated, removed })) {
  for (const path of paths) console.log(`  ${label.padEnd(8)}${path}`);
}
console.log(
  `indexnow: ${pages.size} live pages, ${added.length} added, ${updated.length} updated, ${removed.length} removed.`,
);
if (dryRun || !changed.length) process.exit();

const liveKey = await get(`${SITE}/${KEY}.txt`).catch(() => "");
if (liveKey.trim() !== KEY) stop(`${SITE}/${KEY}.txt is not live yet. Deploy first, then run this again.`);

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: changed.map((path) => SITE + path),
  }),
  signal: AbortSignal.timeout(30_000),
}).catch((error) => stop(`could not reach ${ENDPOINT}: ${error.message}. Nothing was recorded.`));

// 200: accepted. 202: accepted, the key is still being checked.
if (response.status !== 200 && response.status !== 202) {
  stop(`refused with HTTP ${response.status}: ${(await response.text()).slice(0, 300)} Nothing was recorded.`);
}
saveState(next);
console.log(`indexnow: submitted ${changed.length} pages (HTTP ${response.status}). Commit scripts/indexnow-state.json.`);
