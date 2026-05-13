import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { CrawlResult, StoredAppSummary } from "./types.js";

const DRIVE_API = "https://www.googleapis.com/drive/v3";
const FOLDER_MIME = "application/vnd.google-apps.folder";

type DriveFile = {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
};

type DriveConfig = {
  folderId: string;
  apiKey: string;
};

type DriveWriteConfig = {
  folderId: string;
  accessToken: string;
};

type DriveUploadStats = {
  createdFolders: number;
  uploadedFiles: number;
  updatedFiles: number;
};

type DriveAppFolders = {
  appFolder: DriveFile;
  children: DriveFile[];
  mediaFolder?: DriveFile;
  detailsFolder?: DriveFile;
  mediaFiles: DriveFile[];
  detailFiles: DriveFile[];
};

const cache = new Map<string, { expiresAt: number; value: unknown }>();
const CACHE_TTL_MS = 10 * 60 * 1000;

export function isDriveConfigured(folderId?: string, apiKey?: string) {
  return Boolean(resolveDriveFolderId(folderId) && apiKey);
}

export function resolveDriveFolderId(input?: string) {
  if (!input) return undefined;
  const raw = input.trim();
  if (!raw) return undefined;
  if (/^[a-zA-Z0-9_-]{10,}$/.test(raw)) return raw;

  try {
    const url = new URL(raw);
    const fromPath = url.pathname.match(/\/folders\/([a-zA-Z0-9_-]+)/)?.[1];
    if (fromPath) return fromPath;
    const fromIdParam = url.searchParams.get("id");
    if (fromIdParam && /^[a-zA-Z0-9_-]{10,}$/.test(fromIdParam)) return fromIdParam;
  } catch {
    return undefined;
  }

  return undefined;
}

export async function listDriveApps(config: DriveConfig): Promise<StoredAppSummary[]> {
  return cached(`apps:${config.folderId}`, async () => listDriveAppsUncached(config));
}

async function listDriveAppsUncached(config: DriveConfig): Promise<StoredAppSummary[]> {
  const appFolders = await listDriveAppFolders(config);
  const summaries: Array<StoredAppSummary | undefined> = await Promise.all(
    appFolders.map(async (app) => {
      const manifestFile = app.children.find((file) => file.name === "manifest.json");
      if (!manifestFile) return undefined;
      const manifest = await fetchDriveJson<CrawlResult>(config, manifestFile.id);
      const appInfoFile = app.children.find((file) => file.name === "02-app-info.json");
      const appInfo = appInfoFile ? await fetchDriveJson<any>(config, appInfoFile.id).catch(() => undefined) : undefined;
      return {
        slug: app.appFolder.name,
        name: appInfo?.data?.name,
        iconUrl: appInfo?.data?.icon_url,
        crawledAt: manifest.crawledAt,
        store: manifest.store,
        storeApplicationId: manifest.storeApplicationId,
        unitedApplicationId: manifest.unitedApplicationId,
        appIds: manifest.appIds,
        directory: `drive://${app.appFolder.id}`
      };
    })
  );

  return summaries
    .filter(isStoredAppSummary)
    .sort((a, b) => (b.crawledAt ?? "").localeCompare(a.crawledAt ?? ""));
}

function isStoredAppSummary(value: StoredAppSummary | undefined): value is StoredAppSummary {
  return value !== undefined;
}

export async function readDriveStoredApp(config: DriveConfig, slug: string) {
  return cached(`stored:${config.folderId}:${slug}`, async () => readDriveStoredAppUncached(config, slug));
}

async function readDriveStoredAppUncached(config: DriveConfig, slug: string) {
  const app = await getDriveAppFolder(config, slug);
  const manifestFile = requireChild(app.children, "manifest.json", slug);
  const manifest = await fetchDriveJson<CrawlResult>(config, manifestFile.id);
  const jsonFiles = app.children.filter((file) => file.mimeType !== FOLDER_MIME && file.name.endsWith(".json")).map((file) => file.name);
  const media = app.mediaFiles.map((file) => file.name).sort();

  return { manifest, jsonFiles, media };
}

export async function readDriveDashboardData(config: DriveConfig, slug: string) {
  return cached(`dashboard:${config.folderId}:${slug}`, async () => readDriveDashboardDataUncached(config, slug));
}

async function readDriveDashboardDataUncached(config: DriveConfig, slug: string) {
  const app = await getDriveAppFolder(config, slug);
  const childByName = new Map(app.children.map((file) => [file.name, file]));
  const manifest = await fetchDriveJson<CrawlResult>(config, requireChild(app.children, "manifest.json", slug).id);
  const appInfoRaw = await fetchOptionalDriveJson<any>(config, childByName.get("02-app-info.json")?.id, {});
  const countriesRaw = await fetchOptionalDriveJson<any>(config, childByName.get("04-data-countries.json")?.id, []);
  const creativeInfosRaw = await fetchOptionalDriveJson<any>(config, childByName.get("05-creative-infos.json")?.id, {});
  const appInfo = appInfoRaw?.data ?? appInfoRaw;
  const countries = Array.isArray(countriesRaw) ? countriesRaw : countriesRaw?.data ?? [];
  const creativeInfos = Array.isArray(creativeInfosRaw) ? creativeInfosRaw : creativeInfosRaw?.data ?? [];
  const details = await readDriveCreativeDetails(config, app.detailFiles);
  const detailById = new Map(details.map((detail) => [detail.id, detail]));
  const mediaByCreative = groupDriveMediaByCreative(config, app.mediaFiles);
  const appName = appInfo?.name ?? manifest.storeApplicationId;

  const ads = creativeInfos.map((creative: Record<string, any>) => {
    const id = String(creative.id ?? "");
    const detail = detailById.get(id);
    const raw = detail?.raw ?? {};
    const fullCreative = (detail?.creative ?? creative) as Record<string, any>;
    const mediaSet = mediaByCreative.get(id) ?? { images: [], videos: [], files: [] };
    return {
      ...fullCreative,
      id,
      appName,
      duration: Number(fullCreative.videoInfo?.duration ?? creative.videoInfo?.duration ?? 0),
      localVideo: mediaSet.videos[0],
      localPreview: mediaSet.images[0],
      localFiles: mediaSet.files,
      history: detail?.history ?? [],
      apps: detail?.apps ?? [],
      countries: detail?.countries ?? [],
      networks: detail?.networks ?? [],
      sources: detail?.ad_sources ?? [],
      platforms: detail?.platforms ?? [],
      raw
    };
  });

  return {
    slug,
    manifest,
    appInfo,
    countries: sortByNumber(countries, "Last30DaysRevenue"),
    ads,
    media: app.mediaFiles.map((file) => file.name).sort(),
    mediaLinks: app.mediaFiles
      .map((file) => ({ name: file.name, url: driveMediaUrl(config, file.id) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    jsonFiles: app.children.filter((file) => file.mimeType !== FOLDER_MIME && file.name.endsWith(".json")).map((file) => file.name).sort(),
    jsonFileLinks: app.children
      .filter((file) => file.mimeType !== FOLDER_MIME && file.name.endsWith(".json"))
      .map((file) => ({ name: file.name, url: driveMediaUrl(config, file.id) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    totals: {
      last30Revenue: sum(countries, "Last30DaysRevenue"),
      last30Downloads: sum(countries, "Last30DaysDownloads"),
      lifetimeRevenue: sum(countries, "LifetimeRevenue"),
      lifetimeDownloads: sum(countries, "LifetimeDownloads")
    },
    countryRevenueSegments: countrySegments(countries, "Last30DaysRevenue"),
    countryDownloadSegments: countrySegments(countries, "Last30DaysDownloads")
  };
}

async function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > now) return hit.value as T;
  const value = await loader();
  cache.set(key, { expiresAt: now + CACHE_TTL_MS, value });
  return value;
}

async function listDriveAppFolders(config: DriveConfig): Promise<DriveAppFolders[]> {
  const rootChildren = await listDriveChildren(config, config.folderId);
  const possibleRootDataFolder = rootChildren.find((file) => file.mimeType === FOLDER_MIME && file.name === "data");
  const appRootChildren = possibleRootDataFolder ? await listDriveChildren(config, possibleRootDataFolder.id) : rootChildren;
  const folders = appRootChildren.filter((file) => file.mimeType === FOLDER_MIME && file.name !== "creative-details" && file.name !== "media");
  return Promise.all(
    folders.map(async (appFolder) => {
      const children = await listDriveChildren(config, appFolder.id);
      const mediaFolder = children.find((file) => file.mimeType === FOLDER_MIME && file.name === "media");
      const detailsFolder = children.find((file) => file.mimeType === FOLDER_MIME && file.name === "creative-details");
      const [mediaFiles, detailFiles] = await Promise.all([
        mediaFolder ? listDriveChildren(config, mediaFolder.id) : Promise.resolve([]),
        detailsFolder ? listDriveChildren(config, detailsFolder.id) : Promise.resolve([])
      ]);
      return { appFolder, children, mediaFolder, detailsFolder, mediaFiles, detailFiles };
    })
  );
}

async function getDriveAppFolder(config: DriveConfig, slug: string) {
  const apps = await listDriveAppFolders(config);
  const app = apps.find((candidate) => candidate.appFolder.name === slug);
  if (!app) throw new Error(`Drive app folder not found: ${slug}`);
  return app;
}

async function listDriveChildren(config: DriveConfig, folderId: string): Promise<DriveFile[]> {
  const files: DriveFile[] = [];
  let pageToken: string | undefined;
  do {
    const url = new URL(`${DRIVE_API}/files`);
    url.searchParams.set("key", config.apiKey);
    url.searchParams.set("q", `'${folderId}' in parents and trashed=false`);
    url.searchParams.set("fields", "nextPageToken,files(id,name,mimeType,modifiedTime,size)");
    url.searchParams.set("pageSize", "1000");
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Drive list failed ${response.status}: ${await response.text()}`);
    const body = (await response.json()) as { nextPageToken?: string; files?: DriveFile[] };
    files.push(...(body.files ?? []));
    pageToken = body.nextPageToken;
  } while (pageToken);
  return files;
}

async function readDriveCreativeDetails(config: DriveConfig, files: DriveFile[]) {
  const jsonFiles = files.filter((file) => file.name.endsWith(".json"));
  const details = await mapLimit(jsonFiles, 8, async (file) => {
    const raw = await fetchDriveJson<any>(config, file.id).catch(() => undefined);
    if (!raw) return undefined;
    const creative = raw.creative ?? raw;
    const id = creative?.id ?? file.name.replace(/\.error\.json$|\.json$/g, "");
    return { id: String(id), raw, creative, ...raw };
  });
  return details.filter(Boolean) as Array<Record<string, any>>;
}

function groupDriveMediaByCreative(config: DriveConfig, media: DriveFile[]) {
  const map = new Map<string, { images: string[]; videos: string[]; files: string[] }>();
  for (const file of media) {
    const id = file.name.replace(/-\d+\.[^.]+$|\.[^.]+$/g, "");
    const entry = map.get(id) ?? { images: [], videos: [], files: [] };
    const url = driveMediaUrl(config, file.id);
    entry.files.push(url);
    if (/\.(mp4|mov|webm)$/i.test(file.name)) entry.videos.push(url);
    if (/\.(jpg|jpeg|png|webp|gif)$/i.test(file.name)) entry.images.push(url);
    map.set(id, entry);
  }
  return map;
}

async function fetchOptionalDriveJson<T>(config: DriveConfig, fileId: string | undefined, fallback: T): Promise<T> {
  if (!fileId) return fallback;
  return fetchDriveJson<T>(config, fileId).catch(() => fallback);
}

async function fetchDriveJson<T>(config: DriveConfig, fileId: string): Promise<T> {
  const response = await fetch(driveMediaUrl(config, fileId));
  if (!response.ok) throw new Error(`Drive JSON fetch failed ${response.status}: ${await response.text()}`);
  return (await response.json()) as T;
}

export async function uploadLocalDirectoryToDrive(
  config: DriveWriteConfig,
  localDirectory: string,
  options?: { targetSubfolderName?: string }
) {
  const folderId = config.folderId;
  const targetFolder = options?.targetSubfolderName
    ? await ensureDriveFolder(config, folderId, options.targetSubfolderName)
    : { id: folderId, created: false };
  const stats: DriveUploadStats = { createdFolders: targetFolder.created ? 1 : 0, uploadedFiles: 0, updatedFiles: 0 };
  await uploadFolderRecursive(config, path.resolve(localDirectory), targetFolder.id, stats);
  return {
    rootFolderId: folderId,
    targetFolderId: targetFolder.id,
    targetSubfolderName: options?.targetSubfolderName,
    ...stats
  };
}

async function uploadFolderRecursive(
  config: DriveWriteConfig,
  localDir: string,
  parentDriveFolderId: string,
  stats: DriveUploadStats
) {
  const entries = await readdir(localDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(localDir, entry.name);
    if (entry.isDirectory()) {
      const driveFolder = await ensureDriveFolder(config, parentDriveFolderId, entry.name);
      if (driveFolder.created) stats.createdFolders += 1;
      await uploadFolderRecursive(config, fullPath, driveFolder.id, stats);
      continue;
    }
    if (!entry.isFile()) continue;
    const content = await readFile(fullPath);
    const existing = await findDriveChildByName(config, parentDriveFolderId, entry.name);
    if (existing?.mimeType === FOLDER_MIME) continue;
    if (existing) {
      await updateDriveFileContent(config, existing.id, entry.name, content, mimeTypeForFile(entry.name));
      stats.updatedFiles += 1;
    } else {
      await createDriveFile(config, parentDriveFolderId, entry.name, content, mimeTypeForFile(entry.name));
      stats.uploadedFiles += 1;
    }
  }
}

async function ensureDriveFolder(config: DriveWriteConfig, parentFolderId: string, name: string) {
  const existing = await findDriveChildByName(config, parentFolderId, name, FOLDER_MIME);
  if (existing) return { id: existing.id, created: false };
  const response = await fetch(`${DRIVE_API}/files?fields=id,name,mimeType`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name,
      mimeType: FOLDER_MIME,
      parents: [parentFolderId]
    })
  });
  if (!response.ok) throw new Error(`Drive create folder failed ${response.status}: ${await response.text()}`);
  const created = (await response.json()) as { id: string };
  return { id: created.id, created: true };
}

async function createDriveFile(
  config: DriveWriteConfig,
  parentFolderId: string,
  name: string,
  content: Buffer,
  mimeType: string
) {
  const boundary = `drive-upload-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const body = buildMultipartBody(boundary, { name, parents: [parentFolderId], mimeType }, content);
  const response = await fetch(`https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      "Content-Type": `multipart/related; boundary=${boundary}`
    },
    body
  });
  if (!response.ok) throw new Error(`Drive file upload failed ${response.status}: ${await response.text()}`);
}

async function updateDriveFileContent(
  config: DriveWriteConfig,
  fileId: string,
  name: string,
  content: Buffer,
  mimeType: string
) {
  const boundary = `drive-update-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const body = buildMultipartBody(boundary, { name, mimeType }, content);
  const response = await fetch(
    `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=multipart&fields=id,name,mimeType,size`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${config.accessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`
      },
      body
    }
  );
  if (!response.ok) throw new Error(`Drive file update failed ${response.status}: ${await response.text()}`);
}

function buildMultipartBody(boundary: string, metadata: Record<string, unknown>, content: Buffer) {
  const head = Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`,
    "utf8"
  );
  const tail = Buffer.from(`\r\n--${boundary}--\r\n`, "utf8");
  return Buffer.concat([head, content, tail]);
}

async function findDriveChildByName(
  config: DriveWriteConfig,
  parentFolderId: string,
  name: string,
  mimeType?: string
) {
  const url = new URL(`${DRIVE_API}/files`);
  const conditions = [
    `'${escapeDriveQueryValue(parentFolderId)}' in parents`,
    "trashed=false",
    `name='${escapeDriveQueryValue(name)}'`
  ];
  if (mimeType) conditions.push(`mimeType='${escapeDriveQueryValue(mimeType)}'`);
  url.searchParams.set("q", conditions.join(" and "));
  url.searchParams.set("fields", "files(id,name,mimeType)");
  url.searchParams.set("pageSize", "1");
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${config.accessToken}`
    }
  });
  if (!response.ok) throw new Error(`Drive list child failed ${response.status}: ${await response.text()}`);
  const body = (await response.json()) as { files?: DriveFile[] };
  return body.files?.[0];
}

function mimeTypeForFile(fileName: string) {
  if (fileName.endsWith(".json")) return "application/json";
  if (/\.jpe?g$/i.test(fileName)) return "image/jpeg";
  if (/\.png$/i.test(fileName)) return "image/png";
  if (/\.webp$/i.test(fileName)) return "image/webp";
  if (/\.gif$/i.test(fileName)) return "image/gif";
  if (/\.mp4$/i.test(fileName)) return "video/mp4";
  if (/\.mov$/i.test(fileName)) return "video/quicktime";
  if (/\.webm$/i.test(fileName)) return "video/webm";
  return "application/octet-stream";
}

function escapeDriveQueryValue(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("'", "\\'");
}

function driveMediaUrl(config: DriveConfig, fileId: string) {
  void config;
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
}

function requireChild(files: DriveFile[], name: string, slug: string) {
  const file = files.find((candidate) => candidate.name === name);
  if (!file) throw new Error(`Missing ${name} in Drive app folder ${slug}`);
  return file;
}

function sum(rows: Array<Record<string, unknown>>, key: string) {
  return rows.reduce((total, row) => total + Number(row[key] ?? 0), 0);
}

function sortByNumber(rows: Array<Record<string, unknown>>, key: string) {
  return [...rows].sort((a, b) => Number(b[key] ?? 0) - Number(a[key] ?? 0));
}

function countrySegments(rows: Array<Record<string, unknown>>, key: string) {
  const sorted = sortByNumber(rows, key).slice(0, 8);
  const total = sum(rows, key) || 1;
  return sorted.map((row) => ({
    label: String(row.Country ?? "Other"),
    value: Number(row[key] ?? 0),
    percent: (Number(row[key] ?? 0) / total) * 100,
    last30Revenue: Number(row.Last30DaysRevenue ?? 0),
    last30Downloads: Number(row.Last30DaysDownloads ?? 0),
    lifetimeRevenue: Number(row.LifetimeRevenue ?? 0),
    lifetimeDownloads: Number(row.LifetimeDownloads ?? 0),
    revenuePercent: Number(row.Last30DaysRevenuePercent ?? 0),
    downloadsPercent: Number(row.Last30DaysDownloadsPercent ?? 0)
  }));
}

async function mapLimit<T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current]);
    }
  });
  await Promise.all(workers);
  return results;
}
