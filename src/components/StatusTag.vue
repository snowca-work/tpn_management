<script setup lang="ts">
import type { StatusMeta } from "@/utils/status";

const props = defineProps<{
  value: string | boolean;
  map: Record<string, StatusMeta>;
  size?: "tiny" | "small" | "medium" | "large";
}>();

const meta = computed<StatusMeta>(
  () =>
    props.map[String(props.value)] ?? {
      label: String(props.value),
      type: "default",
    },
);
</script>

<template>
  <n-tag :type="meta.type" :size="size">{{ meta.label }}</n-tag>
</template>
