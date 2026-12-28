# SubTracker：個人訂閱服務與定期支出管理

Next.js 15（App Router）+ Tailwind CSS 4 + Recharts + PostgreSQL（Neon）+ Prisma 6。本機與 Vercel 使用同一個資料庫。

## 啟動

1. 複製 `.env.example` 為 `.env`，填入 Neon 連線字串（Neon 後台 → Connect）：
   - `DATABASE_URL`：pooled 連線（主機名稱含 `-pooler`）
   - `DIRECT_URL`：直連（同一串，但主機名稱去掉 `-pooler`）
2. 執行：

```bash
npm install
npm run dev
```

打開 http://localhost:3000 。`npm run dev` 會先自動建立資料表（`prisma db push`），資料庫是空的時才寫入 5 筆 Demo 資料；已有資料就不會動。

> PowerShell 若出現「已停用指令碼執行」，請改用 `npm.cmd install`、`npm.cmd run dev`。

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 啟動開發伺服器（含自動建表、空資料庫時寫入 Demo 資料） |
| `npm run db:setup` | 只做建表 + Demo 資料，不啟動伺服器 |
| `npm run db:reset` | 清空所有訂閱與通知並重新寫入 Demo 資料（有防誤刪確認，見下方） |

### `db:reset` 防誤刪保護

- 在 Vercel 或 `NODE_ENV=production` 環境一律拒絕執行。
- 執行前會顯示主機與資料庫名稱，必須手動輸入資料庫名稱（例如 `neondb`）才會繼續。
- 非互動環境必須設定 `CONFIRM_DB_RESET=<資料庫名稱>`。
- 只刪除資料列，不會刪除資料表或改動 schema。

## 部署到 Vercel

1. 在 Vercel 匯入 GitHub repo（Framework 會自動偵測為 Next.js）。
2. 在 Settings → Environment Variables 加入 `DATABASE_URL` 與 `DIRECT_URL`（跟 `.env` 相同）。
3. Deploy。`npm install` 時的 `postinstall` 會自動執行 `prisma generate`。

資料表已在本機透過 `npm run dev` 建立；之後若修改 `prisma/schema.prisma`，在本機執行 `npm run db:setup` 同步到 Neon 即可。

## 功能

- **儀表板**：每月平均支出、年度總支出、已取消訂閱每月省下金額；分類支出圓餅圖。只有「訂閱中」計入支出，換算規則：年繳 ÷ 12、季繳 ÷ 3、週繳 × 4.33。
- **訂閱管理**：新增／編輯／刪除，列表可依狀態篩選，也能直接在列表切換狀態。新增時可點一鍵模板（Netflix、Spotify、YouTube Premium、Disney+、iCloud+、健身房）。
- **通知鈴鐺**：右上角顯示未讀數，可單則或全部標示已讀。
- **模擬每日排程檢查**：檢查所有「訂閱中」項目：
  - 下次扣款日 ≤ 今天：視為已扣款，推進到下一期，並發一則「已扣款」通知。
  - 距離下次扣款日 ≤ 提前提醒天數：發一則「即將扣款」通知。
  - 同一期同類通知只發一次（資料庫唯一鍵 `subscriptionId + billingDate + type`）。

## Demo 資料

| 服務 | 狀態 | 週期 | 金額 | 下次扣款 | 提醒 |
| --- | --- | --- | --- | --- | --- |
| Netflix | 訂閱中 | 月繳 | 390 | 2 天後 | 3 天前 → 有通知 |
| 健身房（季繳） | 訂閱中 | 季繳 | 3600 | 5 天後 | 7 天前 → 有通知 |
| Spotify | 訂閱中 | 月繳 | 149 | 12 天後 | 3 天前 |
| Notion Plus（年繳） | 訂閱中 | 年繳 | 3000 | 45 天後 | 7 天前 |
| Disney+ | 已取消 | 月繳 | 270 | — | — |

## 專案結構

```
app/api/subscriptions        GET 列表、POST 新增
app/api/subscriptions/[id]   PUT 編輯（可只送部分欄位）、DELETE 刪除
app/api/notifications        GET 列表、PATCH 全部已讀
app/api/notifications/[id]   PATCH 單則已讀
app/api/cron/check           POST 模擬每日排程（之後可交給 Vercel Cron 定時呼叫）
components/                  儀表板、鈴鐺、圓餅圖、列表、表單
lib/calc.ts                  月費換算與統計
lib/scheduler.ts             每日排程邏輯
prisma/schema.prisma         資料模型
prisma/seed.ts               Demo 資料（只在空資料庫時寫入）
prisma/reset.ts              有防誤刪確認的重置
```

## 備註

- Neon 免費方案閒置會休眠，第一次連線需要幾秒喚醒，所以連線字串加了 `connect_timeout=15`。
- `.env` 含資料庫密碼，已列入 `.gitignore`，不會被推上 GitHub。
