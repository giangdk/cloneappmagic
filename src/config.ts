import "dotenv/config";

export const config = {
  port: Number(process.env.PORT ?? 3000),
  headless: (process.env.HEADLESS ?? "true").toLowerCase() !== "false",
  crawlTimeoutMs: Number(process.env.CRAWL_TIMEOUT_MS ?? 60_000),
  outputDir: process.env.OUTPUT_DIR ?? "data",
  appmagicStorageState: process.env.APPMAGIC_STORAGE_STATE || undefined,
  appmagicAuthToken: process.env.APPMAGIC_AUTH_TOKEN || undefined,
  appmagicCookie: process.env.APPMAGIC_COOKIE || undefined,
  appmagicFingerprint: process.env.APPMAGIC_X_CLIENT_FINGERPRINT || undefined,
  driveFolderId: process.env.DRIVE_FOLDER_ID || process.env.DRIVE_FOLDER_URL || undefined,
  googleDriveApiKey: process.env.GOOGLE_DRIVE_API_KEY || undefined
};
