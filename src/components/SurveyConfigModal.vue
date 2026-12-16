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

const message = useMessage();
const { t } = useI18n();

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
    message.warning(t("survey.nameRequired"));
    return;
  }
  emit("save", form.value);
}
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    :title="survey ? t('survey.modalEdit') : t('survey.modalCreate')"
    style="width: 32rem"
    @update:show="handleClose"
  >
    <n-form label-placement="top">
      <n-form-item :label="t('survey.name')">
        <n-input
          v-model:value="form.name"
          :placeholder="t('survey.namePlaceholder')"
        />
      </n-form-item>
      <n-form-item :label="t('survey.description')">
        <n-input
          v-model:value="form.description"
          type="textarea"
          :placeholder="t('survey.descriptionPlaceholder')"
        />
      </n-form-item>
      <n-form-item :label="t('survey.active')">
        <n-switch v-model:value="form.isActive" />
      </n-form-item>
    </n-form>
    <template #footer>
      <n-space justify="end">
        <n-button @click="handleClose">{{ t("common.cancel") }}</n-button>
        <n-button type="primary" :loading="loading" @click="handleSave">
          {{ survey ? t("common.update") : t("common.create") }}
        </n-button>
      </n-space>
    </template>
  </n-modal>
</template>
