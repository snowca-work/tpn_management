# 醫師資料 CSV 匯入匯出功能說明

## 📋 功能概述

在「醫師管理」頁面新增三個功能按鈕，用於管理醫師資料的批量操作：

```
[匯出 CSV] [下載範本] [匯入醫師資料] [新增醫師]
```

---

## 🔽 下載範本

**按鈕位置**：在「匯出 CSV」按鈕旁邊

**功能**：

- 下載醫師資料 CSV 範本文件
- 包含所有必須和自訂欄位
- 自動排除「大頭貼」欄位（avatarUrl）
- 文件名格式：`doctor-template-YYYY-MM-DD.csv`

**範本包含的欄位**：

1. **基本欄位**（必填）：
   - `memberNameEn` - 英文姓名 ⭐
   - `memberNameCh` - 中文姓名
   - `mail` - Email ⭐
   - `isMember` - 是否為會員 (true/false)
   - `descent` - 華裔背景 (true/false)

2. **自訂欄位**：
   - 格式：`customData.fieldKey`
   - 例如：`customData.pronouns`、`customData.website`
   - 動態從「自訂欄位」設置讀取

**範本示例**：

```csv
memberNameEn,memberNameCh,mail,isMember,descent,customData.pronouns,customData.website,customData.served
John Doe,約翰,john@example.com,true,false,She/Her,https://example.com,Adults
```

---

## 📤 匯入醫師資料

**按鈕位置**：在「下載範本」按鈕旁邊

**功能**：

- 選擇 CSV 檔案上傳
- 自動解析 CSV 內容
- 驗證必填欄位
- 批量創建醫師資料

### 使用步驟

1. **準備 CSV 檔案**
   - 點擊「下載範本」獲取範本
   - 在 Excel 或文字編輯器中編輯
   - 填入醫師資料
   - 保存為 CSV 格式（UTF-8 編碼）

2. **選擇檔案**
   - 點擊「匯入醫師資料」按鈕
   - 選擇 CSV 檔案
   - 系統會自動驗證和預覽

3. **確認匯入**
   - 顯示待匯入的筆數
   - 點擊「確認匯入」開始導入
   - 實時顯示成功/失敗統計

### 資料格式要求

#### 1. 必填欄位驗證 ⭐

- `memberNameEn`（英文姓名）**必填**
- `mail`（Email）**必填**
- 若缺少必填欄位，匯入將失敗

#### 2. 欄位型別轉換

| 欄位名稱      | 型別 | 範例             | 說明                     |
| ------------- | ---- | ---------------- | ------------------------ |
| memberNameEn  | 文字 | John Doe         | -                        |
| memberNameCh  | 文字 | 約翰             | 可留空                   |
| mail          | 文字 | john@example.com | -                        |
| isMember      | 布林 | true / false     | 自動轉換 true/false 字串 |
| descent       | 布林 | true / false     | 自動轉換 true/false 字串 |
| customData.\* | 文字 | 任意值           | 自訂欄位的值             |

#### 3. 自訂欄位格式

```
customData.fieldKey → customData 物件 → { fieldKey: value }
```

例如：

```csv
customData.pronouns,customData.served
She/Her,"Adults, Children"
He/Him,Adolescents
```

會解析為：

```json
{
  "customData": {
    "pronouns": "She/Her",
    "served": "Adults, Children"
  }
}
```

#### 4. 特殊處理

- **空值**：
  - `true`/`false` 判斷不分大小寫
  - 空白字符自動 trim
  - 空字串轉為 `null`

- **引號處理**：
  - 支援雙引號包裹的欄位
  - 內部雙引號轉義為 `""`
  - 自動處理含逗號的值

---

## ✅ 驗證和錯誤處理

### 驗證規則

1. **檔案格式**
   - 只接受 `.csv` 副檔名
   - 必須是有效的 CSV 格式

2. **內容驗證**
   - 至少需要 1 筆資料行（標題列 + 至少 1 筆）
   - 所有資料行必須有 memberNameEn 和 mail

3. **解析錯誤**
   - 若有引號/逗號格式錯誤，將提示具體行號
   - 整個檔案驗證失敗時中止導入

### 錯誤訊息

| 錯誤訊息                         | 原因                           | 解決方式               |
| -------------------------------- | ------------------------------ | ---------------------- |
| 請選擇 CSV 檔案                  | 選擇了非 CSV 檔案              | 確保檔案為 `.csv` 格式 |
| CSV 檔案至少需要標題列和一筆資料 | 檔案過空或格式錯誤             | 下載範本重新填寫       |
| 有 X 筆資料缺少必填欄位          | 缺少英文姓名或 Email           | 檢查這些欄位是否為空   |
| 檔案解析失敗                     | CSV 格式錯誤（不平衡的引號等） | 用純文字編輯器檢查格式 |
| 匯入過程發生錯誤                 | 導入數據時出錯                 | 檢查網絡連接，重試導入 |

---

## 📊 匯入結果

### 成功提示

```
匯入完成：成功 50 筆
```

### 部分失敗提示

```
匯入完成：成功 45 筆，失敗 5 筆
```

失敗原因包括：

- 重複的 Email（若後端有唯一性檢查）
- 網絡連接中斷
- 伺服器錯誤

---

## 📝 CSV 文件編輯建議

### Excel 編輯

1. 下載範本
2. 在 Excel 中打開
3. 填入資料
4. **另存新檔** → 格式選 **「CSV UTF-8 (.csv)」**
5. ⚠️ 注意：中文字符必須使用 UTF-8 編碼

### 文字編輯器編輯

1. 下載範本
2. 用 Notepad++ 或 VS Code 打開
3. 確保編碼為 **UTF-8**
4. 按照格式填入資料
5. 保存為 `.csv` 檔案

### 重要提示

- ✅ 保留標題列（第一行）
- ✅ 使用 UTF-8 編碼（包括中文字符）
- ✅ CSV 分隔符為英文逗號 `,`
- ❌ 不要修改欄位名稱
- ❌ 不要改變欄位順序
- ❌ 不要使用其他分隔符（如分號）

---

## 🔄 CSV 匯出

**按鈕位置**：在「下載範本」按鈕旁邊

**功能**：

- 匯出當前列表中的所有醫師資料
- 文件名格式：`doctors-YYYYMMDD.csv`
- 包含所有欄位（除大頭貼外）
- 格式與匯入範本一致

**應用場景**：

- 資料備份
- 批量編輯後重新匯入
- 資料分析

---

## 🔗 相關檔案

| 檔案路徑                    | 說明                              |
| --------------------------- | --------------------------------- |
| `src/views/DoctorListView.vue` | 醫師管理頁面                      |
| `src/utils/csv.ts`          | CSV 解析和下載工具函數            |
| `src/api/admin.api.ts`      | API 調用                          |
| `src/types/index.ts`        | 型別定義（Doctor、ProfileFields） |

---

## 🎯 核心函數說明

### `downloadDoctorTemplate(customFieldKeys: string[])`

下載醫師範本 CSV

```typescript
// 自動從所有自訂欄位生成
const fieldKeys = customFields.value.map((f) => f.fieldKey);
downloadDoctorTemplate(fieldKeys);
```

### `parseCsv(file: File): Promise<Record<string, unknown>[]>`

解析 CSV 檔案並返回物件陣列

```typescript
const rows = await parseCsv(file);
// 返回格式：
// [
//   { memberNameEn: "...", memberNameCh: "...", customData: { ... } },
//   ...
// ]
```

### `downloadCsv(filename: string, rows: Record<string, unknown>[])`

下載資料為 CSV 檔案

```typescript
downloadCsv("doctors-20240101.csv", doctors);
```

---

## 💡 使用範例

### 完整的匯入流程

1. **下載範本**

   ```
   點擊 [下載範本] → doctor-template-2024-01-15.csv
   ```

2. **編輯資料**（Excel 中）

   ```
   memberNameEn | memberNameCh | mail               | isMember | descent | customData.pronouns
   John Doe     | 約翰         | john@example.com   | true     | false   | He/Him
   Jane Smith   | 簡·史密斯    | jane@example.com   | true     | true    | She/Her
   ```

3. **儲存為 CSV**
   - 使用 Excel：另存為 → CSV UTF-8

4. **匯入資料**

   ```
   點擊 [匯入醫師資料] → 選擇檔案 → 確認匯入
   ```

5. **查看結果**
   ```
   匯入完成：成功 2 筆
   ```

---

## 📌 注意事項

1. **自訂欄位依賴**
   - 下載的範本欄位取決於已設置的自訂欄位
   - 修改自訂欄位後，舊範本可能不兼容
   - 建議每次使用前重新下載範本

2. **資料狀態**
   - 匯入的醫師狀態預設為 **「草稿」(draft)**
   - 需要手動審核或修改狀態才能發布
   - 可在編輯頁面修改狀態

3. **重複資料**
   - 系統不檢查重複 Email（若無後端驗證）
   - 建議導入前檢查資料完整性

4. **大量匯入**
   - 建議單次匯入不超過 1000 筆
   - 若遇到超時，分批匯入

---

## 🐛 常見問題

### Q: 匯入後無法看到新資料？

**A:** 新資料狀態為「草稿」，請檢查篩選設置或刷新頁面

### Q: 中文字符亂碼？

**A:** 確保 CSV 檔案編碼為 UTF-8，不要用 ANSI 編碼

### Q: 如何修改已匯入的資料？

**A:** 點擊列表中的「編輯」按鈕，逐筆修改或重新上傳 CSV

### Q: 能否匯入指定的自訂欄位？

**A:** 可以，只需在 CSV 中包含對應的 `customData.fieldKey` 欄位

### Q: 匯入時出錯如何回復？

**A:** 系統會提示成功和失敗筆數，只有成功的資料會被保存
