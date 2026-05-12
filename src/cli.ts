import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { crawlAppMagicProducts } from "./scrapers/appmagic.js";
import type { CrawlTarget } from "./types.js";

const args = process.argv.slice(2);
const outputFileIndex = args.findIndex((arg) => arg === "--output" || arg === "-o");
const outputFile = outputFileIndex >= 0 ? args[outputFileIndex + 1] : undefined;
const countIndex = args.findIndex((arg) => arg === "--count" || arg === "-c");
const count = countIndex >= 0 ? Number(args[countIndex + 1]) : undefined;
const filteredArgs = args.filter(
  (_, index) => index !== outputFileIndex && index !== outputFileIndex + 1 && index !== countIndex && index !== countIndex + 1
);
const input = filteredArgs[0] ?? "doc-requiremend.md";

if (!input) {
  console.error("Usage: npm run crawl -- [appmagic-url | urls.txt | doc-requiremend.md] [--output result.json]");
  process.exit(1);
}

const targets = await resolveTargets(input);
if (targets.length === 0) {
  console.error(`No AppMagic URLs found in ${input}`);
  process.exit(1);
}

const results = await crawlAppMagicProducts(targets);

if (outputFile) {
  const destination = path.resolve(outputFile);
  await writeFile(destination, JSON.stringify(results, null, 2), "utf8");
}

console.log(
  JSON.stringify(
    {
      crawled: results.length,
      apps: results.map((result) => ({
        storeApplicationId: result.storeApplicationId,
        unitedApplicationId: result.unitedApplicationId,
        appIds: result.appIds,
        directory: result.artifacts.directory,
        apiResponses: result.apiResponses.length,
        downloadedAssets: result.downloadedAssets.length
      })),
      savedTo: outputFile ? path.resolve(outputFile) : undefined
    },
    null,
    2
  )
);

async function resolveTargets(input: string): Promise<CrawlTarget[]> {
  if (input.startsWith("https://appmagic.rocks/")) {
  return [{ url: input, count }];
  }

  const text = await readFile(path.resolve(input), "utf8");
  const urls = [...text.matchAll(/https:\/\/appmagic\.rocks\/[^\s)'"]+/g)]
    .map((match) => match[0])
    .filter((url) => /^https:\/\/appmagic\.rocks\/(iphone|google-play)\//.test(url));
  return [...new Set(urls)].map((url) => ({ url, count }));
}
