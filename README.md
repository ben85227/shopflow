# ShopFlow — 全端電商平台

時尚服飾電商，React + Node.js + PostgreSQL 全端作品集專案。

## 技術棧

| 層 | 技術 |
|---|---|
| 前端 | React 19 + TypeScript + Vite + Tailwind CSS v4 |
| 狀態管理 | Zustand（Auth + 本地購物車）+ React Query（Server State） |
| 後端 | Node.js + Express 5 + Zod 驗證 |
| 資料庫 | PostgreSQL + Prisma 5 ORM |
| 部署 | Vercel（前端）+ Railway（後端 + DB）|

## 啟動步驟

### 1. 安裝 PostgreSQL
確保本機有 PostgreSQL，建立一個資料庫：
```sql
CREATE DATABASE shopflow;
```

### 2. 後端設定
```bash
cd backend

# 編輯 .env，填入你的 PostgreSQL 連線字串
# DATABASE_URL="postgresql://帳號:密碼@localhost:5432/shopflow"

# 建立資料表
npm run db:migrate

# 填入假資料（15 件商品 + demo 帳號）
npm run db:seed

# 啟動開發伺服器（port 3001）
npm run dev
```

### 3. 前端啟動
```bash
cd frontend
npm run dev
# 開啟 http://localhost:5173
```

## Demo 帳號
- Email：`demo@shopflow.com`
- 密碼：`demo123456`

## 主要功能

- 商品列表（分類篩選、關鍵字搜尋、價格排序、分頁）
- 商品詳情（尺寸/顏色選擇、庫存顯示、評論）
- 購物車（未登入用 localStorage，登入後同步至 DB）
- 會員系統（JWT 驗證）
- 結帳流程（Zod 表單驗證、Prisma Transaction 防超賣）
- 訂單歷史與詳情

## 亮點技術

- **防超賣**：結帳時用 `$transaction + updateMany WHERE stock >= quantity` 原子扣庫存
- **購物車同步**：登入後自動合併本地購物車數量到資料庫
- **軟刪除**：商品下架用 `isActive = false`，不影響歷史訂單
- **訂單快照**：OrderItem 儲存購買當下的價格與商品名稱
