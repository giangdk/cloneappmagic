import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

type CachedToken = {
    access_token: string;
    refresh_token?: string;
    token_type?: string;
    scope?: string;
    expires_in?: number;
    expires_at?: number;
};

type OAuthConfig = {
    clientId: string;
    clientSecret: string;
    tokenFilePath: string;
    scopes: string[];
};

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const DEFAULT_REDIRECT_PORT = 53682;

export async function getDriveAccessTokenFromOAuth(config: OAuthConfig): Promise<string> {
    const cached = await readCachedToken(config.tokenFilePath);
    if (cached?.access_token && isTokenValid(cached)) return cached.access_token;

    if (cached?.refresh_token) {
        const refreshed = await refreshAccessToken(config, cached.refresh_token);
        const merged = {
            ...cached,
            ...refreshed,
            refresh_token: refreshed.refresh_token ?? cached.refresh_token,
            expires_at: Date.now() + Math.max(30, Number(refreshed.expires_in ?? 3600)) * 1000
        } satisfies CachedToken;
        await saveCachedToken(config.tokenFilePath, merged);
        return merged.access_token;
    }

    const issued = await runInteractiveOAuth(config);
    await saveCachedToken(config.tokenFilePath, issued);
    return issued.access_token;
}

async function runInteractiveOAuth(config: OAuthConfig): Promise<CachedToken> {
    const redirectUri = `http://127.0.0.1:${DEFAULT_REDIRECT_PORT}/oauth2callback`;
    const authUrl = new URL(GOOGLE_AUTH_URL);
    authUrl.searchParams.set("client_id", config.clientId);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", config.scopes.join(" "));
    authUrl.searchParams.set("access_type", "offline");
    authUrl.searchParams.set("prompt", "consent");

    console.log("Open this URL in your browser to authorize Google Drive access:");
    console.log(authUrl.toString());
    openInBrowser(authUrl.toString());

    const code = await waitForAuthCode(redirectUri, authUrl.toString());
    const token = await exchangeCodeForToken(config, code, redirectUri);

    return {
        ...token,
        expires_at: Date.now() + Math.max(30, Number(token.expires_in ?? 3600)) * 1000
    };
}

async function waitForAuthCode(redirectUri: string, authUrl: string): Promise<string> {
    const codeFromCallback = await waitForCodeFromLocalCallback(redirectUri).catch(() => undefined);
    if (codeFromCallback) return codeFromCallback;

    const rl = createInterface({ input, output });
    try {
        console.log("Could not capture callback automatically.");
        console.log("After approving access, copy the code from redirected URL and paste here.");
        console.log(`Auth URL: ${authUrl}`);
        const code = (await rl.question("Authorization code: ")).trim();
        if (!code) throw new Error("Missing authorization code.");
        return code;
    } finally {
        rl.close();
    }
}

function waitForCodeFromLocalCallback(redirectUri: string): Promise<string> {
    const url = new URL(redirectUri);
    const host = url.hostname;
    const port = Number(url.port || DEFAULT_REDIRECT_PORT);
    const pathname = url.pathname;

    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            server.close(() => reject(new Error("OAuth callback timeout.")));
        }, 120_000);

        const server = createServer((req, res) => {
            const requestUrl = new URL(req.url || "/", `http://${host}:${port}`);
            if (requestUrl.pathname !== pathname) {
                res.statusCode = 404;
                res.end("Not found");
                return;
            }
            const code = requestUrl.searchParams.get("code");
            const error = requestUrl.searchParams.get("error");
            if (error) {
                res.statusCode = 400;
                res.end(`OAuth error: ${error}`);
                clearTimeout(timeout);
                server.close(() => reject(new Error(`OAuth error: ${error}`)));
                return;
            }
            if (!code) {
                res.statusCode = 400;
                res.end("Missing code");
                return;
            }
            res.statusCode = 200;
            res.setHeader("content-type", "text/html; charset=utf-8");
            res.end("<h2>Google Drive authorization successful. You can close this tab.</h2>");
            clearTimeout(timeout);
            server.close(() => resolve(code));
        });

        server.on("error", (error) => {
            clearTimeout(timeout);
            reject(error);
        });

        server.listen(port, host);
    });
}

async function exchangeCodeForToken(config: OAuthConfig, code: string, redirectUri: string): Promise<CachedToken> {
    const body = new URLSearchParams();
    body.set("code", code);
    body.set("client_id", config.clientId);
    body.set("client_secret", config.clientSecret);
    body.set("redirect_uri", redirectUri);
    body.set("grant_type", "authorization_code");

    const response = await fetch(GOOGLE_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
    });

    if (!response.ok) throw new Error(`OAuth token exchange failed ${response.status}: ${await response.text()}`);
    return (await response.json()) as CachedToken;
}

async function refreshAccessToken(config: OAuthConfig, refreshToken: string): Promise<CachedToken> {
    const body = new URLSearchParams();
    body.set("client_id", config.clientId);
    body.set("client_secret", config.clientSecret);
    body.set("refresh_token", refreshToken);
    body.set("grant_type", "refresh_token");

    const response = await fetch(GOOGLE_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
    });

    if (!response.ok) throw new Error(`OAuth refresh failed ${response.status}: ${await response.text()}`);
    return (await response.json()) as CachedToken;
}

function openInBrowser(url: string) {
    if (process.platform === "darwin") {
        spawn("open", [url], { stdio: "ignore", detached: true }).unref();
        return;
    }
    if (process.platform === "win32") {
        spawn("cmd", ["/c", "start", "", url], { stdio: "ignore", detached: true }).unref();
        return;
    }
    spawn("xdg-open", [url], { stdio: "ignore", detached: true }).unref();
}

async function readCachedToken(filePath: string): Promise<CachedToken | undefined> {
    try {
        const raw = await readFile(filePath, "utf8");
        return JSON.parse(raw) as CachedToken;
    } catch {
        return undefined;
    }
}

async function saveCachedToken(filePath: string, token: CachedToken) {
    const destination = path.resolve(filePath);
    await writeFile(destination, JSON.stringify(token, null, 2), "utf8");
}

function isTokenValid(token: CachedToken) {
    return Number(token.expires_at ?? 0) > Date.now() + 60_000;
}
