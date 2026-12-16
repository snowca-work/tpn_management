<script setup lang="ts">
import type { CustomFieldDefinition } from "@/types";
import { getFieldOptionsSync } from "@/utils/fieldOptions";
import { useLanguageStore } from "@/stores/useLanguageStore";

/** 依欄位型別渲染單一動態欄位的輸入元件 */
const props = defineProps<{
  field: CustomFieldDefinition;
  readonly?: boolean;
}>();

const value = defineModel<unknown>();
const languageStore = useLanguageStore();

const options = computed(
  () =>
    getFieldOptionsSync(props.field, languageStore.language) as {
      label: string;
      value: string;
    }[],
);
</script>

<template>
  <n-switch
    v-if="field.fieldType === 'boolean'"
    :value="!!value"
    :disabled="readonly"
    @update:value="(v: boolean) => (value = v)"
  />
  <n-radio-group
    v-else-if="field.fieldType === 'radio'"
    :value="String(value ?? '')"
    :disabled="readonly"
    @update:value="(v: string) => (value = v === 'true')"
  >
    <n-space>
      <n-radio
        v-for="opt in options"
        :key="opt.value"
        :value="opt.value"
        :label="opt.label"
      />
    </n-space>
  </n-radio-group>
  <n-select
    v-else-if="field.fieldType === 'select'"
    :value="(value as string) ?? null"
    :options="options"
    :disabled="readonly"
    :clearable="!readonly"
    @update:value="(v: string) => (value = v)"
  />
  <n-select
    v-else-if="field.fieldType === 'multiselect'"
    multiple
    :value="(value as string[]) ?? []"
    :options="options"
    :disabled="readonly"
    @update:value="(v: string[]) => (value = v)"
  />
  <n-input
    v-else
    :type="field.fieldType === 'textarea' ? 'textarea' : 'text'"
    :value="(value as string) ?? ''"
    :placeholder="readonly ? '' : (field.placeholder ?? '')"
    :disabled="readonly"
    @update:value="(v: string) => (value = v)"
  />
</template>
