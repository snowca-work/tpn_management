<script setup lang="ts">
withDefaults(
  defineProps<{
    show: boolean;
    title: string;
    width?: string;
    loading?: boolean;
    submitText?: string;
    cancelText?: string;
    submitType?: "primary" | "error" | "warning" | "success" | "info";
    labelWidth?: number | string;
    /** 設為 false 時不包 n-form，由 slot 自行排版 */
    useForm?: boolean;
  }>(),
  {
    width: "28rem",
    loading: false,
    submitText: undefined,
    cancelText: undefined,
    submitType: "primary",
    labelWidth: 80,
    useForm: true,
  },
);

const emit = defineEmits<{
  (e: "update:show", value: boolean): void;
  (e: "submit"): void;
}>();

const { t } = useI18n();

function close() {
  emit("update:show", false);
}
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    :title="title"
    :style="{ width, maxWidth: '100%' }"
    @update:show="(v: boolean) => emit('update:show', v)"
  >
    <n-form
      v-if="useForm"
      label-placement="left"
      :label-width="labelWidth"
      @submit.prevent="emit('submit')"
    >
      <slot />
    </n-form>
    <slot v-else />
    <template #footer>
      <div class="flex justify-end gap-2">
        <n-button @click="close">{{
          cancelText ?? t("common.cancel")
        }}</n-button>
        <n-button :type="submitType" :loading="loading" @click="emit('submit')">
          {{ submitText ?? t("common.save") }}
        </n-button>
      </div>
    </template>
  </n-modal>
</template>
