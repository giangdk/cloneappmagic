import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import express from "express";
import pino from "pino";
import { pinoHttp } from "pino-http";
import { z } from "zod";
import { config } from "./config.js";
import { dashboardHtml } from "./dashboard.js";
import { isDriveConfigured, listDriveApps, readDriveDashboardData, readDriveStoredApp, resolveDriveFolderId } from "./driveData.js";
import { crawlAppMagicProduct, listStoredApps, readStoredApp } from "./scrapers/appmagic.js";

const crawlRequestSchema = z.object({
  url: z.string().url(),
  appIds: z.array(z.string()).optional(),
  authToken: z.string().optional(),
  cookie: z.string().optional(),
  xClientFingerprint: z.string().optional(),
  country: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  count: z.number().int().positive().optional(),
  scoreMetric: z.string().optional(),
  outputDir: z.string().optional(),
  downloadAssets: z.boolean().optional()
});

const logger = pino({ level: process.env.LOG_LEVEL ?? "info" });
const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(pinoHttp({ logger }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/", (_req, res) => {
  res.type("html").send(dashboardHtml());
});

app.get("/api/apps", async (_req, res, next) => {
  try {
    const driveConfig = getDriveReadConfig(_req);
    if (driveConfig) {
      res.json(await listDriveApps(driveConfig));
      return;
    }
    res.json(await listStoredApps());
  } catch (error) {
    next(error);
  }
});

app.get("/api/apps/:slug", async (req, res, next) => {
  try {
    const driveConfig = getDriveReadConfig(req);
    if (driveConfig) {
      res.json(await readDriveStoredApp(driveConfig, req.params.slug));
      return;
    }
    res.json(await readStoredApp(req.params.slug));
  } catch (error) {
    next(error);
  }
});

app.get("/api/apps/:slug/dashboard", async (req, res, next) => {
  try {
    const driveConfig = getDriveReadConfig(req);
    if (driveConfig) {
      res.json(await readDriveDashboardData(driveConfig, req.params.slug));
      return;
    }
    res.json(await readDashboardData(req.params.slug));
  } catch (error) {
    next(error);
  }
});

app.use("/data", express.static(config.outputDir));

app.post("/crawl/appmagic/product", async (req, res, next) => {
  try {
    const payload = crawlRequestSchema.parse(req.body);
    const result = await crawlAppMagicProduct(payload);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = error instanceof z.ZodError ? 400 : 500;
  const message = error instanceof Error ? error.message : "Unexpected error";
  res.status(status).json({ error: message });
});

app.listen(config.port, () => {
  logger.info({ port: config.port }, "crawler service listening");
});

async function readDashboardData(slug: string) {
  const safeSlug = slug.replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "");
  const root = path.resolve(config.outputDir);
  const directory = path.join(root, safeSlug);
  const [manifest, appInfoRaw, countriesRaw, creativeInfosRaw, jsonFiles, media] = await Promise.all([
    readJson(path.join(directory, "manifest.json")),
    readJson(path.join(directory, "02-app-info.json")).catch(() => ({})),
    readJson(path.join(directory, "04-data-countries.json")).catch(() => []),
    readJson(path.join(directory, "05-creative-infos.json")).catch(() => ({})),
    listFiles(directory, (file) => file.endsWith(".json")),
    listFiles(path.join(directory, "media"))
  ]);

  const appInfo = appInfoRaw?.data ?? appInfoRaw;
  const countries = Array.isArray(countriesRaw) ? countriesRaw : countriesRaw?.data ?? [];
  const creativeInfos = Array.isArray(creativeInfosRaw) ? creativeInfosRaw : creativeInfosRaw?.data ?? [];
  const mediaByCreative = groupMediaByCreative(media, safeSlug);
  const details = await readCreativeDetails(directory);
  const detailById = new Map(details.map((detail) => [detail.id, detail]));
  const appName = appInfo?.name ?? manifest.storeApplicationId;

  const ads = creativeInfos.map((creative: Record<string, unknown>) => {
    const id = String(creative.id ?? "");
    const detail = detailById.get(id);
    const raw = detail?.raw ?? {};
    const fullCreative = (detail?.creative ?? creative) as Record<string, any>;
    const mediaSet = mediaByCreative.get(id) ?? { images: [], videos: [], files: [] };
    return {
      ...fullCreative,
      id,
      appName,
      duration: Number(fullCreative.videoInfo?.duration ?? (creative.videoInfo as { duration?: number } | undefined)?.duration ?? 0),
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
    slug: safeSlug,
    manifest,
    appInfo,
    countries: sortByNumber(countries, "Last30DaysRevenue"),
    ads,
    media,
    mediaLinks: media.map((name) => ({ name, url: `/data/${encodeURIComponent(safeSlug)}/media/${encodeURIComponent(name)}` })),
    jsonFiles,
    jsonFileLinks: jsonFiles.map((name) => ({ name, url: `/data/${encodeURIComponent(safeSlug)}/${encodeURIComponent(name)}` })),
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

async function readCreativeDetails(directory: string) {
  const detailsDir = path.join(directory, "creative-details");
  const files = await listFiles(detailsDir, (file) => file.endsWith(".json"));
  const details = await Promise.all(
    files.map(async (file) => {
      const raw = await readJson(path.join(detailsDir, file)).catch(() => undefined);
      const creative = raw?.creative ?? raw;
      const id = creative?.id ?? file.replace(/\.error\.json$|\.json$/g, "");
      return { id: String(id), raw, creative, ...raw };
    })
  );
  return details.filter((detail) => detail.raw);
}

function groupMediaByCreative(media: string[], slug: string) {
  const map = new Map<string, { images: string[]; videos: string[]; files: string[] }>();
  for (const file of media) {
    const id = file.replace(/-\d+\.[^.]+$|\.[^.]+$/g, "");
    const entry = map.get(id) ?? { images: [], videos: [], files: [] };
    const url = `/data/${encodeURIComponent(slug)}/media/${encodeURIComponent(file)}`;
    entry.files.push(url);
    if (/\.(mp4|mov|webm)$/i.test(file)) entry.videos.push(url);
    if (/\.(jpg|jpeg|png|webp|gif)$/i.test(file)) entry.images.push(url);
    map.set(id, entry);
  }
  return map;
}

async function listFiles(directory: string, filter: (file: string) => boolean = () => true) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  return entries.filter((entry) => entry.isFile() && filter(entry.name)).map((entry) => entry.name).sort();
}

async function readJson(filePath: string) {
  return JSON.parse(await readFile(filePath, "utf8"));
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

function getDriveReadConfig(req: express.Request) {
  const rawFolderInput = typeof req.query.driveFolder === "string" ? req.query.driveFolder : config.driveFolderId;
  const folderId = resolveDriveFolderId(rawFolderInput);
  const apiKey = typeof req.query.driveApiKey === "string" ? req.query.driveApiKey : config.googleDriveApiKey;

  if (!folderId && rawFolderInput) {
    throw new Error("Invalid driveFolder. Provide Google Drive folder ID or folder link.");
  }
  if (!isDriveConfigured(folderId, apiKey)) return undefined;
  return { folderId: folderId!, apiKey: apiKey! };
}

function renderIndexHtml() {
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AppMagic Crawl Data</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f7f7f4;
      --panel: #ffffff;
      --text: #222320;
      --muted: #6b6d66;
      --line: #ddded7;
      --accent: #0f766e;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: var(--bg);
      color: var(--text);
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 18px 24px;
      border-bottom: 1px solid var(--line);
      background: var(--panel);
    }
    h1 { margin: 0; font-size: 18px; line-height: 1.2; }
    button {
      border: 1px solid var(--line);
      background: #fff;
      color: var(--text);
      border-radius: 6px;
      padding: 8px 12px;
      cursor: pointer;
    }
    button:hover { border-color: var(--accent); }
    main {
      display: grid;
      grid-template-columns: minmax(260px, 360px) minmax(0, 1fr);
      min-height: calc(100vh - 62px);
    }
    aside {
      border-right: 1px solid var(--line);
      background: #fbfbf8;
      overflow: auto;
    }
    .app-row {
      width: 100%;
      display: block;
      text-align: left;
      border: 0;
      border-bottom: 1px solid var(--line);
      border-radius: 0;
      background: transparent;
      padding: 14px 16px;
    }
    .app-row.active { background: #e8f3f1; }
    .app-title { font-weight: 700; overflow-wrap: anywhere; }
    .app-meta { margin-top: 6px; color: var(--muted); font-size: 12px; line-height: 1.4; }
    section { padding: 20px 24px; overflow: auto; }
    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 12px;
      margin-bottom: 18px;
    }
    .metric {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 14px;
    }
    .metric b { display: block; font-size: 22px; margin-top: 4px; }
    .label { color: var(--muted); font-size: 12px; text-transform: uppercase; letter-spacing: .06em; }
    table {
      width: 100%;
      border-collapse: collapse;
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 8px;
      overflow: hidden;
    }
    th, td {
      padding: 10px 12px;
      border-bottom: 1px solid var(--line);
      text-align: left;
      font-size: 14px;
      vertical-align: top;
    }
    th { background: #f1f2ed; color: var(--muted); font-size: 12px; text-transform: uppercase; }
    td { overflow-wrap: anywhere; }
    pre {
      max-height: 420px;
      overflow: auto;
      background: #1f2421;
      color: #eef2ed;
      padding: 14px;
      border-radius: 8px;
      font-size: 12px;
    }
    .empty { color: var(--muted); padding: 24px; }
    @media (max-width: 760px) {
      main { grid-template-columns: 1fr; }
      aside { border-right: 0; border-bottom: 1px solid var(--line); max-height: 38vh; }
      header { align-items: flex-start; flex-direction: column; }
    }
  </style>
</head>
<body>
  <header>
    <h1>AppMagic Crawl Data</h1>
    <button id="refresh">Refresh</button>
  </header>
  <main>
    <aside id="apps"><div class="empty">Loading...</div></aside>
    <section id="detail"><div class="empty">Chọn một app để xem dữ liệu đã crawl.</div></section>
  </main>
  <script>
    const appsEl = document.querySelector("#apps");
    const detailEl = document.querySelector("#detail");
    let activeSlug = "";

    document.querySelector("#refresh").addEventListener("click", loadApps);
    loadApps();

    async function loadApps() {
      const apps = await fetch("/api/apps").then((res) => res.json());
      if (!apps.length) {
        appsEl.innerHTML = '<div class="empty">Chưa có dữ liệu trong thư mục data.</div>';
        return;
      }
      appsEl.innerHTML = apps.map((app) => \`
        <button class="app-row \${app.slug === activeSlug ? "active" : ""}" data-slug="\${escapeHtml(app.slug)}">
          <div class="app-title">\${escapeHtml(app.slug)}</div>
          <div class="app-meta">
            Store app ID: \${escapeHtml(app.storeApplicationId ?? "")}<br>
            United ID: \${escapeHtml(String(app.unitedApplicationId ?? ""))}<br>
            \${escapeHtml(app.crawledAt ?? "")}
          </div>
        </button>
      \`).join("");
      appsEl.querySelectorAll("[data-slug]").forEach((row) => {
        row.addEventListener("click", () => loadDetail(row.dataset.slug));
      });
      if (!activeSlug) loadDetail(apps[0].slug);
    }

    async function loadDetail(slug) {
      activeSlug = slug;
      appsEl.querySelectorAll(".app-row").forEach((row) => row.classList.toggle("active", row.dataset.slug === slug));
      const data = await fetch(\`/api/apps/\${encodeURIComponent(slug)}\`).then((res) => res.json());
      const manifest = data.manifest;
      detailEl.innerHTML = \`
        <div class="summary">
          <div class="metric"><span class="label">API responses</span><b>\${manifest.apiResponses.length}</b></div>
          <div class="metric"><span class="label">Assets</span><b>\${manifest.downloadedAssets.length}</b></div>
          <div class="metric"><span class="label">App IDs</span><b>\${manifest.appIds.length}</b></div>
          <div class="metric"><span class="label">Store</span><b>\${manifest.store}</b></div>
        </div>
        <h2>Raw JSON files</h2>
        \${renderFileTable(data.jsonFiles, slug)}
        <h2>Downloaded media</h2>
        \${renderMediaTable(data.media, slug)}
        <h2>Manifest</h2>
        <pre>\${escapeHtml(JSON.stringify(manifest, null, 2))}</pre>
      \`;
    }

    function renderFileTable(files, slug) {
      if (!files.length) return '<div class="empty">Không có JSON.</div>';
      return \`<table><thead><tr><th>File</th><th>Open</th></tr></thead><tbody>\${files.map((file) => \`
        <tr><td>\${escapeHtml(file)}</td><td><a href="/data/\${encodeURIComponent(slug)}/\${encodeURIComponent(file)}" target="_blank">View</a></td></tr>
      \`).join("")}</tbody></table>\`;
    }

    function renderMediaTable(files, slug) {
      if (!files.length) return '<div class="empty">Không có media đã tải.</div>';
      return \`<table><thead><tr><th>File</th><th>Open</th></tr></thead><tbody>\${files.map((file) => \`
        <tr><td>\${escapeHtml(file)}</td><td><a href="/data/\${encodeURIComponent(slug)}/media/\${encodeURIComponent(file)}" target="_blank">Open</a></td></tr>
      \`).join("")}</tbody></table>\`;
    }

    function escapeHtml(value) {
      return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
    }
  </script>
</body>
</html>`;
}
