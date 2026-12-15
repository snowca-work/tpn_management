<script setup lang="ts">
import { NButton, NSwitch, NTag, useDialog, useMessage } from "naive-ui";
import type { DataTableColumns } from "naive-ui";
import dayjs from "dayjs";
import { deleteDoctor, getDoctors, updateDoctor } from "@/api/admin.api";
import { downloadCsv } from "@/utils/csv";
import type { Doctor } from "@/types";
import { useAppStore } from "@/stores/useAppStore";

const store = useAppStore();
const router = useRouter();
const message = useMessage();
const dialog = useDialog();

const loading = ref(false);
const doctors = ref<Doctor[]>([]);
const keyword = ref("");
const status = ref<string | null>(null);

const statusOptions = [
  { label: "已上架", value: "published" },
  { label: "草稿", value: "draft" },
  { label: "隱藏", value: "hidden" },
];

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

onMounted(load);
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
      <n-button @click="load">搜尋</n-button>
      <template v-if="store.isAdminUp">
        <div class="flex-1" />
        <n-button @click="exportCsv">匯出 CSV</n-button>
        <n-button type="primary" @click="router.push('/doctors/create')">
          新增醫師
        </n-button>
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
