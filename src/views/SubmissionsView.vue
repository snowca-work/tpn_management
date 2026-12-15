<script setup lang="ts">
import { NButton, NTag } from "naive-ui";
import type { DataTableColumns } from "naive-ui";
import dayjs from "dayjs";
import { getSubmissions } from "@/api/admin.api";
import type { ReviewStatus, Submission } from "@/types";

const router = useRouter();

const tab = ref<ReviewStatus>("pending");
const loading = ref(false);
const all = ref<Submission[]>([]);
const rows = computed(() =>
  all.value.filter((s) => s.reviewStatus === tab.value),
);

async function load() {
  loading.value = true;
  try {
    all.value = await getSubmissions();
  } finally {
    loading.value = false;
  }
}

function view(row: Submission) {
  router.push(`/submissions/${row.id}`);
}

const columns: DataTableColumns<Submission> = [
  { title: "英文姓名", key: "memberNameEn" },
  { title: "中文姓名", key: "memberNameCh" },
  { title: "Email", key: "mail" },
  {
    title: "送出時間",
    key: "submittedAt",
    render: (r) => dayjs(r.submittedAt).format("YYYY-MM-DD HH:mm"),
  },
  {
    title: "狀態",
    key: "reviewStatus",
    render: (r) =>
      h(
        NTag,
        {
          type:
            r.reviewStatus === "approved"
              ? "success"
              : r.reviewStatus === "rejected"
                ? "error"
                : "warning",
        },
        () => r.reviewStatus,
      ),
  },
  {
    title: "操作",
    key: "actions",
    render: (r) =>
      h(NButton, { size: "small", onClick: () => view(r) }, () => "檢視"),
  },
];

onMounted(load);
</script>

<template>
  <div class="flex flex-col gap-4">
    <n-tabs v-model:value="tab" type="line">
      <n-tab name="pending">待審</n-tab>
      <n-tab name="approved">已核准</n-tab>
      <n-tab name="rejected">已退回</n-tab>
    </n-tabs>
    <n-data-table
      :columns="columns"
      :data="rows"
      :loading="loading"
      :row-key="(r: Submission) => r.id"
    />
  </div>
</template>
