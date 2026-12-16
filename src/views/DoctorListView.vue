<script setup lang="ts">
import {
  deleteDoctor,
  getCustomFields,
  getDoctors,
  updateDoctor,
} from "@/api/admin.api";
import CsvImportExportToolbar from "@/components/CsvImportExportToolbar.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useDoctorColumns } from "@/composables/useDoctorColumns";
import { useDoctorCsv } from "@/composables/useDoctorCsv";
import { useAppStore } from "@/stores/useAppStore";
import type { CustomFieldDefinition, Doctor } from "@/types";
import { DOCTOR_STATUS, toOptions } from "@/utils/status";

const store = useAppStore();
const router = useRouter();
const message = useMessage();
const { t } = useI18n();
const { confirmDelete } = useConfirm();

const loading = ref(false);
const doctors = ref<Doctor[]>([]);
const keyword = ref("");
const status = ref<string | null>(null);
const customFields = ref<CustomFieldDefinition[]>([]);

const statusOptions = computed(() => toOptions(DOCTOR_STATUS, t));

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

async function loadCustomFields() {
  customFields.value = (await getCustomFields())
    .filter((f) => f.isActive && f.showInForm)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

async function toggle(row: Doctor, published: boolean) {
  const next = published ? "published" : "hidden";
  await updateDoctor(row.id, { ...row, status: next });
  row.status = next;
  message.success(t("doctors.statusUpdated"));
}

function remove(row: Doctor) {
  confirmDelete({
    title: t("doctors.deleteTitle"),
    content: t("doctors.deleteContent", { name: row.memberNameEn }),
    successMessage: t("common.deleted"),
    onConfirm: async () => {
      await deleteDoctor(row.id);
      load();
    },
  });
}

const { importing, downloadTemplate, exportCsv, handleImport } = useDoctorCsv({
  doctors,
  customFields,
  reload: load,
});

const columns = useDoctorColumns({ onToggle: toggle, onRemove: remove });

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
        :placeholder="t('doctors.searchPlaceholder')"
        class="w-64"
        clearable
        @keyup.enter="load"
      />
      <n-select
        v-model:value="status"
        :options="statusOptions"
        :placeholder="t('doctors.statusPlaceholder')"
        clearable
        class="w-36"
        @update:value="load"
      />
      <div class="flex-1" />
      <n-button @click="load">{{ t("common.search") }}</n-button>
      <n-divider />
      <div class="flex-1" />
      <template v-if="store.isAdminUp">
        <CsvImportExportToolbar
          :importing="importing"
          :import-text="t('csv.importDoctors')"
          @export="exportCsv"
          @template="downloadTemplate"
          @import="handleImport"
        >
          <n-button type="primary" @click="router.push('/doctors/create')">
            {{ t("doctors.add") }}
          </n-button>
        </CsvImportExportToolbar>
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
