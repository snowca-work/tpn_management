<script setup lang="ts">
import draggable from "vuedraggable";
import type { CustomFieldDefinition, SurveyConfig } from "@/types";

const props = defineProps<{
  survey: SurveyConfig;
  customFields: CustomFieldDefinition[];
  saving: boolean;
}>();

const emit = defineEmits<{
  (e: "edit"): void;
  (e: "delete"): void;
  (e: "save"): void;
  (e: "cancel"): void;
}>();

const { t } = useI18n();

const availableFields = computed(() =>
  props.customFields.filter((f) => f.isActive),
);

/** 已選欄位（含欄位定義），拖曳排序後回寫 sortOrder */
const selectedFields = computed({
  get: () =>
    props.survey.fields
      .map((sf) => ({
        ...sf,
        fieldDef: props.customFields.find((f) => f.id === sf.customFieldId),
      }))
      .filter((sf) => sf.fieldDef)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  set: (list) => {
    props.survey.fields = list.map(({ fieldDef: _def, ...sf }, i) => ({
      ...sf,
      sortOrder: i + 1,
    }));
  },
});

function isSelected(fieldId: string) {
  return props.survey.fields.some((f) => f.customFieldId === fieldId);
}

function addField(field: CustomFieldDefinition) {
  props.survey.fields.push({
    customFieldId: field.id,
    isRequired: field.isRequired,
    sortOrder: (props.survey.fields.length || 0) + 1,
    hideLabel: false,
    helpText: null,
  });
}

function removeField(customFieldId: string) {
  props.survey.fields = props.survey.fields.filter(
    (f) => f.customFieldId !== customFieldId,
  );
}
</script>

<template>
  <n-card :title="t('survey.editPrefix', { name: survey.name })" size="small">
    <template #header-extra>
      <n-space>
        <n-button size="small" @click="emit('edit')">{{
          t("survey.editInfo")
        }}</n-button>
        <n-popconfirm @positive-click="emit('delete')">
          <template #trigger>
            <n-button size="small" type="error">{{
              t("common.delete")
            }}</n-button>
          </template>
          {{ t("survey.deleteConfirm") }}
        </n-popconfirm>
      </n-space>
    </template>

    <n-tabs type="line" class="h-full">
      <!-- 已選欄位 -->
      <n-tab-pane name="selected" :tab="t('survey.tabSelected')">
        <div
          v-if="selectedFields.length === 0"
          class="py-8 text-center text-gray-500"
        >
          {{ t("survey.noSelected") }}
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
                {{ t("common.required") }}
              </n-tag>
              <n-button
                size="small"
                text
                type="error"
                @click="removeField(element.customFieldId)"
              >
                {{ t("common.remove") }}
              </n-button>
            </div>
          </template>
        </draggable>
      </n-tab-pane>

      <!-- 可用欄位 -->
      <n-tab-pane name="available" :tab="t('survey.tabAvailable')">
        <div class="max-h-96 overflow-y-auto">
          <div
            v-if="availableFields.length === 0"
            class="py-8 text-center text-gray-500"
          >
            {{ t("survey.noAvailable") }}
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
              :disabled="isSelected(field.id)"
              @click="addField(field)"
            >
              {{ t("common.add") }}
            </n-button>
          </div>
        </div>
      </n-tab-pane>
    </n-tabs>

    <template #footer>
      <n-space justify="end">
        <n-button @click="emit('cancel')">{{ t("common.cancel") }}</n-button>
        <n-button type="primary" :loading="saving" @click="emit('save')">
          {{ t("common.save") }}
        </n-button>
      </n-space>
    </template>
  </n-card>
</template>

<style scoped>
:deep(.n-tabs-content) {
  padding: 16px 0;
}
</style>
