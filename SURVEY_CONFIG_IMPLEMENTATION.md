# 問卷設定 (Survey Config) 實現總結

## ✅ 已完成的內容

### 1. 類型定義 (`src/types/index.ts`)

新增了 `SurveyConfig` 和 `SurveyField` 類型接口：

```typescript
interface SurveyField {
  customFieldId: string; // 關聯的自訂欄位 ID
  isRequired: boolean; // 是否在問卷中必填
  sortOrder: number; // 顯示順序
  hideLabel?: boolean; // 是否隱藏標籤
  helpText?: string | null; // 額外幫助文字
}

interface SurveyConfig {
  id: string;
  name: string; // 問卷名稱
  description?: string; // 問卷描述
  fields: SurveyField[]; // 包含的欄位列表
  isActive: boolean; // 是否啟用
  createdAt: string;
  updatedAt: string;
}
```

### 2. 模擬資料 (`src/mock/survey-config.json`)

- 創建初始問卷配置「醫師申請表單」
- 包含 12 個自訂欄位的初始配置
- 可直接編輯擴展

### 3. API 方法 (`src/api/admin.api.ts`)

新增完整的 CRUD 操作：

- `getSurveyConfigs()` - 獲取所有問卷配置
- `getSurveyConfig(id)` - 獲取單個問卷配置
- `createSurveyConfig(data)` - 創建新問卷
- `updateSurveyConfig(id, data)` - 更新問卷
- `deleteSurveyConfig(id)` - 刪除問卷

### 4. UI 組件

#### `SurveyConfigView.vue` (主頁面)

- **左側面板**：問卷列表，支援
  - 問卷選擇
  - 啟用/禁用切換
  - 顯示欄位數量

- **右側面板**：問卷詳情編輯
  - **已選欄位標籤**：
    - 拖拽調整顯示順序
    - 標記必填狀態
    - 移除欄位
  - **可用欄位標籤**：
    - 顯示所有未選的欄位
    - 快速新增欄位
    - 已選欄位禁用新增按鈕

#### `SurveyConfigModal.vue` (編輯對話框)

- 編輯問卷基本資訊
  - 問卷名稱 (必填)
  - 描述 (選填)
  - 啟用狀態

### 5. 路由配置

- 新增路由：`/survey-config` → `SurveyConfigView.vue`
- 權限限制：`ADMIN_UP` (admin 和 system 角色)

### 6. 側邊欄菜單

在 `AdminLayout.vue` 中新增菜單項：「問卷設定」

- 位置：自訂欄位和全站設定之間
- 只對 admin/system 顯示

---

## 🎯 核心功能說明

### 與自訂欄位的互動

```
自訂欄位 (Custom Fields)
  ├── 定義欄位的屬性、類型、驗證規則
  ├── 存儲在 custom-fields.json
  └── 是「欄位庫」

問卷設定 (Survey Config)
  ├── 決定「哪些欄位」在申請表單中顯示
  ├── 決定「顯示順序」
  ├── 可覆蓋欄位的「必填性」
  └── 是「表單配置」
```

### 使用流程

1. **先定義自訂欄位** → 在「自訂欄位」頁面配置所有可用的欄位
2. **創建問卷配置** → 在「問卷設定」頁面選擇要使用的欄位
3. **調整問卷** →
   - 拖拽調整欄位顯序
   - 標記必填欄位
   - 移除不需要的欄位
4. **啟用問卷** → 切換開關使問卷生效

---

## 📋 資料結構示例

```json
{
  "id": "survey-0000-0000-0000-000000000001",
  "name": "醫師申請表單",
  "description": "心理師名錄申請專用問卷",
  "fields": [
    {
      "customFieldId": "f0000000-0000-4000-8000-000000000001",
      "isRequired": false,
      "sortOrder": 1,
      "hideLabel": false,
      "helpText": null
    }
    // ... more fields
  ],
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

---

## 🔧 下一步計畫

### 待實現功能（提議）

1. **條件顯示邏輯**
   - 利用自訂欄位的 `dependsOn` 實現動態顯示
   - 例：選擇「在美國執業」後顯示「執業州」欄位

2. **分區分組顯示**
   - 按 `section` 分組（Basic / Practice / Region）
   - 每組可獨立折疊

3. **預覽功能**
   - 右側實時預覽申請表單樣貌
   - 展示選中的欄位和順序

4. **欄位幫助文字**
   - 為每個欄位添加自訂幫助文字
   - 在表單中顯示在欄位下方

5. **複製問卷**
   - 快速複製現有問卷
   - 修改後保存為新問卷

6. **版本控制**
   - 記錄問卷的修改歷史
   - 支持恢復到舊版本

---

## 📁 新增文件清單

```
src/
├── views/
│   └── SurveyConfigView.vue ✨
├── components/
│   └── SurveyConfigModal.vue ✨
├── mock/
│   └── survey-config.json ✨
├── types/
│   └── index.ts (已更新)
├── api/
│   └── admin.api.ts (已更新)
├── router/
│   └── modules/admin.routes.ts (已更新)
└── layouts/
    └── AdminLayout.vue (已更新)
```

---

## 💾 等待事項

- [ ] 收到原 Google 問卷內容
- [ ] 整理成 Markdown 文檔
- [ ] 根據問卷內容調整欄位配置
