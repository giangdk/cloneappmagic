export function dashboardHtml() {
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AppMagic Data Viewer</title>
  <style>
    :root {
      --am-dark: #172126;
      --am-dark-2: #202b31;
      --am-yellow: #ffd400;
      --am-yellow-2: #f1c700;
      --bg: #f3f5f6;
      --card: #fff;
      --soft: #f7f8f9;
      --line: #dfe5e8;
      --text: #101820;
      --muted: #66737c;
      --blue: #1684ff;
      --green: #16b96d;
      --red: #ff4b55;
      --orange: #ff8a00;
      --shadow: 0 8px 22px rgba(18, 28, 38, .08);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: var(--text);
      background: var(--bg);
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 13px;
    }
    button, select, input { font: inherit; }
    button { cursor: pointer; }
    .topbar {
      height: 44px;
      display: flex;
      align-items: center;
      gap: 22px;
      padding: 0 18px;
      color: #d9e1e5;
      background: var(--am-dark);
      position: sticky;
      top: 0;
      z-index: 30;
      box-shadow: 0 1px 0 rgba(0,0,0,.2);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--am-yellow);
      font-weight: 900;
      letter-spacing: .08em;
      font-size: 18px;
    }
    .nav {
      display: flex;
      gap: 18px;
      white-space: nowrap;
      font-size: 13px;
      font-weight: 700;
    }
    .nav span.active { color: var(--am-yellow); }
    .search {
      margin-left: auto;
      width: min(560px, 36vw);
      height: 30px;
      border: 0;
      border-radius: 5px;
      padding: 0 12px;
      color: #eaf0f3;
      background: #344148;
      outline: none;
    }
    .layout {
      display: grid;
      grid-template-columns: 272px minmax(0, 1fr);
      min-height: calc(100vh - 44px);
    }
    .sidebar {
      background: #edf1f3;
      border-right: 1px solid var(--line);
      padding: 14px;
      position: sticky;
      top: 44px;
      height: calc(100vh - 44px);
      overflow: auto;
    }
    .side-title {
      margin: 0 0 10px;
      color: var(--muted);
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
    }
    .drive-connect {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 6px;
      margin-bottom: 12px;
    }
    .drive-connect input {
      width: 100%;
      height: 32px;
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 0 10px;
      background: #fff;
      color: var(--text);
      font-size: 12px;
    }
    .drive-connect button {
      height: 32px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: #fff;
      color: var(--text);
      font-weight: 700;
      padding: 0 10px;
    }
    .side-hint {
      margin: 0 0 10px;
      font-size: 11px;
      color: var(--muted);
      line-height: 1.45;
    }
    .app-row {
      width: 100%;
      display: flex;
      gap: 10px;
      align-items: center;
      border: 1px solid transparent;
      border-radius: 8px;
      padding: 9px;
      margin-bottom: 6px;
      text-align: left;
      color: var(--text);
      background: transparent;
    }
    .app-row:hover, .app-row.active {
      background: #fff;
      border-color: var(--line);
      box-shadow: 0 2px 8px rgba(15, 25, 35, .05);
    }
    .app-row img {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      object-fit: cover;
      flex: 0 0 auto;
    }
    .app-row strong {
      display: block;
      font-size: 12px;
      line-height: 1.25;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .app-row small {
      color: var(--muted);
      display: block;
      margin-top: 3px;
    }
    .content {
      min-width: 0;
      padding: 22px 26px 52px;
    }
    .hero {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 18px;
      align-items: start;
      margin: 0 auto 16px;
      max-width: 1340px;
    }
    .product-head {
      display: grid;
      grid-template-columns: 72px minmax(0, 1fr);
      gap: 14px;
      align-items: center;
    }
    .product-head img {
      width: 72px;
      height: 72px;
      border-radius: 18px;
      object-fit: cover;
      box-shadow: 0 1px 0 rgba(0,0,0,.08);
    }
    h1 {
      margin: 0;
      font-size: 24px;
      line-height: 1.1;
      font-weight: 800;
    }
    .publisher { color: var(--muted); margin-top: 5px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 9px; }
    .chip {
      display: inline-flex;
      align-items: center;
      height: 24px;
      padding: 0 9px;
      border-radius: 5px;
      background: #e9eef1;
      color: #172126;
      font-size: 12px;
      font-weight: 700;
    }
    .chip.yellow { background: var(--am-yellow); }
    .actions { display: flex; gap: 8px; align-items: center; }
    .btn {
      border: 0;
      border-radius: 7px;
      height: 32px;
      padding: 0 13px;
      background: #e8edf0;
      font-weight: 800;
      color: var(--text);
    }
    .btn.yellow { background: var(--am-yellow); }
    .btn.ghost { background: #fff; border: 1px solid var(--line); }
    .dashboard {
      max-width: 1340px;
      margin: 0 auto;
    }
    .dashboard-tools {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      margin: 0 0 12px;
    }
    .period-toggle {
      display: inline-flex;
      gap: 3px;
      padding: 3px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 2px 8px rgba(15, 25, 35, .04);
    }
    .period-toggle button {
      height: 28px;
      border: 0;
      border-radius: 6px;
      padding: 0 12px;
      background: transparent;
      color: var(--muted);
      font-weight: 900;
      font-size: 12px;
    }
    .period-toggle button.active {
      background: var(--am-yellow);
      color: var(--text);
    }
    .kpis {
      display: grid;
      grid-template-columns: repeat(3, minmax(220px, 1fr));
      gap: 14px;
      margin-bottom: 16px;
    }
    .card {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 10px;
      box-shadow: var(--shadow);
    }
    .metric-card {
      min-height: 112px;
      padding: 14px;
    }
    .metric-top {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: flex-start;
      margin-bottom: 10px;
    }
    .metric-title { font-size: 14px; font-weight: 800; }
    .metric-value { font-size: 22px; font-weight: 850; margin-top: 4px; }
    .metric-sub { color: var(--muted); font-size: 11px; margin-top: 2px; }
    .stack {
      height: 7px;
      border-radius: 10px;
      background: #d7dde0;
      overflow: visible;
      display: flex;
      margin-top: 10px;
    }
    .seg {
      height: 100%;
      min-width: 2px;
      position: relative;
    }
    .seg:first-child { border-radius: 10px 0 0 10px; }
    .seg:last-child { border-radius: 0 10px 10px 0; }
    .has-tip {
      position: relative;
    }
    .has-tip::after {
      content: attr(data-tip);
      position: absolute;
      left: 50%;
      bottom: calc(100% + 10px);
      transform: translateX(-50%) translateY(4px);
      min-width: 210px;
      max-width: 280px;
      padding: 10px 12px;
      border-radius: 9px;
      background: #172126;
      color: #fff;
      box-shadow: 0 14px 34px rgba(0,0,0,.26);
      white-space: pre-line;
      font-size: 12px;
      line-height: 1.45;
      opacity: 0;
      pointer-events: none;
      z-index: 60;
      transition: opacity .12s ease, transform .12s ease;
    }
    .has-tip::before {
      content: "";
      position: absolute;
      left: 50%;
      bottom: calc(100% + 4px);
      transform: translateX(-50%);
      border: 6px solid transparent;
      border-top-color: #172126;
      opacity: 0;
      pointer-events: none;
      z-index: 61;
      transition: opacity .12s ease;
    }
    .has-tip:hover::after {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    .has-tip:hover::before { opacity: 1; }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 7px;
      color: var(--muted);
      font-size: 11px;
    }
    .dot {
      display: inline-block;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      margin-right: 4px;
      vertical-align: 1px;
    }
    .tabs {
      display: flex;
      gap: 22px;
      border-bottom: 1px solid var(--line);
      margin: 20px 0 14px;
    }
    .tab {
      border: 0;
      background: transparent;
      padding: 0 0 10px;
      font-size: 12px;
      font-weight: 900;
      color: #1f2b32;
      text-transform: uppercase;
      position: relative;
    }
    .tab.active::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: -1px;
      height: 3px;
      background: var(--am-yellow);
    }
    .panel-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 310px;
      gap: 18px;
      align-items: start;
    }
    .section-card {
      padding: 14px;
      margin-bottom: 16px;
    }
    h2 {
      margin: 0 0 12px;
      font-size: 18px;
      line-height: 1.2;
    }
    .description {
      line-height: 1.6;
      white-space: pre-line;
      max-height: 230px;
      overflow: hidden;
    }
    .country-table {
      width: 100%;
      border-collapse: collapse;
    }
    .country-table th, .country-table td {
      padding: 9px 8px;
      border-bottom: 1px solid #eef1f3;
      text-align: left;
      white-space: nowrap;
    }
    .country-table tr.has-tip::after {
      left: auto;
      right: 24px;
      bottom: calc(100% - 8px);
      transform: translateY(4px);
    }
    .country-table tr.has-tip:hover::after {
      transform: translateY(0);
    }
    .country-table tr.has-tip::before { display: none; }
    .country-table th {
      color: var(--muted);
      font-size: 11px;
      text-transform: uppercase;
    }
    .num { text-align: right !important; font-variant-numeric: tabular-nums; }
    .share-cell {
      min-width: 150px;
    }
    .share-track {
      height: 5px;
      margin-top: 5px;
      background: #dce5ea;
      border-radius: 8px;
      overflow: hidden;
    }
    .share-track span {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: var(--blue);
    }
    .percent-note {
      display: block;
      margin-top: 2px;
      color: var(--muted);
      font-size: 11px;
    }
    .toolbar {
      display: flex;
      gap: 10px;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
    }
    .toolbar input, .toolbar select {
      height: 34px;
      border: 1px solid var(--line);
      border-radius: 7px;
      background: #fff;
      padding: 0 10px;
      outline: none;
    }
    .toolbar input { width: min(360px, 42vw); }
    .ad-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(160px, 1fr));
      gap: 14px;
    }
    .ad-card {
      min-width: 0;
      background: #fff;
      border: 1px solid var(--line);
      border-radius: 8px;
      box-shadow: 0 4px 14px rgba(15, 25, 35, .07);
      overflow: hidden;
    }
    .ad-head {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 8px 9px;
      border-bottom: 1px solid #eef1f3;
      min-height: 42px;
    }
    .ad-title {
      min-width: 0;
      flex: 1;
      font-size: 11px;
      font-weight: 800;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .pill {
      border-radius: 6px;
      background: var(--am-yellow);
      padding: 4px 7px;
      font-size: 10px;
      font-weight: 900;
    }
    .thumb {
      position: relative;
      height: 224px;
      background: #eef3f5;
      display: grid;
      place-items: center;
      overflow: hidden;
    }
    .thumb img, .thumb video {
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: #f8fafb;
    }
    .play {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      min-width: 54px;
      height: 34px;
      border-radius: 18px;
      border: 0;
      background: var(--am-yellow);
      box-shadow: 0 2px 8px rgba(0,0,0,.18);
      font-weight: 900;
    }
    .ad-meta {
      padding: 9px;
      font-size: 11px;
      color: var(--muted);
    }
    .score {
      color: var(--text);
      font-size: 14px;
      font-weight: 850;
      margin-bottom: 5px;
    }
    .spark {
      width: 100%;
      height: 36px;
      margin-top: 6px;
    }
    .side-card {
      padding: 12px;
      margin-bottom: 12px;
    }
    .side-list {
      display: grid;
      gap: 9px;
    }
    .row-between {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      align-items: center;
    }
    .small-muted { color: var(--muted); font-size: 11px; }
    .modal {
      position: fixed;
      inset: 0;
      display: none;
      z-index: 80;
    }
    .modal.open { display: block; }
    .shade {
      position: absolute;
      inset: 0;
      background: rgba(18, 24, 28, .55);
      backdrop-filter: blur(3px);
    }
    .dialog {
      position: absolute;
      left: 50%;
      top: 48%;
      transform: translate(-50%, -50%);
      width: min(1420px, calc(100vw - 56px));
      max-height: calc(100vh - 70px);
      background: #fff;
      border-radius: 14px;
      box-shadow: 0 24px 70px rgba(0,0,0,.34);
      overflow: hidden;
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
    }
    .dialog-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      border-bottom: 1px solid var(--line);
    }
    .dialog-tabs {
      font-weight: 900;
      color: #d0aa00;
      text-transform: uppercase;
      border-bottom: 3px solid var(--am-yellow);
      padding-bottom: 11px;
    }
    .icon-btn {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      border: 0;
      background: #eef3f5;
      font-size: 20px;
    }
    .dialog-body {
      overflow: auto;
      padding: 22px;
    }
    .creative-layout {
      display: grid;
      grid-template-columns: 420px minmax(0, 1fr);
      gap: 26px;
      align-items: start;
    }
    .creative-preview {
      display: grid;
      justify-items: center;
      gap: 12px;
    }
    .creative-preview video, .creative-preview img {
      max-width: 360px;
      max-height: 520px;
      width: auto;
      height: auto;
      border: 1px solid var(--line);
      background: #f8fafb;
    }
    .download {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      border: 0;
      border-radius: 8px;
      background: var(--am-yellow);
      padding: 9px 16px;
      font-weight: 900;
      color: var(--text);
      text-decoration: none;
    }
    .creative-head {
      display: grid;
      grid-template-columns: 50px minmax(0, 1fr) auto;
      gap: 12px;
      align-items: center;
      margin-bottom: 18px;
    }
    .creative-head img {
      width: 50px;
      height: 50px;
      border-radius: 11px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(240px, 1fr));
      gap: 12px;
    }
    .platform-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(180px, 1fr));
      gap: 12px;
      margin-top: 12px;
    }
    .mini-card {
      background: var(--soft);
      border-radius: 12px;
      padding: 13px;
      min-height: 104px;
    }
    .mini-card h3 {
      margin: 0 0 7px;
      font-size: 15px;
    }
    .bar-list {
      display: grid;
      gap: 7px;
    }
    .bar-row {
      display: grid;
      grid-template-columns: 92px minmax(0, 1fr) 58px;
      gap: 8px;
      align-items: center;
      font-size: 12px;
    }
    .bar-row span:first-child {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tag-list {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .data-tag {
      display: inline-flex;
      align-items: center;
      min-height: 24px;
      border-radius: 6px;
      background: #e8edf0;
      padding: 4px 8px;
      font-size: 11px;
      font-weight: 800;
    }
    .archive-links {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 6px;
    }
    .archive-links a {
      color: #0068ff;
      text-decoration: none;
      font-weight: 800;
      font-size: 12px;
    }
    .detail-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
    }
    .detail-table th, .detail-table td {
      padding: 8px 7px;
      border-bottom: 1px solid #e9eef1;
      text-align: left;
      font-size: 12px;
    }
    .detail-table th {
      color: var(--muted);
      text-transform: uppercase;
      font-size: 10px;
    }
    .bar {
      height: 5px;
      border-radius: 8px;
      background: #dce5ea;
      overflow: hidden;
    }
    .bar span {
      display: block;
      height: 100%;
      background: var(--blue);
    }
    pre {
      max-height: 360px;
      overflow: auto;
      background: #172126;
      color: #edf5f7;
      padding: 12px;
      border-radius: 8px;
      font-size: 11px;
    }
    .empty {
      padding: 32px;
      color: var(--muted);
      text-align: center;
    }
    @media (max-width: 1180px) {
      .ad-grid { grid-template-columns: repeat(3, minmax(150px, 1fr)); }
      .kpis { grid-template-columns: 1fr; }
      .panel-grid { grid-template-columns: 1fr; }
      .creative-layout { grid-template-columns: 1fr; }
      .platform-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 780px) {
      .layout { grid-template-columns: 1fr; }
      .sidebar { position: static; height: auto; max-height: 260px; }
      .topbar { gap: 10px; }
      .nav { display: none; }
      .search { width: 100%; }
      .hero { grid-template-columns: 1fr; }
      .ad-grid { grid-template-columns: repeat(2, minmax(140px, 1fr)); }
      .dialog { width: calc(100vw - 20px); }
      .info-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="topbar">
    <div class="brand">AM</div>
    <div class="nav">
      <span>Apps</span><span>Publishers</span><span>Market Segments</span><span class="active">Marketing</span><span>Product Insights</span><span>Explore</span>
    </div>
    <input id="globalSearch" class="search" placeholder="Search for app or publisher..." />
  </div>
  <div class="layout">
    <aside class="sidebar">
      <h3 class="side-title">Google Drive</h3>
      <div class="drive-connect">
        <input id="driveFolderInput" placeholder="Dán link folder Drive hoặc ID" />
        <button id="driveConnectBtn">Kết nối</button>
      </div>
      <p class="side-hint">Để trống nếu muốn xem dữ liệu local trong thư mục data.</p>
      <h3 class="side-title">Native apps</h3>
      <div id="apps"></div>
    </aside>
    <main class="content">
      <div id="detail" class="empty">Loading crawled data...</div>
    </main>
  </div>
  <div id="modal" class="modal">
    <div class="shade"></div>
    <div class="dialog">
      <div class="dialog-head">
        <div class="dialog-tabs">Video</div>
        <div><button id="closeModal" class="icon-btn">×</button></div>
      </div>
      <div id="modalBody" class="dialog-body"></div>
    </div>
  </div>
  <script>
    const state = { apps: [], activeSlug: "", dashboard: null, tab: "summary", search: "", sort: "score", period: "last30", driveFolder: "" };
    const appListEl = document.querySelector("#apps");
    const detailEl = document.querySelector("#detail");
    const modal = document.querySelector("#modal");
    const modalBody = document.querySelector("#modalBody");
    const driveFolderInput = document.querySelector("#driveFolderInput");
    const colors = ["#1684ff", "#16b96d", "#ff4b55", "#ff8a00", "#5b8def", "#37c96b", "#b35cff", "#9aa4aa"];

    document.querySelector("#closeModal").addEventListener("click", closeModal);
    modal.querySelector(".shade").addEventListener("click", closeModal);
    document.querySelector("#globalSearch").addEventListener("input", (event) => {
      state.search = event.target.value.trim().toLowerCase();
      renderApps();
    });

    document.querySelector("#driveConnectBtn").addEventListener("click", () => {
      state.driveFolder = driveFolderInput.value.trim();
      syncDriveQueryToUrl();
      loadApps();
    });

    driveFolderInput.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      state.driveFolder = driveFolderInput.value.trim();
      syncDriveQueryToUrl();
      loadApps();
    });

    initDriveFolderFromUrl();

    loadApps();

    async function loadApps() {
      state.apps = await fetch(apiUrl("/api/apps")).then((res) => res.json());
      renderApps();
      if (state.apps[0]) loadDashboard(state.apps[0].slug);
      else detailEl.innerHTML = '<div class="empty">Chưa có dữ liệu crawl trong thư mục data.</div>';
    }

    async function loadDashboard(slug) {
      state.activeSlug = slug;
      state.tab = "summary";
      state.dashboard = await fetch(apiUrl('/api/apps/' + encodeURIComponent(slug) + '/dashboard')).then((res) => res.json());
      renderApps();
      renderDashboard();
    }

    function initDriveFolderFromUrl() {
      const params = new URLSearchParams(window.location.search);
      const folder = params.get("driveFolder") || "";
      state.driveFolder = folder;
      driveFolderInput.value = folder;
    }

    function syncDriveQueryToUrl() {
      const url = new URL(window.location.href);
      if (state.driveFolder) url.searchParams.set("driveFolder", state.driveFolder);
      else url.searchParams.delete("driveFolder");
      history.replaceState(null, "", url.toString());
    }

    function apiUrl(basePath) {
      if (!state.driveFolder) return basePath;
      const url = new URL(basePath, window.location.origin);
      url.searchParams.set("driveFolder", state.driveFolder);
      return url.pathname + url.search;
    }

    function renderApps() {
      const apps = state.apps.filter((app) => {
        const text = [app.slug, app.name, app.storeApplicationId].join(" ").toLowerCase();
        return !state.search || text.includes(state.search);
      });
      appListEl.innerHTML = apps.map((app) => \`
        <button class="app-row \${app.slug === state.activeSlug ? "active" : ""}" data-slug="\${escapeHtml(app.slug)}">
          <img src="\${escapeAttr(app.iconUrl || '')}" onerror="this.style.visibility='hidden'" alt="" />
          <span>
            <strong>\${escapeHtml(app.name || app.slug)}</strong>
            <small>\${escapeHtml(app.storeApplicationId || '')}</small>
          </span>
        </button>
      \`).join("");
      appListEl.querySelectorAll("[data-slug]").forEach((button) => {
        button.addEventListener("click", () => loadDashboard(button.dataset.slug));
      });
    }

    function renderDashboard() {
      const data = state.dashboard;
      if (!data) return;
      const app = data.appInfo || {};
      const period = periodData(data);
      detailEl.innerHTML = \`
        <div class="hero">
          <div class="product-head">
            <img src="\${escapeAttr(app.icon_url || '')}" alt="" />
            <div>
              <h1>\${escapeHtml(app.name || data.manifest.storeApplicationId)}</h1>
              <div class="publisher">\${escapeHtml(app.publisher_name || app.developer || app.publisher || 'Unknown publisher')}</div>
              <div class="chips">
                <span class="chip">Apps</span>
                \${(app.categories || app.genres || []).slice(0, 3).map((x) => '<span class="chip">' + escapeHtml(String(x.name || x)) + '</span>').join("")}
                <span class="chip yellow">\${data.ads.length} ads</span>
              </div>
            </div>
          </div>
          <div class="actions">
            <a class="btn ghost" href="\${escapeAttr(app.url || data.manifest.sourceUrl || '#')}" target="_blank">Go to store</a>
            <button class="btn yellow">Edit Widgets</button>
          </div>
        </div>
        <div class="dashboard">
          <div class="dashboard-tools">
            <div class="period-toggle" aria-label="Metric period">
              <button class="\${state.period === "last30" ? "active" : ""}" data-period="last30">30 days</button>
              <button class="\${state.period === "lifetime" ? "active" : ""}" data-period="lifetime">Lifetime</button>
            </div>
          </div>
          <div class="kpis">
            \${metricCard("Revenue", period.revenueTotal, period.label + " / by country", period.revenueSegments)}
            \${metricCard("Downloads", period.downloadTotal, period.label + " / by country", period.downloadSegments)}
            \${similarCard(data)}
          </div>
          <div class="tabs">
            <button class="tab \${state.tab === "summary" ? "active" : ""}" data-tab="summary">Native Apps</button>
            <button class="tab \${state.tab === "ads" ? "active" : ""}" data-tab="ads">By Ads of Apps</button>
            <button class="tab \${state.tab === "files" ? "active" : ""}" data-tab="files">Raw Data</button>
          </div>
          <div id="tabPanel"></div>
        </div>
      \`;
      detailEl.querySelectorAll("[data-tab]").forEach((button) => {
        button.addEventListener("click", () => {
          state.tab = button.dataset.tab;
          renderDashboard();
        });
      });
      detailEl.querySelectorAll("[data-period]").forEach((button) => {
        button.addEventListener("click", () => {
          state.period = button.dataset.period;
          renderDashboard();
        });
      });
      renderTab();
    }

    function renderTab() {
      const data = state.dashboard;
      const panel = document.querySelector("#tabPanel");
      if (state.tab === "ads") {
        panel.innerHTML = renderAds(data);
        bindAds();
      } else if (state.tab === "files") {
        panel.innerHTML = renderFiles(data);
      } else {
        panel.innerHTML = renderSummary(data);
      }
    }

    function metricCard(title, value, sub, segments) {
      return \`
        <div class="card metric-card">
          <div class="metric-top">
            <div><div class="metric-title">\${title}</div><div class="metric-value">\${formatNumber(value)}</div><div class="metric-sub">\${sub}</div></div>
            <button class="btn yellow">View As Graph</button>
          </div>
          \${stackBar(segments)}
          <div class="legend">\${segments.slice(0, 6).map((s, i) => '<span><i class="dot" style="background:' + colors[i % colors.length] + '"></i>' + Math.round(s.percent) + '% ' + escapeHtml(s.label) + '</span>').join("")}</div>
        </div>
      \`;
    }

    function similarCard(data) {
      return \`
        <div class="card metric-card">
          <div class="metric-top">
            <div><div class="metric-title">Ad Intelligence</div><div class="metric-value">\${data.ads.length}</div><div class="metric-sub">Creative records crawled</div></div>
            <button class="btn yellow">Similarity Graph</button>
          </div>
          <div class="side-list">
            <div class="row-between"><span>API responses</span><strong>\${data.manifest.apiResponses.length}</strong></div>
            <div class="row-between"><span>Downloaded media</span><strong>\${data.media.length}</strong></div>
            <div class="row-between"><span>United application ID</span><strong>\${escapeHtml(data.manifest.unitedApplicationId || '')}</strong></div>
          </div>
        </div>
      \`;
    }

    function renderSummary(data) {
      const app = data.appInfo || {};
      const period = periodData(data);
      return \`
        <div class="panel-grid">
          <div>
            <div class="card section-card">
              <h2>Description</h2>
              <div class="description">\${escapeHtml(app.description || "No description in crawled app-info data.")}</div>
            </div>
            <div class="card section-card">
              <h2>Revenue & Downloads by Country <span class="small-muted">· \${period.label}</span></h2>
              \${countryTable(period.countries.slice(0, 18), period)}
            </div>
          </div>
          <aside>
            <div class="card side-card">
              <h2>Product Info</h2>
              <div class="side-list">
                <div class="row-between"><span>Release date</span><strong>\${formatDate(app.released)}</strong></div>
                <div class="row-between"><span>Store</span><strong>\${data.manifest.store}</strong></div>
                <div class="row-between"><span>Store app ID</span><strong>\${escapeHtml(data.manifest.storeApplicationId)}</strong></div>
                <div class="row-between"><span>App IDs</span><strong>\${data.manifest.appIds.length}</strong></div>
              </div>
            </div>
            <div class="card side-card">
              <h2>Top Creatives</h2>
              <div class="side-list">
                \${data.ads.slice(0, 8).map((ad) => '<button class="app-row" data-creative="' + escapeAttr(ad.id) + '"><span><strong>' + escapeHtml(ad.id) + '</strong><small>' + escapeHtml(ad.type || '') + ' · ' + formatNumber(ad.score) + '</small></span></button>').join("")}
              </div>
            </div>
          </aside>
        </div>
      \`;
    }

    function countryTable(rows, period) {
      return \`
        <table class="country-table">
          <thead><tr><th>Country</th><th class="num">\${period.shortLabel} revenue</th><th class="num">\${period.shortLabel} downloads</th><th class="num">Revenue share</th><th class="num">Download share</th></tr></thead>
          <tbody>\${rows.map((r) => \`
            <tr class="has-tip" data-tip="\${escapeAttr(countryTip(r, period))}">
              <td><strong>\${escapeHtml(r.Country || '')}</strong></td>
              <td class="num">\${formatNumber(r[period.revenueKey])}</td>
              <td class="num">\${formatNumber(r[period.downloadKey])}</td>
              <td class="num share-cell">\${formatPercent(countryShare(r[period.revenueKey], period.revenueTotal))}<div class="share-track"><span style="width:\${Math.max(1, countryShare(r[period.revenueKey], period.revenueTotal))}%"></span></div></td>
              <td class="num share-cell">\${formatPercent(countryShare(r[period.downloadKey], period.downloadTotal))}<div class="share-track"><span style="width:\${Math.max(1, countryShare(r[period.downloadKey], period.downloadTotal))}%;background:var(--green)"></span></div></td>
            </tr>
          \`).join("")}</tbody>
        </table>
      \`;
    }

    function renderAds(data) {
      const query = state.adQuery || "";
      let ads = data.ads.filter((ad) => !query || ad.id.toLowerCase().includes(query) || String(ad.storeApplicationId || '').toLowerCase().includes(query));
      ads = ads.sort((a, b) => state.sort === "date" ? String(b.createdDate || '').localeCompare(String(a.createdDate || '')) : Number(b.score || 0) - Number(a.score || 0));
      return \`
        <div class="toolbar">
          <div>
            <input id="adSearch" placeholder="Search creative id..." value="\${escapeAttr(query)}" />
            <select id="sortAds"><option value="score" \${state.sort === "score" ? "selected" : ""}>Sort by score</option><option value="date" \${state.sort === "date" ? "selected" : ""}>Sort by date</option></select>
          </div>
          <button class="btn yellow">Download CSV</button>
        </div>
        <div class="ad-grid">
          \${ads.map(renderAdCard).join("")}
        </div>
      \`;
    }

    function renderAdCard(ad) {
      const src = ad.localPreview || ad.videoScreenshot || ad.htmlScreenshot || ad.endImageUrl || "";
      return \`
        <article class="ad-card" data-creative="\${escapeAttr(ad.id)}">
          <div class="ad-head">
            <input type="checkbox" />
            <div class="ad-title">\${escapeHtml(ad.appName || ad.storeApplicationId || ad.id)}</div>
            <span class="pill">MORE INFO</span>
          </div>
          <div class="thumb">
            \${src ? '<img src="' + escapeAttr(src) + '" alt="" loading="lazy" />' : '<span class="small-muted">No preview</span>'}
            <button class="play">▶ \${formatDuration(ad.duration)}</button>
          </div>
          <div class="ad-meta">
            <div class="score">\${formatNumber(ad.score)}</div>
            <div>\${escapeHtml(ad.type || '')} · First seen \${formatDate(ad.createdDate)}</div>
            \${sparkline(ad.history || [])}
          </div>
        </article>
      \`;
    }

    function bindAds() {
      document.querySelector("#adSearch")?.addEventListener("input", (event) => {
        state.adQuery = event.target.value.trim().toLowerCase();
        renderTab();
      });
      document.querySelector("#sortAds")?.addEventListener("change", (event) => {
        state.sort = event.target.value;
        renderTab();
      });
      detailEl.querySelectorAll("[data-creative]").forEach((el) => {
        el.addEventListener("click", (event) => {
          if (event.target.tagName === "INPUT") return;
          openCreative(el.dataset.creative);
        });
      });
    }

    function renderFiles(data) {
      const jsonLinks = data.jsonFileLinks || data.jsonFiles.map((name) => ({ name, url: '/data/' + encodeURIComponent(data.slug) + '/' + encodeURIComponent(name) }));
      const mediaLinks = data.mediaLinks || data.media.map((name) => ({ name, url: '/data/' + encodeURIComponent(data.slug) + '/media/' + encodeURIComponent(name) }));
      return \`
        <div class="panel-grid">
          <div class="card section-card">
            <h2>Raw JSON</h2>
            <table class="country-table"><tbody>
              \${jsonLinks.map((file) => '<tr><td>' + escapeHtml(file.name) + '</td><td class="num"><a target="_blank" href="' + escapeAttr(file.url) + '">Open</a></td></tr>').join("")}
            </tbody></table>
          </div>
          <div class="card section-card">
            <h2>Media</h2>
            <table class="country-table"><tbody>
              \${mediaLinks.slice(0, 160).map((file) => '<tr><td>' + escapeHtml(file.name) + '</td><td class="num"><a target="_blank" href="' + escapeAttr(file.url) + '">Open</a></td></tr>').join("")}
            </tbody></table>
          </div>
        </div>
      \`;
    }

    function openCreative(id) {
      const data = state.dashboard;
      const ad = data.ads.find((item) => item.id === id);
      if (!ad) return;
      const video = ad.localVideo || ad.videoUrl || "";
      const image = ad.localPreview || ad.videoScreenshot || ad.htmlScreenshot || ad.endImageUrl || "";
      modalBody.innerHTML = \`
        <div class="creative-layout">
          <div class="creative-preview">
            \${video ? '<video src="' + escapeAttr(video) + '" poster="' + escapeAttr(image) + '" controls playsinline></video>' : image ? '<img src="' + escapeAttr(image) + '" alt="" />' : '<div class="empty">No media</div>'}
            \${video || image ? '<a class="download" href="' + escapeAttr(video || image) + '" target="_blank">↓ Download</a>' : ''}
          </div>
          <div>
            <div class="creative-head">
              <img src="\${escapeAttr((data.appInfo || {}).icon_url || '')}" alt="" />
              <div><h1>\${escapeHtml((data.appInfo || {}).name || data.manifest.storeApplicationId)}</h1><div class="publisher">\${escapeHtml(ad.storeApplicationId || '')}</div></div>
              <a class="btn ghost" href="\${escapeAttr(ad.targetUrl || '#')}" target="_blank">Go to store</a>
            </div>
            <div class="info-grid">
              <div class="mini-card"><h3>Impressions by Country</h3>\${barList(ad.countries || [], ["country", "Country"])}</div>
              <div class="mini-card"><h3>Impressions by Source</h3>\${barList(ad.sources || [], ["adSource", "source", "name"])}</div>
              <div class="mini-card"><h3>Impressions — \${formatNumber(ad.score)}</h3>\${sparkline(ad.history || [], true)}</div>
              <div class="mini-card"><h3>Creative Info</h3><div class="side-list">
                <div class="row-between"><span>Type</span><strong>\${escapeHtml(ad.type || '')}</strong></div>
                <div class="row-between"><span>Duration</span><strong>\${formatDuration(ad.duration)}</strong></div>
                <div class="row-between"><span>First seen</span><strong>\${formatDate(ad.createdDate)}</strong></div>
                <div class="row-between"><span>Target app</span><strong>\${escapeHtml(ad.storeApplicationId || '')}</strong></div>
                <div class="row-between"><span>Days</span><strong>\${escapeHtml(ad.days ?? '')}</strong></div>
                <div class="row-between"><span>Child creatives</span><strong>\${escapeHtml(ad.raw?.childCount ?? '')}</strong></div>
              </div></div>
            </div>
            <div class="platform-grid">
              <div class="mini-card"><h3>Platforms</h3>\${barList(ad.platforms || [], ["platform"])}</div>
              <div class="mini-card"><h3>Ad Networks</h3>\${barList(ad.networks || [], ["adNetwork", "network", "name"])}</div>
              <div class="mini-card"><h3>Ad Sources</h3>\${barList(ad.sources || [], ["adSource", "source", "name"])}</div>
            </div>
            <div class="card section-card" style="margin-top:14px">
              <h2>Campaign & Platform IDs</h2>
              \${archiveLinks(ad)}
              <div class="tag-list">
                <span class="data-tag">Store: \${escapeHtml(storeLabel(ad.store))}</span>
                <span class="data-tag">Web2App: \${ad.web2app ? "Yes" : "No"}</span>
                <span class="data-tag">Playable: \${ad.isPlayable ? "Yes" : "No"}</span>
                <span class="data-tag">Local media: \${(ad.localFiles || []).length}</span>
              </div>
            </div>
            <div class="card section-card" style="margin-top:14px">
              <h2>Spotted in these apps</h2>
              \${spottedApps(ad.apps || [])}
            </div>
            <div class="card section-card">
              <h2>Country Distribution</h2>
              \${distributionTable(ad.countries || [], ["country", "Country"])}
            </div>
            <details><summary>Raw creative detail</summary><pre>\${escapeHtml(JSON.stringify(ad.raw || {}, null, 2))}</pre></details>
          </div>
        </div>
      \`;
      modal.classList.add("open");
    }

    function closeModal() {
      modal.classList.remove("open");
      modalBody.innerHTML = "";
    }

    function archiveLinks(ad) {
      const ids = Array.isArray(ad.ad_archive_ids) ? ad.ad_archive_ids : [];
      if (!ids.length) return '<div class="small-muted">No archive IDs in crawled data.</div>';
      return '<div class="archive-links">Facebook ad campaign(s): ' + ids.map((id, index) => '<a target="_blank" href="https://www.facebook.com/ads/library/?id=' + encodeURIComponent(id) + '">' + (index + 1) + '↗</a>').join(" ") + '</div>';
    }

    function spottedApps(apps) {
      if (!apps.length) return '<div class="empty">No spotted-app data in detail JSON.</div>';
      const max = Math.max(...apps.map((app) => Number(app.score || app.impressions || app.value || 0)), 1);
      return \`<table class="country-table"><tbody>\${apps.slice(0, 30).map((app) => \`
        <tr><td><strong>\${escapeHtml(app.name || app.storeApplicationId || app.id || 'Unknown')}</strong><div class="small-muted">\${escapeHtml(storeLabel(app.store))} \${escapeHtml(app.publisher || app.publisherName || '')}</div></td><td class="num share-cell">\${formatNumber(app.score || app.impressions || app.value || 0)}<div class="share-track"><span style="width:\${Math.max(1, Number(app.score || app.impressions || app.value || 0) / max * 100)}%"></span></div></td></tr>
      \`).join("")}</tbody></table>\`;
    }

    function distributionTable(rows, labelKeys) {
      if (!rows.length) return '<div class="empty">No country distribution data.</div>';
      const max = Math.max(...rows.map((row) => Number(row.score || row.impressions || row.value || 0)), 1);
      return '<table class="detail-table"><thead><tr><th>Name</th><th class="num">Impressions</th><th class="num">Share</th></tr></thead><tbody>' + rows
        .slice()
        .sort((a, b) => Number(b.score || b.impressions || b.value || 0) - Number(a.score || a.impressions || a.value || 0))
        .slice(0, 30)
        .map((row) => {
          const value = Number(row.score || row.impressions || row.value || 0);
          const label = pickLabel(row, labelKeys);
          return '<tr><td><strong>' + escapeHtml(label) + '</strong></td><td class="num">' + formatNumber(value) + '</td><td class="num share-cell">' + formatPercent(value / max * 100) + '<div class="share-track"><span style="width:' + Math.max(1, value / max * 100) + '%"></span></div></td></tr>';
        }).join("") + '</tbody></table>';
    }

    function barList(rows, labelKeys) {
      if (!rows.length) return '<div class="small-muted">No breakdown data.</div>';
      const values = rows.map((row) => Number(row.score || row.impressions || row.value || row.percent || row.share || 0));
      const max = Math.max(...values, 1);
      return '<div class="bar-list">' + rows.slice(0, 6).map((row, i) => {
        const value = Number(row.score || row.impressions || row.value || row.percent || row.share || 0);
        const label = pickLabel(row, labelKeys);
        return '<div class="bar-row"><span>' + escapeHtml(label) + '</span><div class="bar"><span style="width:' + Math.max(2, value / max * 100) + '%;background:' + colors[i % colors.length] + '"></span></div><strong>' + formatCompact(value) + '</strong></div>';
      }).join("") + '</div>';
    }

    function pickLabel(row, keys) {
      for (const key of keys) {
        if (row[key] !== undefined && row[key] !== null && row[key] !== "") return row[key];
      }
      return row.Country || row.country || row.adNetwork || row.adSource || row.platform || row.network || row.source || row.name || 'Other';
    }

    function storeLabel(store) {
      const value = Number(store);
      if (value === 1) return "Google Play";
      if (value === 2) return "iOS";
      return store ? String(store) : "";
    }

    function stackBar(segments) {
      return '<div class="stack">' + segments.slice(0, 8).map((s, i) => '<span class="seg has-tip" data-tip="' + escapeAttr(segmentTip(s)) + '" style="width:' + Math.max(1, s.percent) + '%;background:' + colors[i % colors.length] + '"></span>').join("") + '</div>';
    }

    function periodData(data) {
      const lifetime = state.period === "lifetime";
      const revenueKey = lifetime ? "LifetimeRevenue" : "Last30DaysRevenue";
      const downloadKey = lifetime ? "LifetimeDownloads" : "Last30DaysDownloads";
      const revenueTotal = sumRows(data.countries, revenueKey);
      const downloadTotal = sumRows(data.countries, downloadKey);
      return {
        label: lifetime ? "Lifetime" : "Last 30 days",
        shortLabel: lifetime ? "Lifetime" : "Last 30d",
        revenueKey,
        downloadKey,
        revenueTotal,
        downloadTotal,
        countries: [...data.countries].sort((a, b) => Number(b[revenueKey] || 0) - Number(a[revenueKey] || 0)),
        revenueSegments: buildSegments(data.countries, revenueKey),
        downloadSegments: buildSegments(data.countries, downloadKey)
      };
    }

    function buildSegments(rows, key) {
      const total = sumRows(rows, key) || 1;
      return [...rows]
        .sort((a, b) => Number(b[key] || 0) - Number(a[key] || 0))
        .slice(0, 8)
        .map((row) => ({
          label: String(row.Country || "Other"),
          value: Number(row[key] || 0),
          percent: Number(row[key] || 0) / total * 100,
          last30Revenue: Number(row.Last30DaysRevenue || 0),
          last30Downloads: Number(row.Last30DaysDownloads || 0),
          lifetimeRevenue: Number(row.LifetimeRevenue || 0),
          lifetimeDownloads: Number(row.LifetimeDownloads || 0)
        }));
    }

    function sumRows(rows, key) {
      return rows.reduce((total, row) => total + Number(row[key] || 0), 0);
    }

    function segmentTip(segment) {
      return [
        segment.label,
        'Share: ' + formatPercent(segment.percent),
        'Last 30d revenue: ' + formatNumber(segment.last30Revenue),
        'Last 30d downloads: ' + formatNumber(segment.last30Downloads),
        'Lifetime revenue: ' + formatNumber(segment.lifetimeRevenue),
        'Lifetime downloads: ' + formatNumber(segment.lifetimeDownloads)
      ].join('\\n');
    }

    function countryTip(row, period) {
      const revenue = row[period.revenueKey];
      const downloads = row[period.downloadKey];
      return [
        'Country: ' + (row.Country || ''),
        'Mode: ' + period.label,
        'Revenue share: ' + formatPercent(countryShare(revenue, period.revenueTotal)),
        'Download share: ' + formatPercent(countryShare(downloads, period.downloadTotal)),
        period.shortLabel + ' revenue: ' + formatNumber(revenue),
        period.shortLabel + ' downloads: ' + formatNumber(downloads),
        'Last 30d revenue: ' + formatNumber(row.Last30DaysRevenue),
        'Last 30d downloads: ' + formatNumber(row.Last30DaysDownloads),
        'Lifetime revenue: ' + formatNumber(row.LifetimeRevenue),
        'Lifetime downloads: ' + formatNumber(row.LifetimeDownloads)
      ].join('\\n');
    }

    function countryShare(value, total) {
      const denominator = Number(total || 0);
      if (!denominator) return 0;
      return Number(value || 0) / denominator * 100;
    }

    function sparkline(rows, large = false) {
      if (!rows.length) return '<div class="small-muted">No history</div>';
      const width = 320;
      const height = large ? 86 : 36;
      const vals = rows.map((r) => Number(r.score || r.value || 0));
      const max = Math.max(...vals, 1);
      const min = Math.min(...vals, 0);
      const span = Math.max(max - min, 1);
      const points = vals.map((v, i) => {
        const x = rows.length === 1 ? 0 : (i / (rows.length - 1)) * width;
        const y = height - 4 - ((v - min) / span) * (height - 8);
        return x.toFixed(1) + ',' + y.toFixed(1);
      }).join(' ');
      return '<svg class="spark" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none" style="height:' + height + 'px"><polyline points="' + points + '" fill="none" stroke="#1684ff" stroke-width="2"/></svg>';
    }

    function formatNumber(value) {
      const n = Number(value || 0);
      return new Intl.NumberFormat('en-US').format(Math.round(n));
    }
    function formatCompact(value) {
      const n = Number(value || 0);
      return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
    }
    function formatPercent(value) {
      const n = Number(value || 0);
      return n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 1 : 0 }) + '%';
    }
    function formatDate(value) {
      if (!value) return "";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return String(value);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    function formatDuration(value) {
      const seconds = Number(value || 0);
      if (!seconds) return "";
      return "0:" + String(Math.round(seconds)).padStart(2, "0");
    }
    function escapeHtml(value) {
      return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
    }
    function escapeAttr(value) { return escapeHtml(value); }
  </script>
</body>
</html>`;
}
