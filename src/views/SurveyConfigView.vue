<script setup lang="ts">
import {
  createSurveyConfig,
  deleteSurveyConfig,
  getCustomFields,
  getSurveyConfig,
  getSurveyConfigs,
  updateSurveyConfig,
} from "@/api/admin.api";
import SurveyConfigModal from "@/components/SurveyConfigModal.vue";
import SurveyFieldEditor from "@/components/survey/SurveyFieldEditor.vue";
import SurveyList from "@/components/survey/SurveyList.vue";
import { useConfirm } from "@/composables/useConfirm";
import type { CustomFieldDefinition, SurveyConfig } from "@/types";

const message = useMessage();
const { t } = useI18n();
const { confirmDelete } = useConfirm();

const surveyList = ref<SurveyConfig[]>([]);
const customFields = ref<CustomFieldDefinition[]>([]);
const selectedSurveyId = ref<string | null>(null);
const showModal = ref(false);
const saving = ref(false);

const selectedSurvey = computed(
  () => surveyList.value.find((s) => s.id === selectedSurveyId.value) || null,
);

async function load() {
  surveyList.value = await getSurveyConfigs();
  customFields.value = await getCustomFields();
}

function openCreate() {
  selectedSurveyId.value = null;
  showModal.value = true;
}

function openEdit() {
  showModal.value = true;
}

async function saveSurvey(surveyData: Partial<SurveyConfig>) {
  saving.value = true;
  try {
    if (selectedSurveyId.value) {
      await updateSurveyConfig(selectedSurveyId.value, surveyData);
      message.success(t("survey.updated"));
    } else {
      await createSurveyConfig(surveyData);
      message.success(t("survey.created"));
    }
    showModal.value = false;
    load();
  } finally {
    saving.value = false;
  }
}

function deleteSurvey(id: string) {
  confirmDelete({
    title: t("survey.deleteTitle"),
    content: t("survey.deleteContent"),
    positiveText: t("common.confirm"),
    successMessage: t("survey.deleted"),
    onConfirm: async () => {
      await deleteSurveyConfig(id);
      if (selectedSurveyId.value === id) selectedSurveyId.value = null;
      load();
    },
  });
}

async function toggleActive(target: SurveyConfig) {
  const survey = await getSurveyConfig(target.id);
  if (survey) {
    await updateSurveyConfig(target.id, {
      ...survey,
      isActive: !target.isActive,
    });
    load();
  }
}

onMounted(load);
</script>

<template>
  <div class="flex h-full gap-4">
    <SurveyList
      :surveys="surveyList"
      :selected-id="selectedSurveyId"
      @select="selectedSurveyId = $event"
      @create="openCreate"
      @toggle="toggleActive"
    />

    <div class="flex flex-1 flex-col gap-3">
      <SurveyFieldEditor
        v-if="selectedSurvey"
        :survey="selectedSurvey"
        :custom-fields="customFields"
        :saving="saving"
        @edit="openEdit"
        @delete="deleteSurvey(selectedSurvey.id)"
        @save="saveSurvey(selectedSurvey)"
        @cancel="load"
      />
      <n-card v-else class="flex flex-1 items-center justify-center">
        <div class="text-center text-gray-500">
          <div class="mb-2 text-lg">{{ t("survey.pickHint") }}</div>
          <div class="text-sm">{{ t("survey.pickHintSub") }}</div>
        </div>
      </n-card>
    </div>

    <SurveyConfigModal
      v-model:show="showModal"
      :survey="selectedSurvey"
      :loading="saving"
      @save="saveSurvey"
    />
  </div>
</template>
