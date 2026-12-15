<script setup lang="ts">
import type { CustomFieldDefinition } from "@/types";

const props = defineProps<{
  fields: CustomFieldDefinition[];
  readonly?: boolean;
}>();
const model = defineModel<Record<string, unknown>>({ required: true });

const visibleFields = computed(() =>
  props.fields
    .filter((f) => f.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((f) => {
      const dep = f.dependsOn;
      return !dep || model.value[dep.field_key] === dep.value;
    }),
);

function set(key: string, value: unknown) {
  model.value = { ...model.value, [key]: value };
}
</script>

<template>
  <n-grid :cols="2" :x-gap="16" responsive="screen" item-responsive>
    <n-form-item-gi
      v-for="f in visibleFields"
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
      <n-select
        v-else-if="f.fieldType === 'select'"
        :value="(model[f.fieldKey] as string) ?? null"
        :options="f.options.map((o) => ({ label: o, value: o }))"
        :disabled="readonly"
        :clearable="!readonly"
        @update:value="(v: string) => set(f.fieldKey, v)"
      />
      <n-select
        v-else-if="f.fieldType === 'multiselect'"
        multiple
        :value="(model[f.fieldKey] as string[]) ?? []"
        :options="f.options.map((o) => ({ label: o, value: o }))"
        :disabled="readonly"
        @update:value="(v: string[]) => set(f.fieldKey, v)"
      />
      <n-input
        v-else
        :type="f.fieldType === 'textarea' ? 'textarea' : 'text'"
        :value="(model[f.fieldKey] as string) ?? ''"
        :placeholder="readonly ? '' : (f.placeholder ?? '')"
        :readonly="readonly"
        @update:value="(v: string) => set(f.fieldKey, v)"
      />
    </n-form-item-gi>
  </n-grid>
</template>
