<script setup lang="ts">
import type { SurveyConfig } from "@/types";

interface Props {
  show: boolean;
  survey: SurveyConfig | null;
  loading: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  show: false,
  survey: null,
  loading: false,
});

const emit = defineEmits<{
  "update:show": [value: boolean];
  save: [data: Partial<SurveyConfig>];
}>();

const form = ref<Partial<SurveyConfig>>({
  name: "",
  description: "",
  fields: [],
  isActive: true,
});

watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
      if (props.survey) {
        form.value = JSON.parse(JSON.stringify(props.survey));
      } else {
        form.value = {
          name: "",
          description: "",
          fields: [],
          isActive: true,
        };
      }
    }
  },
);

function handleClose() {
  emit("update:show", false);
}

function handleSave() {
  if (!form.value.name?.trim()) {
    useMessage().warning("請輸入問卷名稱");
    return;
  }
  emit("save", form.value);
}
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    :title="survey ? '編輯問卷' : '新增問卷'"
    style="width: 32rem"
    @update:show="handleClose"
  >
    <n-form label-placement="top">
      <n-form-item label="問卷名稱">
        <n-input v-model:value="form.name" placeholder="e.g. 醫師申請表單" />
      </n-form-item>
      <n-form-item label="描述">
        <n-input
          v-model:value="form.description"
          type="textarea"
          placeholder="選填：此問卷的用途或說明"
        />
      </n-form-item>
      <n-form-item label="啟用">
        <n-switch v-model:value="form.isActive" />
      </n-form-item>
    </n-form>
    <template #footer>
      <n-space justify="end">
        <n-button @click="handleClose">取消</n-button>
        <n-button type="primary" :loading="loading" @click="handleSave">
          {{ survey ? "更新" : "建立" }}
        </n-button>
      </n-space>
    </template>
  </n-modal>
</template>
