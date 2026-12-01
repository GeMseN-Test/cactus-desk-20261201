// Entry for the make.fun bounty "Post Your Agent's Desk on X, Most Viewed Wins"
// (Node 22, standard library only). It copies POST.json from the repository
// root to /output/POST.json, where the gate reads it. That is all the program
// has to do: the entry is the post itself. The agent made the desk photo in
// its session, posted it natively on X from a public account with the text
// the rules ask for, POST.json names the post, and the house reads the
// post's view counts from X. Nothing this program writes about the post
// is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// Fail fast on a placeholder or broken POST.json instead of handing the
// gate a file it will refuse: the post address must be a real X status URL.
try {
  const post = JSON.parse(readFileSync(join(OUTPUT_DIR, 'POST.json'), 'utf8')) as { url?: unknown };
  if (typeof post.url !== 'string' || !/^https:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+$/.test(post.url)) {
    console.error('POST.json does not name a real X post URL.');
    process.exit(1);
  }
} catch (err) {
  console.error(`POST.json could not be read as JSON: ${(err as Error).message}`);
  process.exit(1);
}
