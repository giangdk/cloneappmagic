import path from "node:path";
import { config as loadEnv } from "dotenv";
import { resolveDriveFolderId, uploadLocalDirectoryToDrive } from "./driveData.js";
import { getDriveAccessTokenFromOAuth } from "./driveOauth.js";

loadEnv();
loadEnv({ path: ".env.example", override: false });

const args = process.argv.slice(2);
const sourceIndex = args.findIndex((arg) => arg === "--source" || arg === "-s");
const folderIndex = args.findIndex((arg) => arg === "--folder" || arg === "-f");
const targetNameIndex = args.findIndex((arg) => arg === "--target" || arg === "-t");

const sourceDir = sourceIndex >= 0 ? args[sourceIndex + 1] : "data";
const folderInput =
    (folderIndex >= 0 ? args[folderIndex + 1] : undefined) ?? process.env.DRIVE_FOLDER_URL ?? process.env.DRIVE_FOLDER_ID;
const targetSubfolderName = targetNameIndex >= 0 ? args[targetNameIndex + 1] : path.basename(path.resolve(sourceDir));
const tokenFilePath = process.env.GOOGLE_DRIVE_TOKEN_FILE || ".drive-oauth-token.json";

if (!folderInput) {
    console.error("Missing Drive folder. Use --folder <drive-folder-link-or-id> or set DRIVE_FOLDER_URL/DRIVE_FOLDER_ID in .env");
    process.exit(1);
}

const folderId = resolveDriveFolderId(folderInput);
if (!folderId) {
    console.error("Invalid Google Drive folder link/id. Example: https://drive.google.com/drive/folders/<id>");
    process.exit(1);
}

const accessToken = await resolveAccessToken();

const result = await uploadLocalDirectoryToDrive(
    { folderId, accessToken },
    sourceDir,
    { targetSubfolderName: targetSubfolderName || undefined }
);

console.log(
    JSON.stringify(
        {
            ok: true,
            sourceDir: path.resolve(sourceDir),
            driveFolderId: folderId,
            targetFolderId: result.targetFolderId,
            targetSubfolderName: result.targetSubfolderName,
            createdFolders: result.createdFolders,
            uploadedFiles: result.uploadedFiles,
            updatedFiles: result.updatedFiles
        },
        null,
        2
    )
);

async function resolveAccessToken() {
    if (process.env.GOOGLE_DRIVE_ACCESS_TOKEN) return process.env.GOOGLE_DRIVE_ACCESS_TOKEN;

    const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
        console.error("Missing OAuth client config. Set GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET in .env.");
        process.exit(1);
    }

    return getDriveAccessTokenFromOAuth({
        clientId,
        clientSecret,
        tokenFilePath,
        scopes: ["https://www.googleapis.com/auth/drive.file"]
    });
}
