# 台美心理師名錄平台 — 後端與後台管理系統 SASD 規格書

## 1. 系統總覽與部署架構 (System Architecture)

### 1.1 技術棧選型

- 前端（後台 & 前台公開表單）： Vite + Vue 3 (Composition API) + TypeScript + Tailwind CSS + Naive UI
- 後端 API： .NET 8 / .NET 9 Web API (C#)，搭配 Entity Framework Core (Npgsql)
- 資料庫： Neon PostgreSQL（部署於美西 AWS us-west-2 Oregon）
- 物件儲存（圖床）： Cloudflare R2（存放裁切壓縮後的 WebP 大頭照）
- 安全與通知服務： Cloudflare Turnstile（表單防機器人驗證）、Resend API（系統交易型通知信）

### 1.2 網域與部署拓撲（主要受眾：美國，次要：台灣）

- https://[domain]：前台主站（Cloudflare Pages）
- https://admin.[domain]：後台管理系統（Cloudflare Pages）
- https://api.[domain]：.NET Core 後端 API（Render / Railway / Fly.io 美西節點）
- https://assets.[domain]：Cloudflare R2 公開讀取網域

## 2. 角色權限矩陣 (RBAC Matrix)

系統劃分為三種存取層級，採 JWT Bearer Token 進行後端驗證：

| 功能模組 / 操作權限                     | Public (免登入訪客) | Admin (客戶管理員) | System (開發者最高權限) |
| --------------------------------------- | ------------------- | ------------------ | ----------------------- |
| 瀏覽前台名錄 & 篩選醫師                 | ✅                  | ✅                 | ✅                      |
| 送出外部醫師申請表單 (/apply)           | ✅ (需 Turnstile)   | ✅                 | ✅                      |
| 登入後台管理系統                        | ❌                  | ✅                 | ✅                      |
| 醫師資料 CRUD / 上下架 / 匯出           | ❌                  | ✅                 | ✅                      |
| 待審核申請單：檢視 / 核准 / 退回        | ❌                  | ✅                 | ✅                      |
| 全局自訂欄位：新增 / 編輯 / 排序 / 停用 | ❌                  | ✅                 | ✅                      |
| 全站設定：Title、Slogan、表單開關       | ❌                  | ✅                 | ✅                      |
| 帳號管理：新增 Admin / 重設 Admin 密碼  | ❌                  | ❌ (僅改自身密碼)  | ✅                      |
| 執行舊資料匯入工具 (GAS Migration)      | ❌                  | ❌                 | ✅                      |

## 3. 資料庫設計與 ERD (PostgreSQL + JSONB)

### 3.1 實體關聯圖 (Mermaid ERD)

```mermaid
erDiagram
    ACCOUNTS {
        uuid id PK
        varchar username UK
        varchar password_hash
        varchar role "system | admin"
        boolean is_active
        timestamptz last_login_at
        timestamptz created_at
    }

    SITE_SETTINGS {
        varchar key PK "site_info | form_config"
        jsonb value "Title, Slogan, 申請表單公告等"
        timestamptz updated_at
        uuid updated_by FK
    }

    CUSTOM_FIELD_DEFINITIONS {
        uuid id PK
        varchar field_key UK "建立後鎖定，不可修改"
        varchar section "basic | practice | region"
        varchar label
        varchar field_type "text|textarea|url|boolean|select|multiselect"
        jsonb options "下拉或多選選項陣列"
        jsonb depends_on "條件連動規則"
        boolean is_required
        boolean show_in_form "是否顯示於外部表單"
        boolean is_public "是否顯示於前台名片"
        boolean is_filterable "是否作為前台篩選器"
        varchar filter_group "篩選器分類標題"
        int sort_order
        boolean is_active "軟刪除旗標"
        timestamptz created_at
    }

    DOCTORS {
        uuid id PK
        varchar member_name_en
        varchar member_name_ch
        text avatar_url "R2 圖片網址"
        varchar mail
        boolean is_member
        boolean descent
        varchar status "published | draft | hidden"
        jsonb custom_data "存放所有活動式欄位值"
        timestamptz created_at
        timestamptz updated_at
    }

    DOCTOR_SUBMISSIONS {
        uuid id PK
        varchar member_name_en
        varchar member_name_ch
        text avatar_url "暫存 R2 圖片網址"
        varchar mail
        boolean is_member
        boolean descent
        jsonb custom_data
        varchar review_status "pending | approved | rejected"
        text reject_reason
        uuid reviewed_by FK
        timestamptz reviewed_at
        timestamptz submitted_at
    }

    ACCOUNTS ||--o{ SITE_SETTINGS : "updates"
    ACCOUNTS ||--o{ DOCTOR_SUBMISSIONS : "reviews"
```

### 3.2 核心資料表 DDL 建表語法 (SQL)

```sql
-- 1. 後台帳號表
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,                 -- 使用 BCrypt 或 ASP.NET Identity PasswordHasher
    role VARCHAR(20) NOT NULL DEFAULT 'admin',   -- 'system' | 'admin'
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 全站設定表 (Key-Value JSONB，包含前台 Title / Slogan 與表單設定)
CREATE TABLE site_settings (
    key VARCHAR(50) PRIMARY KEY,
    value JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by UUID REFERENCES accounts(id)
);

-- 預設寫入前台標題、Slogan 與表單設定
INSERT INTO site_settings (key, value) VALUES
('site_info', '{"title": "台美心理師名錄", "slogan": "連結專業與溫暖的心理健康資源", "contactEmail": "admin@example.com"}'),
('form_config', '{"isOpen": true, "welcomeTitle": "醫師資料登錄申請", "welcomeDescription": "請填寫以下資訊，審核通過後將公開於名錄中。"}');

-- 3. 全局自訂欄位定義表
CREATE TABLE custom_field_definitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    field_key VARCHAR(64) UNIQUE NOT NULL,
    section VARCHAR(50) NOT NULL DEFAULT 'basic',
    label VARCHAR(100) NOT NULL,
    field_type VARCHAR(30) NOT NULL,             -- 'text', 'textarea', 'url', 'boolean', 'select', 'multiselect'
    options JSONB NOT NULL DEFAULT '[]'::jsonb,
    depends_on JSONB DEFAULT NULL,               -- 例: {"field_key": "licensureTaiwan", "value": true}
    placeholder VARCHAR(200),
    is_required BOOLEAN NOT NULL DEFAULT false,
    show_in_form BOOLEAN NOT NULL DEFAULT true,
    is_public BOOLEAN NOT NULL DEFAULT true,
    is_filterable BOOLEAN NOT NULL DEFAULT false,
    filter_group VARCHAR(50),
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. 醫師正式主表
CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_name_en VARCHAR(100) NOT NULL,
    member_name_ch VARCHAR(100),
    avatar_url TEXT,
    mail VARCHAR(150) NOT NULL,
    is_member BOOLEAN NOT NULL DEFAULT false,
    descent BOOLEAN NOT NULL DEFAULT false,
    status VARCHAR(20) NOT NULL DEFAULT 'published', -- 'published' | 'draft' | 'hidden'
    custom_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_doctors_status ON doctors(status);
CREATE INDEX idx_doctors_custom_data ON doctors USING GIN (custom_data);

-- 5. 外部申請待審核暫存表
CREATE TABLE doctor_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_name_en VARCHAR(100) NOT NULL,
    member_name_ch VARCHAR(100),
    avatar_url TEXT,
    mail VARCHAR(150) NOT NULL,
    is_member BOOLEAN NOT NULL DEFAULT false,
    descent BOOLEAN NOT NULL DEFAULT false,
    custom_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    review_status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending' | 'approved' | 'rejected'
    reject_reason TEXT,
    reviewed_by UUID REFERENCES accounts(id),
    reviewed_at TIMESTAMPTZ,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_submissions_status ON doctor_submissions(review_status);
```

## 4. 關鍵業務流程與實作指南（針對無經驗項目提供標準方案）

### 4.1 帳號密碼與安全性實作（極簡安全版）

- 密碼雜湊： 後端直接使用 .NET 內建的 Microsoft.AspNetCore.Identity.PasswordHasher<Account>（無需引入整套複雜的 Identity 資料表），自動完成加鹽（Salt）與 PBKDF2 雜湊，嚴禁明文儲存。
- 登入驗證： 驗證通過後核發 JWT Token（有效期限設為 8 小時），Payload 包含 sub (UserId) 與 role (system 或 admin)。
- 密碼重設流程： 僅開放 system 角色呼叫 PUT /api/admin/accounts/{id}/reset-password，直接輸入新密碼並重新雜湊寫入，無需開發忘記密碼寄信與重設 Token 機制。

### 4.2 外部申請信件通知（推薦使用 Resend API）

相較於傳統 SMTP 容易進垃圾信箱且設定繁瑣，強烈推薦使用 Resend（每月 3,000 封免費，只需發送一個 HTTP POST 請求即可寄信）：

- **觸發時機 A（新申請通知管理員）：** 當外部醫師送出 /apply 表單並寫入 doctor_submissions 後，後端非同步呼叫 Resend API，寄信通知 site_settings.site_info.contactEmail（內容附帶後台審核連結）。
- **觸發時機 B（審核結果通知醫師）：** 當管理員在後台按下「核准」或「退回（附原因）」時，後端自動寄信通知該醫師的 mail。(註：建議將寄信邏輯封裝為 IEmailService，開發初期可先實作 ConsoleEmailService 印出 Log，網域買好後再切換為 ResendEmailService。)

### 4.3 舊資料與 Google Drive 照片匯入腳本 (Migration)

針對舊版 GAS JSON 與 Google Drive Thumbnail 連結，由 System 帳號在系統上線前執行一次性的匯入工具（POST /api/system/migrate-gas）：

1. **照片轉存至 Cloudflare R2（關鍵防斷鏈）：**
   - Google Drive 的 Thumbnail 網址容易因權限或 Google 政策變更而失效，且跨國載入較慢。
   - 匯入腳本讀取到 Google Drive URL 後，由 .NET 後端透過 HttpClient 下載該圖片位元流，轉檔為 .webp 並直接上傳至 Cloudflare R2，取得全新的 https://assets.[domain]/avatars/{uuid}.webp 寫入 doctors.avatar_url（若下載失敗則記錄 Log 並暫保留原連結）。

2. **結構扁平化轉換：**
   - 將原本 list 陣列中 hasService === true 的項目提取出來，對應轉入 custom_data 陣列，移除所有 false 冗餘資料。

## 5. RESTful API 規格草案

### 5.1 前台公開端點 (Public Endpoints)

- GET /api/public/bootstrap：一次取得前台初始化所需資料（site_info 的 Title/Slogan、form_config、所有啟用中的 custom_field_definitions）。
- GET /api/public/doctors：取得所有 status = 'published' 的醫師名單（回傳固定欄位 + is_public = true 的 custom_data）。
- POST /api/public/upload-avatar：外部申請者上傳大頭照（限制檔案大小 < 2MB、僅限 JPG/PNG/WebP），回傳 R2 暫存圖片網址。
- POST /api/public/submissions：接收外部醫師申請表單（Header 需帶 cf-turnstile-response 驗證碼），驗證通過後寫入 doctor_submissions 並觸發通知信。

### 5.2 後台管理端點 (Admin & System Endpoints — 需 JWT)

- **驗證與帳號**
  - POST /api/auth/login：帳密登入取得 JWT。
  - PUT /api/auth/change-password：修改目前登入帳號的密碼。
  - GET /api/system/accounts / POST /api/system/accounts / PUT /api/system/accounts/{id}/reset-password：[限 System] 管理後台帳號。

- **醫師與審核管理**
  - GET /api/admin/doctors：取得所有狀態的醫師列表（支援關鍵字與狀態篩選）。
  - POST /api/admin/doctors / PUT /api/admin/doctors/{id} / DELETE /api/admin/doctors/{id}：新增、編輯（管理員手動幫舊醫師更新資料）、刪除醫師。
  - GET /api/admin/submissions：取得待審核申請列表。
  - POST /api/admin/submissions/{id}/approve：一鍵核准（在資料庫 Transaction 內將資料寫入 doctors 主表，並將 review_status 標記為 approved）。
  - POST /api/admin/submissions/{id}/reject：退回申請並記錄 reject_reason。

- **動態欄位與全站設定**
  - GET /api/admin/custom-fields / POST / PUT /{id}：管理全局自訂欄位。
  - PATCH /api/admin/custom-fields/reorder：接收欄位 ID 陣列，批次更新 sort_order。
  - GET /api/admin/settings / PUT /api/admin/settings/{key}：修改前台 Title、Slogan 及申請表單公告。

## 6. 後台前端頁面與 Naive UI 元件規劃

建議專案採用以下路由結構與 Naive UI 元件組合，確保開發速度與視覺一致性：

| 路由路徑                        | 頁面名稱         | 核心 Naive UI 元件                                                        | 頁面職責                                                         |
| ------------------------------- | ---------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| /login                          | 登入頁           | NCard, NForm, NInput, NButton                                             | 帳號密碼驗證、儲存 JWT 至 Pinia / LocalStorage。                 |
| /doctors                        | 醫師管理列表     | NDataTable, NTag, NSwitch, NInput, NSelect                                | 搜尋醫師、快速切換上架/隱藏狀態、匯出全體 CSV 備份。             |
| /doctors/create<br>/doctors/:id | 醫師新增/編輯頁  | NForm, NGrid, NUpload (+ vue-advanced-cropper), 自建 <DynamicFieldsForm/> | 編輯固定基本資料、裁切上傳大頭照、動態渲染活動式欄位。           |
| /submissions                    | 待審核資料佇列   | NTabs (待審/已核准/已退回), NDrawer (側邊檢視詳情), NModal (填寫退回原因) | 檢視外部提交資料，提供一鍵核准上架或退回。                       |
| /custom-fields                  | 全局自訂欄位管理 | vuedraggable, NModal, NSelect, NDynamicTags (編輯下拉選項), NSwitch       | 統一增減欄位、設定是否必填/前台顯示/作為篩選器、拖拉排序。       |
| /settings                       | 全站與表單設定   | NTabs, NForm, NInput, NSwitch                                             | 設定前台 Title、Slogan、管理員通知信箱、表單開放開關與說明文字。 |
| /accounts                       | 帳號權限管理     | NDataTable, NModal (v-if="userRole === 'system'")                         | 僅 System 帳號可見，用於建立 Admin 帳號與重設密碼。              |
