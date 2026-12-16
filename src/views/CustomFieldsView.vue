<script setup lang="ts">
import draggable from "vuedraggable";
import {
  createCustomField,
  getCustomFields,
  reorderCustomFields,
  updateCustomField,
} from "@/api/admin.api";
import FormModal from "@/components/FormModal.vue";
import {
  OPTION_FIELD_TYPES,
  fieldSectionOptions,
  fieldTypeOptions,
} from "@/constants/options";
import type { CustomFieldDefinition } from "@/types";

const message = useMessage();
const { t } = useI18n();
const list = ref<CustomFieldDefinition[]>([]);
const showModal = ref(false);
const editing = ref<string | null>(null);
const saving = ref(false);

const typeOptions = fieldTypeOptions;
const sectionOptions = fieldSectionOptions;

function blank(): Partial<CustomFieldDefinition> {
  return {
    fieldKey: "",
    section: "basic",
    label: "",
    fieldType: "text",
    options: [],
    optionsSource: undefined,
    placeholder: "",
    isRequired: false,
    showInForm: true,
    isPublic: true,
    isFilterable: false,
    filterGroup: "",
    isActive: true,
  };
}
const form = ref<Partial<CustomFieldDefinition>>(blank());
const hasOptions = computed(() =>
  OPTION_FIELD_TYPES.includes(form.value.fieldType ?? ""),
);

/** 為了相容 n-dynamic-tags，將 null/undefined 轉換為空陣列 */
const formOptions = computed({
  get: () => form.value.options ?? [],
  set: (val) => {
    form.value.options = val.length > 0 ? val : null;
  },
});

async function load() {
  list.value = (await getCustomFields()).sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
}

function openCreate() {
  editing.value = null;
  form.value = blank();
  showModal.value = true;
}

function openEdit(f: CustomFieldDefinition) {
  editing.value = f.id;
  form.value = JSON.parse(JSON.stringify(f));
  showModal.value = true;
}

async function save() {
  if (!form.value.fieldKey || !form.value.label) {
    message.warning(t("customFields.keyRequired"));
    return;
  }
  saving.value = true;
  try {
    if (editing.value) await updateCustomField(editing.value, form.value);
    else await createCustomField(form.value);
    message.success(t("common.saved"));
    showModal.value = false;
    load();
  } finally {
    saving.value = false;
  }
}

async function toggleActive(f: CustomFieldDefinition, v: boolean) {
  await updateCustomField(f.id, { ...f, isActive: v });
  f.isActive = v;
}

async function onReorder() {
  await reorderCustomFields(list.value.map((f) => f.id));
  message.success(t("customFields.reordered"));
}

onMounted(load);
</script>

<template>
  <n-card :title="t('customFields.title')">
    <template #header-extra>
      <n-button type="primary" @click="openCreate">{{
        t("customFields.add")
      }}</n-button>
    </template>
    <draggable
      v-model="list"
      item-key="id"
      handle=".drag-handle"
      class="flex flex-col gap-2"
      @end="onReorder"
    >
      <template #item="{ element }">
        <div class="flex items-center gap-3 rounded border border-gray-200 p-3">
          <span class="drag-handle cursor-move select-none">☰</span>
          <div class="flex-1">
            <div class="font-medium">{{ element.label }}</div>
            <div class="text-xs text-gray-500">
              {{ element.fieldKey }} · {{ element.fieldType }} ·
              {{ element.section }}
            </div>
          </div>
          <n-tag v-if="element.isRequired" size="small" type="error">{{
            t("common.required")
          }}</n-tag>
          <n-tag v-if="element.isFilterable" size="small" type="info">{{
            t("customFields.filterBadge")
          }}</n-tag>
          <n-switch
            :value="element.isActive"
            @update:value="(v: boolean) => toggleActive(element, v)"
          />
          <n-button size="small" @click="openEdit(element)">{{
            t("common.edit")
          }}</n-button>
        </div>
      </template>
    </draggable>

    <FormModal
      v-model:show="showModal"
      :title="
        editing ? t('customFields.editTitle') : t('customFields.createTitle')
      "
      width="35rem"
      label-width="110"
      :loading="saving"
      @submit="save"
    >
      <n-form-item :label="t('customFields.fieldKey')">
        <n-input v-model:value="form.fieldKey" :disabled="!!editing" />
      </n-form-item>
      <n-form-item :label="t('customFields.label')">
        <n-input v-model:value="form.label" />
      </n-form-item>
      <n-form-item :label="t('customFields.section')">
        <n-select v-model:value="form.section" :options="sectionOptions" />
      </n-form-item>
      <n-form-item :label="t('customFields.type')">
        <n-select v-model:value="form.fieldType" :options="typeOptions" />
      </n-form-item>
      <n-form-item v-if="hasOptions" :label="t('customFields.options')">
        <n-dynamic-tags
          v-model:value="formOptions"
          :placeholder="t('customFields.optionsPlaceholder')"
        />
        <div class="mt-2 text-xs text-gray-500">
          {{ t("customFields.optionsHint") }}
        </div>
      </n-form-item>
      <n-form-item :label="t('customFields.placeholder')">
        <n-input v-model:value="form.placeholder" />
      </n-form-item>
      <n-form-item :label="t('customFields.required')">
        <n-switch v-model:value="form.isRequired" />
      </n-form-item>
      <n-form-item :label="t('customFields.showInForm')">
        <n-switch v-model:value="form.showInForm" />
      </n-form-item>
      <n-form-item :label="t('customFields.isPublic')">
        <n-switch v-model:value="form.isPublic" />
      </n-form-item>
      <n-form-item :label="t('customFields.isFilterable')">
        <n-switch v-model:value="form.isFilterable" />
      </n-form-item>
      <n-form-item
        v-if="form.isFilterable"
        :label="t('customFields.filterGroup')"
      >
        <n-input v-model:value="form.filterGroup" />
      </n-form-item>
    </FormModal>
  </n-card>
</template>
