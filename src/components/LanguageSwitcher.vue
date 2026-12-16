<script setup lang="ts">
import { useLanguageStore } from "@/stores/useLanguageStore";
import type { Language } from "@/types";

const languageStore = useLanguageStore();

const languageOptions: { label: string; value: Language }[] = [
  { label: "English", value: "en" },
  { label: "繁體中文", value: "zh" },
];
</script>

<template>
  <n-select
    :value="languageStore.language"
    :options="languageOptions"
    @update:value="languageStore.setLanguage"
  />
</template>
