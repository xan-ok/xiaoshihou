# 小時候

懷舊主題網站「小時候」：記錄並展示有年代感的老物件、舊遊戲、零食與聲音，讓這些老東西不被遺忘。專案為**公益、非盈利**定位，不提供支付、打賞、會員或商品交易。

**語言版本：** [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md)

## 三語支援

全站支援簡體中文、繁體中文與英文，路徑前綴分別為 `/zh-cn`、`/zh-tw`、`/en`。

- 根路徑依 Cookie → IP 歸屬地 → `Accept-Language` → 簡體預設自動跳轉。
- 手動語言切換寫入 `xs_locale` Cookie（1 年）。
- 導覽、頁面、表單、錯誤提示、列舉標籤均已三語化；種子條目標題/摘要提供三語，正文保留中文原文並標註；使用者投稿不自動翻譯。
- 使用者協議、隱私政策、社群公約、侵權投訴均有三語版本。
- 實作說明見 [docs/i18n.md](docs/i18n.md)。

## 目前功能範圍

- **瀏覽**：首頁、四類分類頁、關鍵字/地區/年代搜尋、條目詳情、公開使用者主頁。
- **內容**：條目投稿（主圖 + 最多 6 張附屬圖，提交後待審）、條目補充（文字 + 最多 6 圖，需審核）、一級留言（最多 9 圖）、評分、收藏。
- **廣場**：圖文/純文字貼文、推薦/最新/最熱、按讚、收藏、留言、作者自刪。
- **帳號**：使用者名稱註冊/登入、個人中心、簡介、頭像、生日年代標籤、投稿等級、自助註銷。
- **治理**：站內檢舉（貼文、條目、留言、補充、使用者）、管理員隱藏/刪除/封禁、使用者回饋、管理員單向站內信。
- **分享**：已上架條目產生 1080×1440 分享卡片 PNG，行動端優先系統分享。
- **後台**：概覽、條目上下架/編輯/合併、留言管理、補充審核、貼文管理、檢舉處理、回饋處理、站內信、使用者封禁、管理員改密。
- **內容基線**：種子 110 條條目；95 條由產生工具產出封面，15 條早期封面未留存同源備份。

逐項功能、程式位置、權限、狀態機、資料表、遷移與介面見 [docs/FEATURES.md](docs/FEATURES.md)。

## 技術棧

- Next.js 16（App Router）+ React 19 + TypeScript
- Tailwind CSS 4（`@tailwindcss/turbopack`）
- PostgreSQL + Drizzle ORM / drizzle-kit
- postgres.js 連線池
- 自研伺服器端工作階段（scrypt + HttpOnly Cookie）
- 本機圖片儲存（`StorageDriver` 適配層，後續可替換為 OSS/CDN）
- Zod 環境變數與介面驗證
- pnpm

## 環境需求

- Node.js >= 20.9
- pnpm 10+
- PostgreSQL 16+（本機驗證使用 PostgreSQL 18）
- 選用：Docker（用於 `docker-compose.yml` 啟動開發資料庫）

## 本機啟動

1. 安裝依賴：

   ```bash
   pnpm install
   ```

2. 準備環境變數：

   ```bash
   cp .env.example .env
   ```

   依實際情況修改 `DATABASE_URL`。圖片預設寫入 `storage/uploads`，可用 `UPLOAD_DIR` 覆蓋；該目錄已加入 `.gitignore`。

3. 啟動資料庫（二選一）：

   ```bash
   # 方式 A：Docker
   docker compose up -d db

   # 方式 B：本機 PostgreSQL
   createdb xiaoshihou_dev
   ```

4. 執行遷移與種子：

   ```bash
   pnpm db:migrate
   pnpm db:seed
   pnpm db:seed:content
   ```

   `db:seed` 寫入基礎標籤；`db:seed:content` 冪等寫入 110 條正式條目並綁定種子封面。`db:seed:demo` 僅保留為早期示範資料腳本。

5. 啟動開發服務：

   ```bash
   pnpm dev
   ```

   開啟 http://localhost:3000 ，健康檢查為 http://localhost:3000/api/v1/health 。

## 常用腳本

| 命令 | 說明 |
| --- | --- |
| `pnpm dev` | 啟動開發伺服器 |
| `pnpm build` | 生產建置 |
| `pnpm start` | 啟動生產建置 |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript 型別檢查 |
| `pnpm db:generate` | 依 schema 產生遷移 |
| `pnpm db:migrate` | 執行遷移 |
| `pnpm db:seed` | 冪等寫入基礎標籤 |
| `pnpm db:seed:content` | 冪等寫入 110 條正式條目與種子封面 |
| `pnpm db:seed:demo` | 冪等寫入早期示範條目（保留備用） |

## 專案結構

```text
app/                 Next.js 頁面與 Route Handler
  [locale]/          三語頁面：zh-cn / zh-tw / en
    admin/           管理後台
    category/        分類頁
    item/            條目詳情
    me/              個人中心
    plaza/           懷舊廣場
    u/               公開使用者主頁
  api/v1/            業務介面
proxy.ts             語言判斷與無前綴路徑跳轉
components/          共用 UI 元件
db/
  schema.ts          Drizzle 資料模型
  seed.ts            基礎標籤種子
  seed-content.ts    正式條目種子
  seed-translations.ts 種子條目三語標題/摘要
drizzle/             12 個遷移檔案（0000–0011）
lib/
  auth/              密碼、工作階段、CSRF 與表單回應
  i18n/              語言設定、伺服器/客戶端取值、API 訊息翻譯
  legal.ts           依語言讀取 docs/legal
  items.ts           條目查詢層
  posts.ts           廣場與熱度
  categories.ts      分類與三語標籤
  regions.ts         地區與三語標籤
  reports.ts         檢舉類型與原因
  feedback.ts        回饋類型與狀態
  messages.ts        站內信
  share-card.ts      分享卡片資料與 QR Code
  storage.ts         本機儲存適配層
storage/uploads/     本機圖片（已忽略，不提交）
docs/                功能索引、產品/進展、i18n、分享卡片、部署、法律、風險
```

## 文件

| 文件 | 用途 |
| --- | --- |
| [docs/FEATURES.md](docs/FEATURES.md) | 功能總清單與程式索引 |
| [docs/DOC-MAINTENANCE.md](docs/DOC-MAINTENANCE.md) | 文件關聯更新 checklist |
| [PRODUCT.md](PRODUCT.md) | 產品範圍與已確認決策 |
| [STATUS.md](STATUS.md) | 階段進展、驗收與限制 |
| [docs/i18n.md](docs/i18n.md) | 多語言機制 |
| [docs/share-card.md](docs/share-card.md) | 分享卡片 |
| [docs/deployment/launch-plan.md](docs/deployment/launch-plan.md) | 部署上線方案 |
| [docs/legal/](docs/legal/) | 三語法律文本 |
| [docs/risk/risk-register.md](docs/risk/risk-register.md) | 風險清單 |

## 已知限制

- 未提供電子郵件、找回密碼、電子郵件驗證、登入裝置管理；`email` 僅保留欄位。
- 限流為單程序記憶體實作，重啟清零，多實例需換共享儲存。
- 圖片為本機儲存，未產生多尺寸縮圖；部署或換機需同步 `storage/uploads`。
- 條目未做實體刪除；檢舉中的「刪除」實際設為下線。
- 檢舉無站內通知、申訴工單與自動審核；封禁無到期時間。
- 個人中心列表未分頁；使用者投稿不自動翻譯。
- 部署、OSS/CDN 與 Docker 實機驗證暫緩。
