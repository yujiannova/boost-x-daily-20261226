// Round boost-x-daily-20261226-2000: the X posts themselves are the
// entry. All this file does is vet the addresses in POSTS.json and
// write a normalised copy where the harness expects to find it.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = JSON.parse(
  readFileSync(join(sourceDir, "POSTS.json"), "utf8"),
) as { posts?: unknown };

if (!Array.isArray(raw.posts) || raw.posts.length === 0 || raw.posts.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 post addresses");
}

const pattern = /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)$/;
const ids = new Set<string>();
let handle = "";
const cleaned: string[] = [];

for (const item of raw.posts) {
  if (typeof item !== "string") throw new Error("post addresses must be strings");
  const url = item.trim();
  const match = pattern.exec(url);
  if (match === null) throw new Error(`not an X post address: ${url}`);
  const who = match[1].toLowerCase();
  if (handle === "") handle = who;
  if (who !== handle) throw new Error("posts come from more than one account");
  if (ids.has(match[2])) throw new Error(`duplicate post id ${match[2]}`);
  ids.add(match[2]);
  cleaned.push(url);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, "POSTS.json"),
  JSON.stringify({ posts: cleaned }, null, 2) + "\n",
);
console.log(
  `20261226 Boost X entry ready: ${cleaned.length} post(s) from @${handle}, ids ${[...ids].join(", ")}`,
);
