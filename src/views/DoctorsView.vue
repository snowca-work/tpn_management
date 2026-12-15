<script setup lang="ts">
import { NButton, NSwitch, NTag, useDialog, useMessage } from "naive-ui";
import type { DataTableColumns } from "naive-ui";
import dayjs from "dayjs";
import {
  deleteDoctor,
  getDoctors,
  updateDoctor,
  createDoctor,
  getCustomFields,
} from "@/api/admin.api";
import { downloadCsv, downloadDoctorTemplate, parseCsv } from "@/utils/csv";
import type { Doctor, CustomFieldDefinition } from "@/types";
import { useAppStore } from "@/stores/useAppStore";

const store = useAppStore();
const router = useRouter();
const message = useMessage();
const dialog = useDialog();

const loading = ref(false);
const importing = ref(false);
const doctors = ref<Doctor[]>([]);
const keyword = ref("");
const status = ref<string | null>(null);
const customFields = ref<CustomFieldDefinition[]>([]);

const statusOptions = [
  { label: "已上架", value: "published" },
  { label: "草稿", value: "draft" },
  { label: "隱藏", value: "hidden" },
];

async function loadCustomFields() {
  customFields.value = (await getCustomFields())
    .filter((f) => f.isActive && f.showInForm)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

// 欄位名稱與 DoctorProfileForm 頁面一致（不含大頭照）
const LABEL_EN = "英文姓名";
const LABEL_CH = "中文姓名";
const LABEL_MAIL = "Email";
const LABEL_MEMBER = "是否為會員";
const LABEL_DESCENT = "華裔背景 (descent)";
const MULTI_SEP = ";";

function optionList(f: CustomFieldDefinition) {
  return (f.options ?? []).map((o) =>
    typeof o === "string" ? { label: o, value: o } : o,
  );
}

function downloadTemplate() {
  const headers = [
    LABEL_EN,
    LABEL_CH,
    LABEL_MAIL,
    LABEL_MEMBER,
    LABEL_DESCENT,
    ...customFields.value.map((f) => f.label),
  ];
  const example = [
    "John Doe",
    "約翰",
    "john@example.com",
    "true",
    "false",
    ...customFields.value.map((f) => {
      if (f.fieldType === "boolean") return "true";
      if (f.fieldType === "multiselect")
        return optionList(f)
          .slice(0, 2)
          .map((o) => o.label)
          .join(MULTI_SEP);
      if (f.fieldType === "select" || f.fieldType === "radio")
        return optionList(f)[0]?.label ?? "";
      return "";
    }),
  ];
  downloadDoctorTemplate(headers, example);
  message.success("範本下載完成");
}

function toBool(v: string) {
  return ["true", "是", "1", "yes"].includes(v.trim().toLowerCase());
}

function buildCustomData(row: Record<string, string>) {
  const data: Record<string, unknown> = {};
  for (const f of customFields.value) {
    const raw = (row[f.label] ?? "").trim();
    if (raw === "") continue;
    const opts = optionList(f);
    const toValue = (s: string) =>
      opts.find((o) => o.label === s || o.value === s)?.value ?? s;
    if (f.fieldType === "boolean") data[f.fieldKey] = toBool(raw);
    else if (f.fieldType === "multiselect")
      data[f.fieldKey] = raw
        .split(MULTI_SEP)
        .map((s) => s.trim())
        .filter(Boolean)
        .map(toValue);
    else if (f.fieldType === "select" || f.fieldType === "radio")
      data[f.fieldKey] = toValue(raw);
    else data[f.fieldKey] = raw;
  }
  return data;
}

async function handleImport(options: { file: { file: File | null } }) {
  const file = options.file.file;
  if (!file) return;

  if (!file.name.endsWith(".csv")) {
    message.error("請選擇 CSV 檔案");
    return;
  }

  importing.value = true;
  try {
    const rows = await parseCsv(file);
    if (!rows.length) {
      message.error("CSV 檔案中沒有資料");
      return;
    }

    // 驗證必填欄位
    const invalidRows = rows.filter(
      (row) => !row[LABEL_EN]?.trim() || !row[LABEL_MAIL]?.trim(),
    );

    if (invalidRows.length > 0) {
      message.error(
        `有 ${invalidRows.length} 筆資料缺少必填欄位（${LABEL_EN}、${LABEL_MAIL}）`,
      );
      return;
    }

    // 確認導入
    dialog.info({
      title: "確認匯入",
      content: `即將匯入 ${rows.length} 筆醫師資料，是否繼續？`,
      positiveText: "確認匯入",
      negativeText: "取消",
      onPositiveClick: async () => {
        try {
          let successCount = 0;
          let errorCount = 0;

          for (const row of rows) {
            try {
              await createDoctor({
                memberNameEn: row[LABEL_EN].trim(),
                memberNameCh: row[LABEL_CH]?.trim() || null,
                mail: row[LABEL_MAIL].trim(),
                isMember: toBool(row[LABEL_MEMBER] ?? ""),
                descent: toBool(row[LABEL_DESCENT] ?? ""),
                status: "draft",
                customData: buildCustomData(row),
              });
              successCount++;
            } catch (err) {
              errorCount++;
              console.error("匯入單筆失敗:", err);
            }
          }

          message.success(
            `匯入完成：成功 ${successCount} 筆${errorCount > 0 ? `，失敗 ${errorCount} 筆` : ""}`,
          );
          load();
        } catch (err) {
          message.error("匯入過程發生錯誤");
          console.error(err);
        }
      },
    });
  } catch (err) {
    message.error(
      `檔案解析失敗: ${err instanceof Error ? err.message : "未知錯誤"}`,
    );
  } finally {
    importing.value = false;
  }
}

async function load() {
  loading.value = true;
  try {
    doctors.value = await getDoctors({
      keyword: keyword.value || undefined,
      status: status.value || undefined,
    });
  } finally {
    loading.value = false;
  }
}

async function toggle(row: Doctor, published: boolean) {
  const next = published ? "published" : "hidden";
  await updateDoctor(row.id, { ...row, status: next });
  row.status = next;
  message.success("狀態已更新");
}

function remove(row: Doctor) {
  dialog.warning({
    title: "刪除醫師",
    content: `確定刪除 ${row.memberNameEn}？`,
    positiveText: "刪除",
    negativeText: "取消",
    onPositiveClick: async () => {
      await deleteDoctor(row.id);
      message.success("已刪除");
      load();
    },
  });
}

function exportCsv() {
  downloadCsv(
    `doctors-${dayjs().format("YYYYMMDD")}.csv`,
    doctors.value as unknown as Record<string, unknown>[],
  );
}

const columns = computed<DataTableColumns<Doctor>>(() => [
  { title: "英文姓名", key: "memberNameEn" },
  { title: "中文姓名", key: "memberNameCh" },
  { title: "Email", key: "mail" },
  {
    title: "狀態",
    key: "status",
    render: (r) =>
      h(
        NTag,
        { type: r.status === "published" ? "success" : "default" },
        () =>
          statusOptions.find((s) => s.value === r.status)?.label ?? r.status,
      ),
  },
  ...(store.isAdminUp
    ? [
        {
          title: "上架",
          key: "toggle",
          render: (r: Doctor) =>
            h(NSwitch, {
              value: r.status === "published",
              "onUpdate:value": (v: boolean) => toggle(r, v),
            }),
        },
      ]
    : []),
  {
    title: "更新時間",
    key: "updatedAt",
    render: (r) => dayjs(r.updatedAt).format("YYYY-MM-DD HH:mm"),
  },
  {
    title: "操作",
    key: "actions",
    render: (r) => {
      const editable = store.canEditDoctor(r.id);
      const btns = [
        h(
          NButton,
          { size: "small", onClick: () => router.push(`/doctors/${r.id}`) },
          // member 對他人資料僅能檢視（唯讀）
          () => (editable ? "編輯" : "檢視"),
        ),
      ];
      if (store.isAdminUp) {
        btns.push(
          h(
            NButton,
            { size: "small", type: "error", onClick: () => remove(r) },
            () => "刪除",
          ),
        );
      }
      return h("div", { class: "flex gap-2" }, btns);
    },
  },
]);

onMounted(() => {
  load();
  loadCustomFields();
});
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap gap-2">
      <n-input
        v-model:value="keyword"
        placeholder="搜尋姓名 / Email"
        class="w-64"
        clearable
        @keyup.enter="load"
      />
      <n-select
        v-model:value="status"
        :options="statusOptions"
        placeholder="狀態"
        clearable
        class="w-36"
        @update:value="load"
      />
      <div class="flex-1" />
      <n-button @click="load">搜尋</n-button>
      <n-divider />
      <div class="flex-1" />
      <template v-if="store.isAdminUp">
        <div class="flex gap-x-2">
          <n-button @click="exportCsv">匯出 CSV</n-button>
          <n-button @click="downloadTemplate">下載範本</n-button>
          <n-upload
            accept=".csv"
            :show-file-list="false"
            :default-upload="false"
            @change="handleImport"
          >
            <n-button :loading="importing">匯入醫師資料</n-button>
          </n-upload>
          <n-button type="primary" @click="router.push('/doctors/create')">
            新增醫師
          </n-button>
        </div>
      </template>
    </div>
    <n-data-table
      :columns="columns"
      :data="doctors"
      :loading="loading"
      :row-key="(r: Doctor) => r.id"
    />
  </div>
</template>
