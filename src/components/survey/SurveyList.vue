<script setup lang="ts">
import type { SurveyConfig } from "@/types";

defineProps<{
  surveys: SurveyConfig[];
  selectedId: string | null;
}>();

const emit = defineEmits<{
  (e: "select", id: string): void;
  (e: "create"): void;
  (e: "toggle", survey: SurveyConfig): void;
}>();

const { t } = useI18n();
</script>

<template>
  <div class="flex w-80 flex-col gap-3">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-bold">{{ t("survey.title") }}</h2>
      <n-button type="primary" size="small" @click="emit('create')">{{
        t("survey.add")
      }}</n-button>
    </div>
    <div class="flex-1 overflow-y-auto rounded border border-gray-200">
      <div v-if="surveys.length === 0" class="p-4 text-center text-gray-500">
        {{ t("survey.empty") }}
      </div>
      <div
        v-for="survey in surveys"
        :key="survey.id"
        :class="[
          'cursor-pointer border-b border-gray-100 p-3 hover:bg-gray-50',
          selectedId === survey.id && 'bg-blue-50',
        ]"
        @click="emit('select', survey.id)"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="font-medium">{{ survey.name }}</div>
            <div class="text-xs text-gray-500">
              {{ t("survey.fieldCount", { count: survey.fields.length }) }}
            </div>
          </div>
          <n-switch
            :value="survey.isActive"
            :on-update-value="() => emit('toggle', survey)"
            @click.stop
          />
        </div>
      </div>
    </div>
  </div>
</template>
