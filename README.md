# AppMagic Crawler Service

Service crawl trang competitor của AppMagic bằng Playwright. Service render trang như trình duyệt thật, bắt các JSON API response của AppMagic, trích xuất bảng competitor nếu DOM có dữ liệu, và lưu HTML/screenshot/network để debug.

## Cài đặt

```bash
npm install
npx playwright install chromium
cp .env.example .env
```

## Chạy bằng CLI

```bash
npm run crawl -- "https://appmagic.rocks/google-play/fluently-ai-english-tutor/app.getfluently.app/competitors"
```

Kết quả được lưu trong `data/<run-id>/result.json`, kèm:

- `page.html`: DOM sau khi render
- `page.png`: screenshot full page
- `network.json`: các API JSON response bắt được

## Chạy HTTP service

```bash
npm run dev
```

```bash
curl -X POST http://localhost:3000/crawl/appmagic/competitors \
  -H "content-type: application/json" \
  -d '{"url":"https://appmagic.rocks/google-play/fluently-ai-english-tutor/app.getfluently.app/competitors"}'
```

## Crawl dữ liệu cần login

Nếu AppMagic yêu cầu đăng nhập/subscription, tạo Playwright storage state rồi set trong `.env`:

```bash
mkdir -p auth
npx playwright codegen --save-storage auth/appmagic.json https://appmagic.rocks/login
```

Sau khi login xong trong browser của Playwright, đóng cửa sổ và thêm:

```bash
APPMAGIC_STORAGE_STATE=auth/appmagic.json
```

## API

`POST /crawl/appmagic/competitors`

Body:

```json
{
  "url": "https://appmagic.rocks/google-play/fluently-ai-english-tutor/app.getfluently.app/competitors",
  "storageStatePath": "auth/appmagic.json",
  "timeoutMs": 60000,
  "outputDir": "data"
}
```

## Upload data len Google Drive (OAuth local)

Khong can gui token cho assistant. Ban dang nhap OAuth tren may cua ban, token duoc luu local.

1) Tao OAuth Client ID (Desktop app) trong Google Cloud Console, sau do set `.env`:

```bash
GOOGLE_OAUTH_CLIENT_ID=...
GOOGLE_OAUTH_CLIENT_SECRET=...
GOOGLE_DRIVE_TOKEN_FILE=.drive-oauth-token.json
```

2) Chay upload thu muc local `data` len folder Drive:

```bash
npm run drive:upload -- --folder "https://drive.google.com/drive/folders/1HgPpr_47M519J22SSqybz1V9u0boweGj" --source data --target data
```

Lan dau tien command se mo browser yeu cau ban login Google va cap quyen Drive. Tu lan sau se tu refresh token.

Lenh se:
- Tao/lay thu muc con `data` trong folder Drive dich
- Upload file moi va update file da ton tai

## Hien thi du lieu tu Google Drive

Co 2 cach:

1) Cau hinh qua `.env`:

```bash
DRIVE_FOLDER_URL=https://drive.google.com/drive/folders/1HgPpr_47M519J22SSqybz1V9u0boweGj
GOOGLE_DRIVE_API_KEY=...
```

2) Hoac nhap link folder truc tiep tren dashboard (o sidebar "Google Drive")

Sau do chay:

```bash
npm run dev
```
