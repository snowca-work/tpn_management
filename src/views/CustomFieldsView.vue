<script setup lang="ts">
import draggable from "vuedraggable";
import {
  createCustomField,
  getCustomFields,
  reorderCustomFields,
  updateCustomField,
} from "@/api/admin.api";
import type { CustomFieldDefinition } from "@/types";

const message = useMessage();
const list = ref<CustomFieldDefinition[]>([]);
const showModal = ref(false);
const editing = ref<string | null>(null);
const saving = ref(false);

const typeOptions = [
  "text",
  "textarea",
  "url",
  "boolean",
  "select",
  "multiselect",
  "radio",
].map((v) => ({ label: v, value: v }));
const sectionOptions = ["basic", "practice", "region"].map((v) => ({
  label: v,
  value: v,
}));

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
  ["select", "multiselect", "radio"].includes(form.value.fieldType ?? ""),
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
    message.warning("請填寫欄位 Key 與名稱");
    return;
  }
  saving.value = true;
  try {
    if (editing.value) await updateCustomField(editing.value, form.value);
    else await createCustomField(form.value);
    message.success("已儲存");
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
  message.success("排序已更新");
}

onMounted(load);
</script>

<template>
  <n-card title="全局自訂欄位">
    <template #header-extra>
      <n-button type="primary" @click="openCreate">新增欄位</n-button>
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
          <n-tag v-if="element.isRequired" size="small" type="error"
            >必填</n-tag
          >
          <n-tag v-if="element.isFilterable" size="small" type="info"
            >篩選器</n-tag
          >
          <n-switch
            :value="element.isActive"
            @update:value="(v: boolean) => toggleActive(element, v)"
          />
          <n-button size="small" @click="openEdit(element)">編輯</n-button>
        </div>
      </template>
    </draggable>

    <n-modal
      v-model:show="showModal"
      preset="card"
      :title="editing ? '編輯欄位' : '新增欄位'"
      class="w-140"
    >
      <n-form label-placement="left" label-width="110">
        <n-form-item label="欄位 Key">
          <n-input v-model:value="form.fieldKey" :disabled="!!editing" />
        </n-form-item>
        <n-form-item label="顯示名稱">
          <n-input v-model:value="form.label" />
        </n-form-item>
        <n-form-item label="分區">
          <n-select v-model:value="form.section" :options="sectionOptions" />
        </n-form-item>
        <n-form-item label="欄位型別">
          <n-select v-model:value="form.fieldType" :options="typeOptions" />
        </n-form-item>
        <n-form-item v-if="hasOptions" label="選項">
          <n-dynamic-tags
            v-model:value="formOptions"
            placeholder="添加選項或使用 optionsSource"
          />
          <div class="mt-2 text-xs text-gray-500">
            使用 optionsSource 時可留空；支援值：usa_states、taiwan_counties
          </div>
        </n-form-item>
        <n-form-item label="Placeholder">
          <n-input v-model:value="form.placeholder" />
        </n-form-item>
        <n-form-item label="必填">
          <n-switch v-model:value="form.isRequired" />
        </n-form-item>
        <n-form-item label="顯示於表單">
          <n-switch v-model:value="form.showInForm" />
        </n-form-item>
        <n-form-item label="前台顯示">
          <n-switch v-model:value="form.isPublic" />
        </n-form-item>
        <n-form-item label="作為篩選器">
          <n-switch v-model:value="form.isFilterable" />
        </n-form-item>
        <n-form-item v-if="form.isFilterable" label="篩選器分類">
          <n-input v-model:value="form.filterGroup" />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-space justify="end">
          <n-button @click="showModal = false">取消</n-button>
          <n-button type="primary" :loading="saving" @click="save"
            >儲存</n-button
          >
        </n-space>
      </template>
    </n-modal>
  </n-card>
</template>
