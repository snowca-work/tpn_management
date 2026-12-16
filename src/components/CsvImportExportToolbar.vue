<script setup lang="ts">
/**
 * CSV 匯出 / 下載範本 / 匯入按鈕列（純展示，邏輯由父層處理）
 * 額外按鈕可透過預設 slot 加入。
 */
defineProps<{
  importing?: boolean;
  importText?: string;
}>();

const emit = defineEmits<{
  (e: "export"): void;
  (e: "template"): void;
  (e: "import", options: { file: { file: File | null } }): void;
}>();
</script>

<template>
  <div class="flex gap-x-2">
    <n-button @click="emit('export')">匯出 CSV</n-button>
    <n-button @click="emit('template')">下載範本</n-button>
    <n-upload
      accept=".csv"
      :show-file-list="false"
      :default-upload="false"
      @change="(o: { file: { file: File | null } }) => emit('import', o)"
    >
      <n-button :loading="importing">{{ importText ?? "匯入資料" }}</n-button>
    </n-upload>
    <slot />
  </div>
</template>
