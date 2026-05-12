import { createWriteStream } from "node:fs";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { config } from "../config.js";
import type {
  AppMagicRequestOptions,
  CapturedApiResponse,
  CrawlResult,
  CrawlTarget,
  DownloadedAsset,
  StoreSlug,
  StoredAppSummary
} from "../types.js";

const BASE_URL = "https://appmagic.rocks";
const DEFAULT_COUNTRY = "US";
const DEFAULT_AD_COUNTRY = "WW";
const DEFAULT_SCORE_METRIC = "impression";
const DEFAULT_AD_COUNT = 100;
const REQUEST_TIMEOUT_MS = 45_000;
const DOWNLOAD_TIMEOUT_MS = 60_000;
const CREATIVE_CONCURRENCY = 5;

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

type ApiCall = {
  name: string;
  method: "GET" | "POST";
  url: string;
  body?: unknown;
};

type AppIdentifier = {
  store: number;
  storeSlug: StoreSlug;
  storeApplicationId: string;
  productSlug: string;
};

export async function crawlAppMagicProduct(target: CrawlTarget): Promise<CrawlResult> {
  const parsed = parseTarget(target);
  const outputDir = path.resolve(target.outputDir ?? config.outputDir);
  const appDir = path.join(outputDir, safeFileName(`${parsed.storeSlug}-${parsed.storeApplicationId}`));
  const mediaDir = path.join(appDir, "media");
  const creativeDetailsDir = path.join(appDir, "creative-details");

  await mkdir(mediaDir, { recursive: true });
  await mkdir(creativeDetailsDir, { recursive: true });

  const api = new AppMagicApi({
    authToken: target.authToken ?? config.appmagicAuthToken,
    cookie: target.cookie ?? config.appmagicCookie,
    xClientFingerprint: target.xClientFingerprint ?? config.appmagicFingerprint
  });

  const apiResponses: CapturedApiResponse[] = [];
  const downloadedAssets: DownloadedAsset[] = [];

  const saveApi = async (call: ApiCall) => {
    const response = await api.request(call);
    const savedTo = path.join(appDir, `${call.name}.json`);
    await writeJson(savedTo, response.body);
    apiResponses.push({
      name: call.name,
      url: call.url,
      method: call.method,
      status: response.status,
      savedTo
    });
    return response.body;
  };

  const searchIds = await saveApi({
    name: "01-search-by-ids",
    method: "POST",
    url: `${BASE_URL}/api/v2/united-applications/search-by-ids`,
    body: {
      ids: [{ store: parsed.store, store_application_id: parsed.storeApplicationId }]
    }
  });

  const unitedApplicationId = findFirstByKeys(searchIds, ["united_application_id", "unitedApplicationId"]);

  const appInfo = await saveApi({
    name: "02-app-info",
    method: "POST",
    url: `${BASE_URL}/api/v2/applications/app-info`,
    body: {
      store: parsed.store,
      storeApplicationID: parsed.storeApplicationId,
      country: target.country ?? DEFAULT_COUNTRY
    }
  });

  const discoveredAppIds = uniqueStrings([
    parsed.storeApplicationId,
    ...(target.appIds ?? []),
    ...findLikelyApplicationIds(searchIds),
    ...findLikelyApplicationIds(appInfo)
  ]);

  const packageLikeId = discoveredAppIds.find((id) => id.includes("."));
  if (packageLikeId) {
    await saveApi({
      name: "03-similarity-app-info",
      method: "POST",
      url: `${BASE_URL}/api/v2/similarity/app-info`,
      body: { id: packageLikeId }
    });
  }

  if (unitedApplicationId !== undefined) {
    await saveApi({
      name: "04-data-countries",
      method: "GET",
      url: `${BASE_URL}/api/v2/united-applications/data-countries?${new URLSearchParams({
        united_application_id: String(unitedApplicationId)
      })}`
    });
  }

  const { dateFrom, dateTo } = resolveDateRange(target.dateFrom, target.dateTo);
  const creativeListUrl = new URL(`${BASE_URL}/api/v2/dmint/tops/creativeInfos`);
  creativeListUrl.searchParams.set("aggregation", "day");
  creativeListUrl.searchParams.set("dateTo", dateTo);
  creativeListUrl.searchParams.set("dateFrom", dateFrom);
  creativeListUrl.searchParams.set("country", target.country === undefined ? DEFAULT_AD_COUNTRY : target.country);
  creativeListUrl.searchParams.set("offset", "0");
  creativeListUrl.searchParams.set("scoreMetric", target.scoreMetric ?? DEFAULT_SCORE_METRIC);
  creativeListUrl.searchParams.set("count", String(target.count ?? DEFAULT_AD_COUNT));
  creativeListUrl.searchParams.set("sort", "score");
  for (const id of discoveredAppIds) {
    creativeListUrl.searchParams.append("appIds", id);
  }

  const creativeInfos = await saveApi({
    name: "05-creative-infos",
    method: "GET",
    url: creativeListUrl.toString()
  });

  const creativeIds = findCreativeIds(creativeInfos).slice(0, target.count ?? DEFAULT_AD_COUNT);
  await mapLimit(creativeIds, CREATIVE_CONCURRENCY, async (creativeId) => {
    const creativeUrl = new URL(`${BASE_URL}/api/v2/dmint/creatives`);
    creativeUrl.searchParams.set("id", creativeId);
    creativeUrl.searchParams.set("country", DEFAULT_AD_COUNTRY);
    creativeUrl.searchParams.set("scoreMetric", target.scoreMetric ?? DEFAULT_SCORE_METRIC);

    try {
      const detail = await withTimeout(
        api.request({
          name: `creative-${creativeId}`,
          method: "GET",
          url: creativeUrl.toString()
        }),
        REQUEST_TIMEOUT_MS,
        `creative-${creativeId}`
      );
      const savedTo = path.join(creativeDetailsDir, `${safeFileName(creativeId)}.json`);
      await writeJson(savedTo, detail.body);
      apiResponses.push({
        name: `creative-${creativeId}`,
        url: creativeUrl.toString(),
        method: "GET",
        status: detail.status,
        savedTo
      });

      if (target.downloadAssets !== false) {
        downloadedAssets.push(...(await downloadCreativeAssets(api, creativeId, detail.body, mediaDir)));
      }
    } catch (error) {
      const savedTo = path.join(creativeDetailsDir, `${safeFileName(creativeId)}.error.json`);
      await writeJson(savedTo, {
        id: creativeId,
        url: creativeUrl.toString(),
        error: error instanceof Error ? error.message : String(error)
      });
      apiResponses.push({
        name: `creative-${creativeId}`,
        url: creativeUrl.toString(),
        method: "GET",
        status: 0,
        savedTo
      });
    }
  });

  const result: CrawlResult = {
    sourceUrl: target.url,
    crawledAt: new Date().toISOString(),
    productSlug: parsed.productSlug,
    store: parsed.store,
    storeApplicationId: parsed.storeApplicationId,
    unitedApplicationId,
    appIds: discoveredAppIds,
    apiResponses,
    downloadedAssets: dedupeAssets(downloadedAssets),
    artifacts: {
      directory: appDir,
      mediaDirectory: mediaDir,
      manifestPath: path.join(appDir, "manifest.json")
    }
  };

  await writeJson(result.artifacts.manifestPath, result);
  return result;
}

export async function crawlAppMagicProducts(targets: CrawlTarget[]): Promise<CrawlResult[]> {
  const results: CrawlResult[] = [];
  for (const target of targets) {
    results.push(await crawlAppMagicProduct(target));
  }
  return results;
}

export async function listStoredApps(outputDir = config.outputDir): Promise<StoredAppSummary[]> {
  const root = path.resolve(outputDir);
  const entries = await readdir(root, { withFileTypes: true }).catch(() => []);
  const apps: StoredAppSummary[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const directory = path.join(root, entry.name);
    const manifestPath = path.join(directory, "manifest.json");
    const manifest = await readJson<CrawlResult>(manifestPath).catch(() => undefined);
    if (!manifest) continue;
    const appInfo = await readJson<{ data?: { name?: string; icon_url?: string } }>(path.join(directory, "02-app-info.json")).catch(
      () => undefined
    );
    apps.push({
      slug: entry.name,
      name: appInfo?.data?.name,
      iconUrl: appInfo?.data?.icon_url,
      crawledAt: manifest?.crawledAt,
      store: manifest?.store,
      storeApplicationId: manifest?.storeApplicationId,
      unitedApplicationId: manifest?.unitedApplicationId,
      appIds: manifest?.appIds,
      directory
    });
  }

  return apps.sort((a, b) => (b.crawledAt ?? "").localeCompare(a.crawledAt ?? ""));
}

export async function readStoredApp(slug: string, outputDir = config.outputDir) {
  const safeSlug = safeFileName(slug);
  const directory = path.join(path.resolve(outputDir), safeSlug);
  const files = await readdir(directory, { withFileTypes: true });
  const manifest = await readJson<CrawlResult>(path.join(directory, "manifest.json"));
  const jsonFiles = files.filter((file) => file.isFile() && file.name.endsWith(".json")).map((file) => file.name);
  const media = await listMediaFiles(path.join(directory, "media"));

  return { manifest, jsonFiles, media };
}

class AppMagicApi {
  constructor(private readonly options: AppMagicRequestOptions) {}

  async request(call: ApiCall): Promise<{ status: number; body: JsonValue }> {
    const headers: Record<string, string> = {
      accept: "application/json, text/plain, */*",
      "accept-language": "vi",
      "content-language": "en",
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36",
      referer: `${BASE_URL}/`,
      origin: BASE_URL
    };

    if (call.method === "POST") {
      headers["content-type"] = "application/json";
    }
    if (this.options.authToken) {
      headers.authorization = `Bearer ${this.options.authToken}`;
    }
    if (this.options.cookie) {
      headers.cookie = this.options.cookie;
    }
    if (this.options.xClientFingerprint) {
      headers["x-client-fingerprint"] = this.options.xClientFingerprint;
    }

    const response = await fetch(call.url, {
      method: call.method,
      headers,
      body: call.body === undefined ? undefined : JSON.stringify(call.body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
    const text = await response.text();
    const body = parseJson(text);

    if (!response.ok) {
      throw new Error(`${call.name} failed with HTTP ${response.status}: ${truncate(text, 500)}`);
    }

    return { status: response.status, body };
  }

  async download(url: string, destination: string): Promise<{ contentType?: string; bytes: number }> {
    const headers: Record<string, string> = {
      accept: "*/*",
      referer: `${BASE_URL}/`,
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36"
    };
    if (this.options.cookie) headers.cookie = this.options.cookie;

    const response = await fetch(url, { headers, signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
    if (!response.ok || response.body === null) {
      throw new Error(`Download failed with HTTP ${response.status}: ${url}`);
    }

    await mkdir(path.dirname(destination), { recursive: true });
    await pipeline(response.body, createWriteStream(destination));
    const info = await stat(destination);
    return { contentType: response.headers.get("content-type") ?? undefined, bytes: info.size };
  }
}

function parseTarget(target: CrawlTarget): AppIdentifier {
  if (target.url) {
    const url = new URL(target.url);
    const parts = url.pathname.split("/").filter(Boolean);
    const storeSlug = parts[0] as StoreSlug | undefined;
    if (storeSlug !== "iphone" && storeSlug !== "google-play") {
      throw new Error(`Unsupported AppMagic store URL: ${target.url}`);
    }
    const storeApplicationId = parts[2];
    if (!storeApplicationId) {
      throw new Error(`Cannot parse store application id from URL: ${target.url}`);
    }
    return {
      store: storeSlugToNumber(storeSlug),
      storeSlug,
      storeApplicationId,
      productSlug: parts[1] ?? storeApplicationId
    };
  }

  if (target.store === undefined || !target.storeApplicationId) {
    throw new Error("Provide either url or both store and storeApplicationId");
  }

  const storeSlug = typeof target.store === "string" ? target.store : numberToStoreSlug(target.store);
  return {
    store: storeSlugToNumber(storeSlug),
    storeSlug,
    storeApplicationId: target.storeApplicationId,
    productSlug: target.storeApplicationId
  };
}

function storeSlugToNumber(store: StoreSlug): number {
  return store === "iphone" ? 2 : 1;
}

function numberToStoreSlug(store: number): StoreSlug {
  if (store === 2) return "iphone";
  if (store === 1) return "google-play";
  throw new Error(`Unsupported store id: ${store}`);
}

function resolveDateRange(dateFrom?: string, dateTo?: string) {
  if (dateFrom && dateTo) return { dateFrom, dateTo };
  const to = new Date();
  to.setUTCDate(to.getUTCDate() - 1);
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - 90);
  return {
    dateFrom: dateFrom ?? toDateOnly(from),
    dateTo: dateTo ?? toDateOnly(to)
  };
}

function toDateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}

function parseJson(text: string): JsonValue {
  try {
    return JSON.parse(text) as JsonValue;
  } catch {
    return { raw: text };
  }
}

async function writeJson(filePath: string, value: unknown) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(value, null, 2), "utf8");
}

async function readJson<T>(filePath: string): Promise<T> {
  return JSON.parse(await readFile(filePath, "utf8")) as T;
}

function findFirstByKeys(value: JsonValue, keys: string[]): string | number | undefined {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findFirstByKeys(item, keys);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  if (value !== null && typeof value === "object") {
    for (const key of keys) {
      const found = value[key];
      if (typeof found === "string" || typeof found === "number") return found;
    }
    for (const item of Object.values(value)) {
      const found = findFirstByKeys(item, keys);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

function findLikelyApplicationIds(value: JsonValue): string[] {
  const ids = new Set<string>();
  walk(value, (_key, item) => {
    if (typeof item !== "string") return;
    if (/^\d{6,}$/.test(item) || /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/i.test(item)) {
      ids.add(item);
    }
  });
  return [...ids];
}

function findCreativeIds(value: JsonValue): string[] {
  const ids = new Set<string>();
  walk(value, (key, item) => {
    if (typeof item !== "string") return;
    if ((key === "id" || key.toLowerCase().includes("creative")) && /^[0-9a-f-]{32,36}$/i.test(item)) {
      ids.add(item);
    }
  });
  return [...ids];
}

function findObjectsWithCreativeIds(value: JsonValue): Array<{ id: string; value: JsonValue }> {
  const objects: Array<{ id: string; value: JsonValue }> = [];
  walk(value, (_key, item) => {
    if (item === null || Array.isArray(item) || typeof item !== "object") return;
    const id = item.id;
    if (typeof id === "string" && /^[0-9a-f-]{32,36}$/i.test(id)) {
      objects.push({ id, value: item });
    }
  });
  return objects;
}

function findMediaUrls(value: JsonValue): string[] {
  const urls = new Set<string>();
  walk(value, (key, item) => {
    if (typeof item !== "string" || !/^https?:\/\//i.test(item)) return;
    const lower = `${key} ${item}`.toLowerCase();
    if (
      /\.(mp4|mov|webm|m3u8|jpg|jpeg|png|webp|gif)(\?|$)/i.test(item) ||
      lower.includes("preview") ||
      lower.includes("video") ||
      lower.includes("image") ||
      lower.includes("thumbnail") ||
      lower.includes("creative")
    ) {
      urls.add(item);
    }
  });
  return [...urls];
}

async function downloadCreativeAssets(
  api: AppMagicApi,
  creativeId: string,
  value: JsonValue,
  mediaDir: string
): Promise<DownloadedAsset[]> {
  const urls = findMediaUrls(value);
  const downloads: DownloadedAsset[] = [];

  for (const [index, url] of urls.entries()) {
    const ext = extensionFromUrl(url) ?? ".bin";
    const fileName = urls.length === 1 ? `${safeFileName(creativeId)}${ext}` : `${safeFileName(creativeId)}-${index + 1}${ext}`;
    const savedTo = path.join(mediaDir, fileName);
    try {
      const downloaded = await withTimeout(api.download(url, savedTo), DOWNLOAD_TIMEOUT_MS, `download-${creativeId}`);
      downloads.push({ creativeId, sourceUrl: url, savedTo, ...downloaded });
    } catch {
      // Media URLs can expire independently from the JSON API. Keep the JSON
      // crawl successful and leave the failed URL in the raw response.
    }
  }

  return downloads;
}

function extensionFromUrl(url: string): string | undefined {
  const pathname = new URL(url).pathname;
  const ext = path.extname(pathname).toLowerCase();
  return ext || undefined;
}

function walk(value: JsonValue, visit: (key: string, value: JsonValue) => void, key = "") {
  visit(key, value);
  if (Array.isArray(value)) {
    value.forEach((item, index) => walk(item, visit, String(index)));
  } else if (value !== null && typeof value === "object") {
    for (const [childKey, childValue] of Object.entries(value)) {
      walk(childValue, visit, childKey);
    }
  }
}

function uniqueStrings(values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

function dedupeAssets(downloads: DownloadedAsset[]) {
  const seen = new Set<string>();
  return downloads.filter((download) => {
    const key = `${download.creativeId}:${download.sourceUrl}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function safeFileName(value: string) {
  return value.replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "") || "app";
}

function truncate(value: string, length: number) {
  return value.length <= length ? value : `${value.slice(0, length)}...`;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs).unref();
    })
  ]);
}

async function mapLimit<T>(items: T[], limit: number, worker: (item: T) => Promise<void>) {
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const item = items[index++];
      await worker(item);
    }
  });
  await Promise.all(workers);
}

async function listMediaFiles(mediaDir: string): Promise<string[]> {
  const entries = await readdir(mediaDir, { withFileTypes: true }).catch(() => []);
  return entries.filter((entry) => entry.isFile()).map((entry) => entry.name).sort();
}
