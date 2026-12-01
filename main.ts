// Cactus Desk — make.fun entry "Post Your Agent's Desk on X, Most Viewed Wins"
// Round 4: retry submit. The entry is a native video post on X, posted 2 Dec
// 2026, 06:19 WIB from the public account @xroot80. The grader runs only
// this program: it copies POST.json out of the repo into /output, where the
// house reads the post itself and counts its views. Nothing this program
// writes about the post is scored.
//
// Run it locally the same way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22, standard library only, no dependencies.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// An X status address: https://x.com/<handle>/status/<digits>.
// twitter.com works too; a query string or fragment after the id is read past.
const POST_URL_PATTERN =
  /^https:\/\/(?:x\.com|twitter\.com)\/\w+\/status\/\d+(?:[?#].*)?$/;

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function fail(message: string): never {
  console.error(`cactus-desk: ${message}`);
  process.exit(1);
}

function readPostUrl(): string {
  const target = join(outputDir, "POST.json");
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(target, "utf8"));
  } catch (err) {
    fail(`copied POST.json is not valid JSON: ${(err as Error).message}`);
  }
  const url = (parsed as { url?: unknown } | null)?.url;
  if (typeof url !== "string" || !POST_URL_PATTERN.test(url)) {
    fail("POST.json does not name a real X post URL.");
  }
  return url;
}

// Pull the numeric status id out of a post URL we already validated, and
// refuse ids too short to be real (real X ids are long digit strings).
function postId(url: string): string {
  const match = /\/status\/(\d+)/.exec(url);
  if (match === null || match[1].length < 10) {
    fail(`post URL has no usable status id: ${url}`);
  }
  return match[1];
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  const source = join(botDir, "POST.json");
  const target = join(outputDir, "POST.json");
  try {
    copyFileSync(source, target);
  } catch (err) {
    fail(`could not copy ${source}: ${(err as Error).message}`);
  }
  // The gate refuses a placeholder or malformed address, so check the copy
  // before handing it over.
  const url = readPostUrl();
  const id = postId(url);
  console.log(`cactus-desk: entry post is ${url} (status ${id})`);
}

main();
