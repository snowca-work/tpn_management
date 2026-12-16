<script setup lang="ts">
import { Cropper } from "vue-advanced-cropper";
import "vue-advanced-cropper/dist/style.css";
import { uploadAvatar } from "@/api/admin.api";
import DynamicFieldsForm from "@/components/DynamicFieldsForm.vue";
import type { CustomFieldDefinition, ProfileFields } from "@/types";
import type { UploadFileInfo } from "naive-ui";

defineProps<{
  fields: CustomFieldDefinition[];
  readonly?: boolean;
  disabledIsMember?: boolean;
}>();

const model = defineModel<ProfileFields>({ required: true });
const message = useMessage();
const { t } = useI18n();

const customData = computed({
  get: () => model.value.customData ?? {},
  set: (v) => {
    model.value.customData = v;
  },
});

// ---- 大頭照裁切上傳（僅編輯模式使用） ----
const showCropper = ref(false);
const cropSrc = ref("");
const cropperRef = ref<InstanceType<typeof Cropper> | null>(null);

function onChange(options: { file: UploadFileInfo }) {
  const file = options.file.file;
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    message.error(t("profileForm.tooLarge"));
    return;
  }
  cropSrc.value = URL.createObjectURL(file);
  showCropper.value = true;
}

async function confirmCrop() {
  const canvas = cropperRef.value?.getResult()?.canvas;
  if (!canvas) return;
  const blob: Blob | null = await new Promise((r) =>
    canvas.toBlob(r, "image/webp", 0.85),
  );
  if (!blob) return;
  try {
    const { url } = await uploadAvatar(blob);
    model.value.avatarUrl = url;
    showCropper.value = false;
    message.success(t("profileForm.uploadOk"));
  } catch {
    message.error(t("profileForm.uploadFail"));
  }
}
</script>

<template>
  <n-form label-placement="top">
    <n-grid :cols="2" :x-gap="16">
      <n-form-item-gi :label="t('profileForm.nameEn')" :required="!readonly">
        <n-input v-model:value="model.memberNameEn" :disabled="readonly" />
      </n-form-item-gi>
      <n-form-item-gi :label="t('profileForm.nameCh')">
        <n-input v-model:value="model.memberNameCh" :disabled="readonly" />
      </n-form-item-gi>
      <n-form-item-gi :label="t('profileForm.email')" :required="!readonly">
        <n-input v-model:value="model.mail" :disabled="readonly" />
      </n-form-item-gi>

      <!-- 各頁面專屬欄位（例如狀態、送出時間），插在 Email 之後 -->
      <slot name="basic-extra" />

      <n-form-item-gi :label="t('profileForm.isMember')">
        <n-switch
          v-model:value="model.isMember"
          :disabled="readonly || disabledIsMember"
        />
      </n-form-item-gi>
      <n-form-item-gi :label="t('profileForm.descent')">
        <n-switch v-model:value="model.descent" :disabled="readonly" />
      </n-form-item-gi>
      <n-form-item-gi :label="t('profileForm.avatar')" :span="2">
        <div class="flex items-center gap-4">
          <n-avatar v-if="model.avatarUrl" :size="80" :src="model.avatarUrl" />
          <span v-else-if="readonly" class="text-gray-400">{{
            t("profileForm.notProvided")
          }}</span>
          <n-upload
            v-if="!readonly"
            accept="image/jpeg,image/png,image/webp"
            :show-file-list="false"
            :default-upload="false"
            @change="onChange"
          >
            <n-button>{{ t("profileForm.pickImage") }}</n-button>
          </n-upload>
        </div>
      </n-form-item-gi>

      <!-- 大頭照之後的專屬欄位（例如退回原因） -->
      <slot name="avatar-extra" />
    </n-grid>

    <n-divider />
    <DynamicFieldsForm
      v-model="customData"
      :fields="fields"
      :readonly="readonly"
    />

    <n-modal
      v-if="!readonly"
      v-model:show="showCropper"
      preset="card"
      :title="t('profileForm.cropTitle')"
      class="w-120"
    >
      <Cropper
        ref="cropperRef"
        :src="cropSrc"
        :stencil-props="{ aspectRatio: 1 }"
        class="h-80"
      />
      <template #footer>
        <div class="flex justify-end gap-2">
          <n-button @click="showCropper = false">{{
            t("common.cancel")
          }}</n-button>
          <n-button type="primary" @click="confirmCrop">{{
            t("profileForm.confirmUpload")
          }}</n-button>
        </div>
      </template>
    </n-modal>
  </n-form>
</template>
