<script setup lang="ts">
import draggable from "vuedraggable";
import {
  getSurveyConfigs,
  getSurveyConfig,
  createSurveyConfig,
  updateSurveyConfig,
  deleteSurveyConfig,
  getCustomFields,
} from "@/api/admin.api";
import type { SurveyConfig, CustomFieldDefinition } from "@/types";

const message = useMessage();
const dialog = useDialog();

const surveyList = ref<SurveyConfig[]>([]);
const customFields = ref<CustomFieldDefinition[]>([]);
const selectedSurveyId = ref<string | null>(null);
const showModal = ref(false);
const saving = ref(false);

const selectedSurvey = computed(
  () => surveyList.value.find((s) => s.id === selectedSurveyId.value) || null,
);

const availableFields = computed(() =>
  customFields.value.filter((f) => f.isActive),
);

const selectedFields = computed(() => {
  if (!selectedSurvey.value) return [];
  return selectedSurvey.value.fields
    .map((sf) => ({
      ...sf,
      fieldDef: customFields.value.find((f) => f.id === sf.customFieldId),
    }))
    .filter((sf) => sf.fieldDef)
    .sort((a, b) => a.sortOrder - b.sortOrder);
});

async function load() {
  surveyList.value = await getSurveyConfigs();
  customFields.value = await getCustomFields();
}

function selectSurvey(id: string) {
  selectedSurveyId.value = id;
}

function openCreate() {
  selectedSurveyId.value = null;
  showModal.value = true;
}

function openEdit(id: string) {
  selectedSurveyId.value = id;
  showModal.value = true;
}

async function saveSurvey(surveyData: Partial<SurveyConfig>) {
  saving.value = true;
  try {
    if (selectedSurveyId.value) {
      await updateSurveyConfig(selectedSurveyId.value, surveyData);
      message.success("問卷已更新");
    } else {
      await createSurveyConfig(surveyData);
      message.success("問卷已建立");
    }
    showModal.value = false;
    load();
  } finally {
    saving.value = false;
  }
}

async function deleteSurvey(id: string) {
  dialog.error({
    title: "刪除問卷",
    content: "確定要刪除此問卷？此操作無法撤銷。",
    positiveText: "確定",
    negativeText: "取消",
    onPositiveClick: async () => {
      try {
        await deleteSurveyConfig(id);
        message.success("問卷已刪除");
        if (selectedSurveyId.value === id) selectedSurveyId.value = null;
        load();
      } catch (err) {
        message.error("刪除失敗");
      }
    },
  });
}

async function toggleActive(id: string, isActive: boolean) {
  const survey = await getSurveyConfig(id);
  if (survey) {
    await updateSurveyConfig(id, { ...survey, isActive: !isActive });
    load();
  }
}

onMounted(load);
</script>

<template>
  <div class="flex h-full gap-4">
    <!-- 左側：問卷列表 -->
    <div class="w-80 flex flex-col gap-3">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-bold">問卷配置</h2>
        <n-button type="primary" size="small" @click="openCreate"
          >新增</n-button
        >
      </div>
      <div class="flex-1 overflow-y-auto rounded border border-gray-200">
        <div
          v-if="surveyList.length === 0"
          class="p-4 text-center text-gray-500"
        >
          暫無問卷配置
        </div>
        <div
          v-for="survey in surveyList"
          :key="survey.id"
          :class="[
            'cursor-pointer border-b border-gray-100 p-3 hover:bg-gray-50',
            selectedSurveyId === survey.id && 'bg-blue-50',
          ]"
          @click="selectSurvey(survey.id)"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="font-medium">{{ survey.name }}</div>
              <div class="text-xs text-gray-500">
                {{ survey.fields.length }} 個欄位
              </div>
            </div>
            <n-switch
              :value="survey.isActive"
              :on-update-value="() => toggleActive(survey.id, survey.isActive)"
              @click.stop
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 右側：問卷詳情 -->
    <div class="flex-1 flex flex-col gap-3">
      <n-card
        v-if="selectedSurvey"
        :title="`編輯：${selectedSurvey.name}`"
        size="small"
      >
        <template #header-extra>
          <n-space>
            <n-button size="small" @click="openEdit(selectedSurveyId!)"
              >編輯資訊</n-button
            >
            <n-popconfirm @positive-click="deleteSurvey(selectedSurveyId!)">
              <template #trigger>
                <n-button size="small" type="error">刪除</n-button>
              </template>
              確定要刪除此問卷？
            </n-popconfirm>
          </n-space>
        </template>

        <n-tabs type="line" class="h-full">
          <!-- 標籤 1：已選欄位 -->
          <n-tab-pane name="selected" tab="已選欄位">
            <div
              v-if="selectedFields.length === 0"
              class="py-8 text-center text-gray-500"
            >
              尚未選擇任何欄位
            </div>
            <draggable
              v-else
              v-model="selectedFields"
              item-key="customFieldId"
              handle=".drag-handle"
              class="flex flex-col gap-2"
            >
              <template #item="{ element }">
                <div
                  class="flex items-center gap-3 rounded border border-gray-200 p-3"
                >
                  <span class="drag-handle cursor-move select-none">☰</span>
                  <div class="flex-1">
                    <div class="font-medium">{{ element.fieldDef?.label }}</div>
                    <div class="text-xs text-gray-500">
                      {{ element.fieldDef?.fieldKey }} ·
                      {{ element.fieldDef?.fieldType }}
                    </div>
                  </div>
                  <n-tag v-if="element.isRequired" size="small" type="error">
                    必填
                  </n-tag>
                  <n-button
                    size="small"
                    text
                    type="error"
                    @click="
                      selectedSurvey!.fields = selectedSurvey!.fields.filter(
                        (f) => f.customFieldId !== element.customFieldId,
                      )
                    "
                  >
                    移除
                  </n-button>
                </div>
              </template>
            </draggable>
          </n-tab-pane>

          <!-- 標籤 2：可用欄位 -->
          <n-tab-pane name="available" tab="可用欄位">
            <div class="max-h-96 overflow-y-auto">
              <div
                v-if="availableFields.length === 0"
                class="py-8 text-center text-gray-500"
              >
                暫無可用欄位
              </div>
              <div
                v-for="field in availableFields"
                :key="field.id"
                class="flex items-center justify-between gap-3 border-b border-gray-100 p-3 hover:bg-gray-50"
              >
                <div class="flex-1">
                  <div class="font-medium">{{ field.label }}</div>
                  <div class="text-xs text-gray-500">
                    {{ field.fieldKey }} · {{ field.fieldType }}
                  </div>
                </div>
                <n-button
                  size="small"
                  :disabled="
                    selectedSurvey!.fields.some(
                      (f) => f.customFieldId === field.id,
                    )
                  "
                  @click="
                    selectedSurvey!.fields.push({
                      customFieldId: field.id,
                      isRequired: field.isRequired,
                      sortOrder: (selectedSurvey!.fields.length || 0) + 1,
                      hideLabel: false,
                      helpText: null,
                    })
                  "
                >
                  新增
                </n-button>
              </div>
            </div>
          </n-tab-pane>
        </n-tabs>

        <template #footer>
          <n-space justify="end">
            <n-button @click="load">取消</n-button>
            <n-button
              type="primary"
              :loading="saving"
              @click="saveSurvey(selectedSurvey)"
            >
              儲存
            </n-button>
          </n-space>
        </template>
      </n-card>

      <n-card v-else class="flex-1 flex items-center justify-center">
        <div class="text-center text-gray-500">
          <div class="mb-2 text-lg">選擇問卷進行編輯</div>
          <div class="text-sm">或新增一份問卷配置</div>
        </div>
      </n-card>
    </div>

    <!-- 編輯模態框 -->
    <SurveyConfigModal
      v-model:show="showModal"
      :survey="selectedSurvey"
      :loading="saving"
      @save="saveSurvey"
    />
  </div>
</template>

<style scoped>
:deep(.n-tabs-content) {
  padding: 16px 0;
}
</style>
