export type StoreSlug = "google-play" | "iphone";

export type CrawlTarget = {
  url?: string;
  store?: number | StoreSlug;
  storeApplicationId?: string;
  appIds?: string[];
  authToken?: string;
  cookie?: string;
  xClientFingerprint?: string;
  country?: string;
  dateFrom?: string;
  dateTo?: string;
  count?: number;
  scoreMetric?: string;
  outputDir?: string;
  downloadAssets?: boolean;
};

export type AppMagicRequestOptions = {
  authToken?: string;
  cookie?: string;
  xClientFingerprint?: string;
};

export type CapturedApiResponse = {
  name: string;
  url: string;
  method: string;
  status: number;
  savedTo: string;
};

export type DownloadedAsset = {
  creativeId: string;
  sourceUrl: string;
  savedTo: string;
  contentType?: string;
  bytes: number;
};

export type CrawlResult = {
  sourceUrl?: string;
  crawledAt: string;
  productSlug: string;
  store: number;
  storeApplicationId: string;
  unitedApplicationId?: number | string;
  appIds: string[];
  apiResponses: CapturedApiResponse[];
  downloadedAssets: DownloadedAsset[];
  artifacts: {
    directory: string;
    mediaDirectory: string;
    manifestPath: string;
  };
};

export type StoredAppSummary = {
  slug: string;
  name?: string;
  iconUrl?: string;
  crawledAt?: string;
  store?: number;
  storeApplicationId?: string;
  unitedApplicationId?: number | string;
  appIds?: string[];
  directory: string;
};
