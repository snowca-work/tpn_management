# 醫師資料 CSV 匯入匯出功能 - 實現總結

## ✅ 已完成的功能

### 1. 下載範本

- **位置**：醫師管理頁面，「匯出 CSV」按鈕旁
- **功能**：
  - 自動生成包含所有自訂欄位的 CSV 範本
  - 自動排除「大頭貼」欄位（avatarUrl）
  - 包含基本欄位：英文姓名、中文姓名、Email、是否會員、華裔背景
  - 文件名：`doctor-template-YYYY-MM-DD.csv`

### 2. 匯入醫師資料

- **位置**：醫師管理頁面，「下載範本」按鈕旁
- **功能**：
  - 上傳 CSV 檔案
  - 自動驗證必填欄位（英文姓名、Email）
  - 自動解析並轉換資料型別
  - 顯示確認對話框
  - 批量創建醫師資料
  - 實時顯示成功/失敗統計

### 3. 匯出 CSV（已有功能）

- 保留原功能，可匯出當前列表資料

---

## 📁 新增和修改檔案

### 新增檔案

1. **`DOCTOR_CSV_IMPORT_EXPORT.md`**
   - 完整的使用說明文檔
   - 包含操作步驟、格式要求、常見問題

### 修改檔案

#### 1. `src/utils/csv.ts`

新增三個函數：

```typescript
// 下載醫師範本 CSV
export function downloadDoctorTemplate(customFieldKeys: string[]);

// 解析 CSV 檔案為物件陣列
export function parseCsv(file: File): Promise<Record<string, unknown>[]>;

// 輔助函數：解析 CSV 行
function parseCSVLine(line: string): string[];
```

**特性**：

- 自動生成列標題（包含自訂欄位）
- 支援 CSV 的引號和逗號轉義
- 自動轉換布林值（true/false）
- 自動處理空值

#### 2. `src/views/DoctorListView.vue`

新增功能和狀態管理：

```typescript
// 新增狀態
const importing = ref(false);
const customFields = ref<CustomFieldDefinition[]>([]);

// 新增函數
async function loadCustomFields(); // 載入自訂欄位
function downloadTemplate(); // 下載範本
async function handleImport(options); // 處理匯入
```

**更新內容**：

- 導入新的 API（createDoctor、getCustomFields）
- 導入新的工具函數（downloadDoctorTemplate、parseCsv）
- 新增 UI 按鈕和上傳組件
- 修改 onMounted 以同時加載醫師和自訂欄位

---

## 🔧 技術實現細節

### CSV 範本生成

```typescript
downloadDoctorTemplate(['pronouns', 'website', 'served', ...])
↓
生成標題: memberNameEn,memberNameCh,mail,isMember,descent,customData.pronouns,customData.website,...
↓
下載為: doctor-template-2024-01-15.csv
```

### CSV 解析流程

```
CSV 檔案上傳
  ↓
讀取為文字
  ↓
逐行解析（處理引號和逗號）
  ↓
提取標題列
  ↓
轉換資料型別（布林、自訂欄位）
  ↓
返回物件陣列
```

### 資料驗證

```
1. 檔案格式 → 只接受 .csv
2. 內容驗證 → 至少需要標題+1筆資料
3. 必填檢查 → memberNameEn 和 mail 不能為空
4. 顯示確認 → 顯示待匯入筆數
5. 批量創建 → 逐筆調用 createDoctor API
6. 統計結果 → 成功/失敗筆數
```

---

## 📊 UI 元素

### 按鈕布局（醫師管理頁面上方工具欄）

```
[搜尋欄] [狀態篩選] [搜尋按鈕]
[匯出 CSV] [下載範本] [匯入醫師資料] [新增醫師]
```

### 核心組件

```vue
<n-button @click="downloadTemplate">
  下載範本
</n-button>

<n-upload accept=".csv" @change="handleImport">
  <n-button :loading="importing">
    匯入醫師資料
  </n-button>
</n-upload>
```

---

## 🔄 資料流轉

### 匯入流程

```
用戶點擊 [匯入醫師資料]
  ↓
選擇 CSV 檔案
  ↓
handleImport 函數被觸發
  ↓
parseCsv 解析檔案內容
  ↓
驗證必填欄位
  ↓
顯示確認對話框
  ↓
用戶點擊 [確認匯入]
  ↓
迴圈調用 createDoctor API（逐筆）
  ↓
顯示統計結果
  ↓
重新加載列表
```

### 匯出流程

```
用戶點擊 [匯出 CSV]
  ↓
當前列表資料 → downloadCsv 函數
  ↓
生成 CSV 文字
  ↓
建立 Blob 並觸發下載
  ↓
文件保存到本機
```

---

## 💾 CSV 格式範例

### 範本格式

```csv
memberNameEn,memberNameCh,mail,isMember,descent,customData.pronouns,customData.website,customData.served
John Doe,約翰,john@example.com,true,false,He/Him,https://example.com,Adults
Jane Smith,簡·史密斯,jane@example.com,true,true,She/Her,https://jane.com,"Adults, Children"
```

### 關鍵特性

1. **自訂欄位前綴**：`customData.` 用於識別自訂欄位
2. **布林值**：支援 `true`/`false` 自動轉換
3. **多值欄位**：用雙引號包裹含逗號的值
4. **空值**：可留空或留空字串，自動轉為 null

---

## ✨ 使用者體驗

### 操作步驟簡化

1. 點擊「下載範本」→ 自動生成 CSV
2. 在 Excel 中編輯 → 保存為 UTF-8 CSV
3. 點擊「匯入醫師資料」→ 選擇檔案
4. 系統自動驗證和確認
5. 導入完成，即時顯示結果

### 錯誤提示清晰

- ❌ 格式錯誤：「請選擇 CSV 檔案」
- ❌ 內容空：「CSV 檔案至少需要標題列和一筆資料」
- ❌ 缺必填：「有 X 筆資料缺少必填欄位（英文姓名、Email）」
- ✅ 成功：「匯入完成：成功 50 筆」
- ⚠️ 部分成功：「匯入完成：成功 45 筆，失敗 5 筆」

---

## 🎯 核心改進點

| 項目       | 改進                             |
| ---------- | -------------------------------- |
| **易用性** | 自動生成範本，無需手動輸入欄位名 |
| **容錯性** | 自動驗證必填欄位，失敗時清楚提示 |
| **靈活性** | 動態適應新增的自訂欄位           |
| **效率**   | 批量導入替代逐筆手動輸入         |
| **完整性** | 支援所有基本欄位和自訂欄位       |

---

## 📌 重點注意事項

1. **自訂欄位依賴**
   - 下載的範本欄位基於當前自訂欄位設置
   - 新增自訂欄位後需重新下載範本

2. **資料狀態**
   - 匯入的醫師狀態預設為「草稿」
   - 需手動審核或修改狀態

3. **編碼要求**
   - CSV 必須使用 UTF-8 編碼
   - Excel 導出時選「CSV UTF-8」格式

4. **批量操作限制**
   - 建議單次匯入不超過 1000 筆
   - 若遇超時可分批匯入

---

## 🔗 相關檔案索引

| 檔案                          | 功能                     |
| ----------------------------- | ------------------------ |
| `src/utils/csv.ts`            | CSV 解析、下載、範本生成 |
| `src/views/DoctorListView.vue`   | UI 和業務邏輯            |
| `src/api/admin.api.ts`        | 醫師 CRUD API            |
| `src/types/index.ts`          | 型別定義                 |
| `DOCTOR_CSV_IMPORT_EXPORT.md` | 詳細使用說明             |

---

## 📚 相關文檔

- **[詳細使用說明](./DOCTOR_CSV_IMPORT_EXPORT.md)** - 完整操作指南和常見問題
- **[問卷設定實現](./SURVEY_CONFIG_IMPLEMENTATION.md)** - 問卷配置功能說明

---

## 🚀 測試建議

### 功能測試

- [ ] 下載範本 → 檢查欄位是否完整
- [ ] 編輯範本 → 多種場景（空值、布林值、中文等）
- [ ] 匯入單筆 → 驗證資料是否正確
- [ ] 匯入多筆 → 檢查批量操作
- [ ] 錯誤場景 → 測試各種驗證提示

### 相容性測試

- [ ] Excel 編輯並另存 CSV
- [ ] Notepad++ 編輯 CSV
- [ ] 不同操作系統（Windows/Mac/Linux）
- [ ] 不同瀏覽器（Chrome/Firefox/Safari）

### 邊界測試

- [ ] 超大檔案（>5MB）
- [ ] 大量資料（>1000 筆）
- [ ] 特殊字符（中文、emoji 等）
- [ ] 格式邊界（無標題列、無資料等）
