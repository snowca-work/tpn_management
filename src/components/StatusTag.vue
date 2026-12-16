<script setup lang="ts">
import type { StatusMeta } from "@/utils/status";

const props = defineProps<{
  value: string | boolean;
  map: Record<string, StatusMeta>;
  size?: "tiny" | "small" | "medium" | "large";
}>();

const { t } = useI18n();

const meta = computed(() => {
  const m = props.map[String(props.value)];
  return m
    ? { label: t(m.labelKey), type: m.type }
    : { label: String(props.value), type: "default" as const };
});
</script>

<template>
  <n-tag :type="meta.type" :size="size">{{ meta.label }}</n-tag>
</template>
