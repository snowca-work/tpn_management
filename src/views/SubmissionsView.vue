<script setup lang="ts">
import { NButton } from "naive-ui";
import type { DataTableColumns } from "naive-ui";
import dayjs from "dayjs";
import { getSubmissions } from "@/api/admin.api";
import StatusTag from "@/components/StatusTag.vue";
import { REVIEW_STATUS } from "@/utils/status";
import type { ReviewStatus, Submission } from "@/types";

const router = useRouter();
const { t } = useI18n();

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

const columns = computed<DataTableColumns<Submission>>(() => [
  { title: t("doctors.nameEn"), key: "memberNameEn" },
  { title: t("doctors.nameCh"), key: "memberNameCh" },
  { title: t("doctors.email"), key: "mail" },
  {
    title: t("submissions.submittedAt"),
    key: "submittedAt",
    render: (r) => dayjs(r.submittedAt).format("YYYY-MM-DD HH:mm"),
  },
  {
    title: t("common.status"),
    key: "reviewStatus",
    render: (r) => h(StatusTag, { value: r.reviewStatus, map: REVIEW_STATUS }),
  },
  {
    title: t("common.actions"),
    key: "actions",
    render: (r) =>
      h(
        NButton,
        { size: "small", onClick: () => view(r) },
        () => t("common.view"),
      ),
  },
]);

onMounted(load);
</script>

<template>
  <div class="flex flex-col gap-4">
    <n-tabs v-model:value="tab" type="line">
      <n-tab name="pending">{{ t("submissions.tabPending") }}</n-tab>
      <n-tab name="approved">{{ t("submissions.tabApproved") }}</n-tab>
      <n-tab name="rejected">{{ t("submissions.tabRejected") }}</n-tab>
    </n-tabs>
    <n-data-table
      :columns="columns"
      :data="rows"
      :loading="loading"
      :row-key="(r: Submission) => r.id"
    />
  </div>
</template>
