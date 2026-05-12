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
