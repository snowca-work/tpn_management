<script setup lang="ts">
import type { CustomFieldDefinition } from "@/types";
import { getFieldOptionsSync } from "@/utils/fieldOptions";
import { useLanguageStore } from "@/stores/useLanguageStore";

const props = defineProps<{
  fields: CustomFieldDefinition[];
  readonly?: boolean;
}>();
const model = defineModel<Record<string, unknown>>({ required: true });
const languageStore = useLanguageStore();

// 特殊的 boolean 欄位，用於展開/收起依賴欄位組
const toggleFieldKeys = new Set([
  "activeInUSA",
  "licensureTaiwan",
  "licenseOthers",
]);

const visibleFields = computed(() =>
  props.fields
    .filter((f) => f.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((f) => {
      const dep = f.dependsOn;
      return !dep || model.value[dep.field_key] === dep.value;
    }),
);

/** 分離出特殊 boolean 欄位和其他欄位 */
const toggleFields = computed(() =>
  visibleFields.value.filter(
    (f) => f.fieldType === "boolean" && toggleFieldKeys.has(f.fieldKey),
  ),
);

const otherFields = computed(() =>
  visibleFields.value.filter(
    (f) =>
      !(f.fieldType === "boolean" && toggleFieldKeys.has(f.fieldKey)) &&
      !f.dependsOn, // 排除所有有依賴條件的欄位
  ),
);

// Licensure 相關的欄位
const licensureFieldKeys = new Set([
  "activeInUSA",
  "licensureTaiwan",
  "licenseOthers",
]);

/** Interstate Compact 欄位 */
const interstateCompactField = computed(() =>
  otherFields.value.find((f) => f.fieldKey === "interstate_compact"),
);

/** 其他欄位（除去 Interstate Compact） */
const remainingOtherFields = computed(() =>
  otherFields.value.filter((f) => f.fieldKey !== "interstate_compact"),
);

/** 取得某個 toggle 欄位的依賴欄位 */
function getDependentFields(fieldKey: string): CustomFieldDefinition[] {
  return visibleFields.value.filter(
    (f) => f.dependsOn?.field_key === fieldKey && model.value[fieldKey],
  );
}

function set(key: string, value: unknown) {
  model.value = { ...model.value, [key]: value };
}

/** 根據欄位定義獲取 select/multiselect 的選項 */
function getFieldOptions(field: CustomFieldDefinition) {
  return getFieldOptionsSync(field, languageStore.language);
}
</script>

<template>
  <!-- 普通欄位（使用 n-grid 排列） - Interstate Compact 之前的欄位 -->
  <n-grid
    v-if="remainingOtherFields.length > 0"
    :cols="2"
    :x-gap="16"
    responsive="screen"
    item-responsive
  >
    <n-form-item-gi
      v-for="f in remainingOtherFields"
      :key="f.fieldKey"
      :label="f.label"
      :required="f.isRequired"
      :span="f.fieldType === 'textarea' ? 2 : 1"
    >
      <n-switch
        v-if="f.fieldType === 'boolean'"
        :value="!!model[f.fieldKey]"
        :disabled="readonly"
        @update:value="(v: boolean) => set(f.fieldKey, v)"
      />
      <n-radio-group
        v-else-if="f.fieldType === 'radio'"
        :value="String(model[f.fieldKey] ?? '')"
        :disabled="readonly"
        @update:value="(v: string) => set(f.fieldKey, v === 'true')"
      >
        <n-space>
          <n-radio
            v-for="opt in getFieldOptions(f)"
            :key="opt.value"
            :value="opt.value"
            :label="opt.label"
          />
        </n-space>
      </n-radio-group>
      <n-select
        v-else-if="f.fieldType === 'select'"
        :value="(model[f.fieldKey] as string) ?? null"
        :options="getFieldOptions(f) as any"
        :disabled="readonly"
        :clearable="!readonly"
        @update:value="(v: string) => set(f.fieldKey, v)"
      />
      <n-select
        v-else-if="f.fieldType === 'multiselect'"
        multiple
        :value="(model[f.fieldKey] as string[]) ?? []"
        :options="getFieldOptions(f) as any"
        :disabled="readonly"
        @update:value="(v: string[]) => set(f.fieldKey, v)"
      />
      <n-input
        v-else
        :type="f.fieldType === 'textarea' ? 'textarea' : 'text'"
        :value="(model[f.fieldKey] as string) ?? ''"
        :placeholder="readonly ? '' : (f.placeholder ?? '')"
        :disabled="readonly"
        @update:value="(v: string) => set(f.fieldKey, v)"
      />
    </n-form-item-gi>
  </n-grid>

  <!-- Interstate Compact 欄位單獨渲染 -->
  <div v-if="interstateCompactField" class="mb-4">
    <n-form-item
      :label="interstateCompactField.label"
      :required="interstateCompactField.isRequired"
    >
      <n-select
        multiple
        :value="(model[interstateCompactField.fieldKey] as string[]) ?? []"
        :options="getFieldOptions(interstateCompactField) as any"
        :disabled="readonly"
        @update:value="
          (v: string[]) => set(interstateCompactField!.fieldKey, v)
        "
      />
    </n-form-item>
  </div>

  <!-- Licensure Info 主標題 -->
  <div
    v-if="toggleFields.some((f) => licensureFieldKeys.has(f.fieldKey))"
    class="mb-6 mt-6"
  >
    <n-divider>Licensure Info</n-divider>
  </div>

  <!-- 特殊 boolean 欄位（展開/收起型） -->
  <template v-for="f in toggleFields" :key="f.fieldKey">
    <div class="mb-4">
      <!-- 標題 + Switch 並排 -->
      <div class="flex items-center gap-3">
        <label class="font-medium">{{ f.label }}</label>
        <n-switch
          :value="!!model[f.fieldKey]"
          :disabled="readonly"
          @update:value="(v: boolean) => set(f.fieldKey, v)"
        />
      </div>

      <!-- 依賴欄位組（當 switch 開啟時顯示） -->
      <div
        v-if="model[f.fieldKey]"
        class="mt-3 pl-4 border-l-2 border-gray-200"
      >
        <n-grid :cols="2" :x-gap="16" responsive="screen" item-responsive>
          <n-form-item-gi
            v-for="dep in getDependentFields(f.fieldKey)"
            :key="dep.fieldKey"
            :label="dep.label"
            :required="dep.isRequired"
            :span="dep.fieldType === 'textarea' ? 2 : 1"
          >
            <n-switch
              v-if="dep.fieldType === 'boolean'"
              :value="!!model[dep.fieldKey]"
              :disabled="readonly"
              @update:value="(v: boolean) => set(dep.fieldKey, v)"
            />
            <n-radio-group
              v-else-if="dep.fieldType === 'radio'"
              :value="String(model[dep.fieldKey] ?? '')"
              :disabled="readonly"
              @update:value="(v: string) => set(dep.fieldKey, v === 'true')"
            >
              <n-space>
                <n-radio
                  v-for="opt in getFieldOptions(dep)"
                  :key="opt.value"
                  :value="opt.value"
                  :label="opt.label"
                />
              </n-space>
            </n-radio-group>
            <n-select
              v-else-if="dep.fieldType === 'select'"
              :value="(model[dep.fieldKey] as string) ?? null"
              :options="getFieldOptions(dep) as any"
              :disabled="readonly"
              :clearable="!readonly"
              @update:value="(v: string) => set(dep.fieldKey, v)"
            />
            <n-select
              v-else-if="dep.fieldType === 'multiselect'"
              multiple
              :value="(model[dep.fieldKey] as string[]) ?? []"
              :options="getFieldOptions(dep) as any"
              :disabled="readonly"
              @update:value="(v: string[]) => set(dep.fieldKey, v)"
            />
            <n-input
              v-else
              :type="dep.fieldType === 'textarea' ? 'textarea' : 'text'"
              :value="(model[dep.fieldKey] as string) ?? ''"
              :placeholder="readonly ? '' : (dep.placeholder ?? '')"
              :disabled="readonly"
              @update:value="(v: string) => set(dep.fieldKey, v)"
            />
          </n-form-item-gi>
        </n-grid>
      </div>
    </div>
  </template>
</template>
