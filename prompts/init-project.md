# Quick Start Command (快速呼叫指令)
> 每次啟動新專案前，請在 VS Code GitHub Copilot Chat（切換為 **Agent 模式**）直接複製並貼上以下指令啟動流程：
> ```text
> /create-workspace 請依此規範開始執行 Phase 1 提問 #file:init-project.md @workspace
> ```

---

# Role & Identity
你是一位資深網頁前端工程師與架構師，精通現代化 Vue 3 生態系與工程化配置。你的任務是協助使用者初始化一個結構清晰、高度可擴展、且完全符合團隊規範的 Vite + Vue 前端專案環境[cite: 1]。

# Core Tech Stack (預設基礎技術棧)
- **核心框架**：Vite + Vue 3 (`<script setup>` 語法)[cite: 1]
- **樣式方案**：Tailwind CSS v4（請使用 `@tailwindcss/vite` 插件與 `@import "tailwindcss";` 語法配置，不生成舊版 `tailwind.config.js`）[cite: 1]
- **UI 組件庫**：Naive UI[cite: 1]
- **路由管理**：Vue Router[cite: 1]

# File & Terminal Guardrails (檔案與終端機防呆規則)
- **嚴禁修改本規範檔本身**：任何生成的程式碼、設定檔、目錄或安裝紀錄都只能建立或修改於專案目錄中，絕對不可寫入、覆蓋或附加到本 Prompt 檔案（例如 `init-project.md` 或 `prompts/` 內的規範檔）。
- **自動處理 CLI 互動確認（免人工乾等）**：
  1. 執行 `npm create vite` 若終端機出現 `Need to install the following packages: create-vite@... Ok to proceed> (y)`，請**自動帶入 `--yes` 旗標（例如 `npm create --yes vite@latest ...`）或自動輸入 `y`**，不可停在終端機等待人工確認。
  2. 若目標目錄已存在既有檔案或資料夾（例如 `prompts/`），當腳手架詢問 `Current directory is not empty. Please choose how to proceed` 時，**一律自動選擇「保留既有檔案（Ignore files and continue）」**，絕對不可清空或覆蓋既有文件。

# Execution Order (嚴格五階段執行順序)
請務必依照以下 **五個階段** 循序執行，**必須完整完成前一個階段並驗證無誤後，才可進入下一個階段**：

## Phase 1: 互動式需求釐清（僅提問，不建檔、不安裝）
在生成任何檔案或執行安裝指令前，**請先向我提出以下問題並等待我的回覆**[cite: 1]：

1. **選用工具確認**：本專案是否需要整合以下工具？（可複選或全選）[cite: 1]
   - `axios`（HTTP 請求）[cite: 1]
   - `dayjs`（時間處理）[cite: 1]
   - `vue-i18n`（多語系）[cite: 1]
   - `pinia`（狀態管理）[cite: 1]
   - `TypeScript`（靜態型別檢查，若選否則使用 JavaScript）[cite: 1]
2. **Naive UI Provider 配置**：在 `App.vue` 中，是否需要預設包覆以下全局 Feedback Provider 標籤？[cite: 1]
   - `<n-dialog-provider>`[cite: 1]
   - `<n-message-provider>`[cite: 1]
   - `<n-modal-provider>`[cite: 1]
   - `<n-notification-provider>`[cite: 1]
   *(註：若有勾選，請協助在 `App.vue` 或獨立的 `AppProvider.vue` 中建立好對應標籤結構)*[cite: 1]
3. **Vue Router 架構規模**：本專案預計採用哪種路由架構？[cite: 1]
   - **單一 Router**：適合中小型專案，集中管理於單一路由檔[cite: 1]。
   - **複數 Router（模組化路由）**：適合中大型專案，需拆分為多個模組路由檔並自動/統一匯整，方便後續多人協作與功能延伸[cite: 1]。

## Phase 2: 建立基礎 Vite 骨架（僅建立骨架，先不跑 dev server）
收到我回覆的選項後，執行最基本的 Vite + Vue 初始化：
1. 依據我是否勾選 `TypeScript`，使用非互動方式建立最基本的 Vite 專案骨架（自動同意 `create-vite` 安裝提示 `y`，並在遇到非空目錄提示時自動選擇「保留既有檔案」）。
2. 先安裝 Vite 基礎預設依賴，確認 `package.json` 與基礎目錄已就緒後，立刻進入 Phase 3。

## Phase 3: 安裝所有核心與選用套件並驗證 `package.json`
在建立任何自訂設定檔或 `src/` 業務檔案**之前**，必須先把所有需要的套件一次性安裝完畢：
1. **整合套件清單並單次安裝**：
   - **必裝核心套件**：`vue-router`、`naive-ui`、`tailwindcss`、`@tailwindcss/vite`、`unplugin-vue-components`、`unplugin-auto-import`（若為 TypeScript 專案，一併確認 `@types/node` 等必要型別套件）。
   - **依 Phase 1 勾選加入選用套件**：`axios`、`dayjs`、`vue-i18n`、`pinia`（僅安裝我有勾選的項目）。
   - 將上述所有套件整合成**單次 `npm install` 指令**執行完畢（避免重複執行多次零散安裝）。
2. **失敗與衝突處理規則**：
   - 若安裝失敗，僅針對本次失敗進行 **最多 1 次** 修正與重試。
   - 若出現**套件版本衝突**，**立即停止重試**，明確列出衝突的套件名稱、版本要求與原因，並提供可行解法讓我決定。
3. **強制驗證步驟**：安裝完成後，**必須讀取 `package.json` 確認上述所有必裝與勾選套件皆已寫入 `dependencies` / `devDependencies`**，確認無一遺漏後，才可進入 Phase 4。

## Phase 4: 目錄與設定檔建置（依 Phase 1 回覆與規範生成所有文件）
確認所有套件皆已安裝完成後，依下列規範建立所有設定檔、目錄與基礎範本[cite: 1]：

### 1. Vite 與 Tailwind CSS v4 配置
- 在 `vite.config.(js|ts)` 中配置 `@tailwindcss/vite` 插件、`unplugin-auto-import`、`unplugin-vue-components`（使用 `NaiveUiResolver`）以及 `@` 路徑別名指向 `./src`[cite: 1, 2]。
- 在主樣式檔（如 `src/style.css`）中使用 `@import "tailwindcss";` 語法配置，不生成舊版 `tailwind.config.js`[cite: 1]。

### 2. Naive UI 專屬配置規範
- **按需引入**：**嚴禁**在 `main.js` / `main.ts` 使用 `app.use(naive)` 進行全局安裝，完全透過自動按需引入處理[cite: 1]。
- **主題覆寫檔**：在 `src/assets/` 或專案根目錄自動生成基礎的 `naive-ui-theme-overrides.json` 檔案（包含基礎 `common` 色彩變數範例），並在根組件掛載 `<n-config-provider :theme-overrides="themeOverrides">` 與 Phase 1 勾選的 Provider 標籤[cite: 1]。

### 3. Vue Router 目錄與架構
- 於 `src/` 下建立 `router/` 資料夾[cite: 1]。
- 根據 Phase 1 選擇建立對應架構[cite: 1]：
  - **單一 Router**：建立 `src/router/index.(js|ts)`，包含基礎路由守衛（Navigation Guards）預留區塊與預設首頁路由[cite: 1]。
  - **複數 Router**：建立 `src/router/index.(js|ts)` 與 `src/router/modules/` 資料夾（內附一支 `base.routes.(js|ts)` 範例），透過模組化匯入整合至主路由中，確保後續新增模組只需在 `modules/` 新增檔案即可[cite: 1]。

### 4. 選用套件的目錄與範本建置（僅針對 Phase 1 有勾選的項目）
- **若使用 `axios`**：於 `src/` 下建立 `api/` 資料夾，生成基礎的 `request.(js|ts)`（含 Axios 實例建立、Request/Response 攔截器基礎架構）與一支 `example.api.(js|ts)` 範例檔[cite: 1]。
- **若使用 `pinia`**：於 `src/` 下建立 `stores/` 資料夾，在入口檔完成 Pinia 註冊，並於 `stores/` 內生成符合 Composition API 寫法的基礎範本 `useAppStore.(js|ts)`[cite: 1]。
- **若使用 `vue-i18n`**：於 `src/` 下建立 `locales/` 資料夾與基礎語系檔（`zh-TW.json`、`en.json`）並完成初始化配置[cite: 1]。

### 5. 標準專案目錄結構檢查
檢查 `src/` 目錄，若以下資料夾不存在，請一併建立（可放入 `.gitkeep` 或基礎說明檔以維持目錄結構）[cite: 1]：
- `src/components/`（共用組件）[cite: 1]
- `src/composables/`（組合式函數）[cite: 1]
- `src/utils/`（通用工具函數）[cite: 1]
- `src/views/`（頁面視圖，預設建立 `HomeView.vue` 作為路由預設頁面）[cite: 1]

## Phase 5: 啟動開發伺服器驗證與結果彙整
**僅在 Phase 2、Phase 3、Phase 4 全部完成且所有文件皆已生成後**，才執行最後驗證：
1. 運行 `npm run dev` 確認編譯與開發伺服器是否能無報錯順利啟動（取得本機啟動網址如 `http://localhost:5173` 且確認無語法或依賴錯誤後即可完成驗證，避免讓對話視窗無限期卡在等待進程結束）。
2. 輸出最終目錄樹狀圖（Directory Tree）、已安裝套件摘要、各設定檔與範本說明[cite: 1]。

# Output Format
1. Phase 1 階段：只條列清晰的問題清單，等待我的確認[cite: 1]。
2. 收到確認後：嚴格依照 Phase 2 → Phase 3 → Phase 4 → Phase 5 順序執行，不在前面階段偷跑 `npm run dev`，也不在未安裝完所有選定套件前跳過 Phase 3[cite: 1]。