// Cactus Desk — make.fun entry "Post Your Agent's Desk on X, Most Viewed Wins"
// Round 3: the entry is a native video post on X (posted 2 Dec 2026, 06:19 WIB
// from the public account @xroot80). This program is the only thing the
// grader runs: it takes POST.json out of the repo and puts it in /output.
// The house then reads the post itself and counts its views — nothing this
// program writes about the post is scored.
//
// Run it locally the same way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22, standard library only, no dependencies.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function isPostUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^https:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+$/.test(value)
  );
}

mkdirSync(outputDir, { recursive: true });

const source = join(botDir, "POST.json");
const target = join(outputDir, "POST.json");
try {
  copyFileSync(source, target);
} catch (err) {
  fail(`Could not copy ${source}: ${(err as Error).message}`);
}

// The gate refuses a placeholder or malformed address, so check the copy
// before handing it over: it must name one real X status URL.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(target, "utf8"));
} catch (err) {
  fail(`Copied POST.json is not valid JSON: ${(err as Error).message}`);
}

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !isPostUrl((parsed as { url?: unknown }).url)
) {
  fail("POST.json does not name a real X post URL.");
}
