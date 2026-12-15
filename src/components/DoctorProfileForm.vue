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
    message.error("檔案需小於 2MB");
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
    message.success("上傳成功");
  } catch {
    message.error("上傳失敗");
  }
}
</script>

<template>
  <n-form label-placement="top">
    <n-grid :cols="2" :x-gap="16">
      <n-form-item-gi label="英文姓名" :required="!readonly">
        <n-input v-model:value="model.memberNameEn" :disabled="readonly" />
      </n-form-item-gi>
      <n-form-item-gi label="中文姓名">
        <n-input v-model:value="model.memberNameCh" :disabled="readonly" />
      </n-form-item-gi>
      <n-form-item-gi label="Email" :required="!readonly">
        <n-input v-model:value="model.mail" :disabled="readonly" />
      </n-form-item-gi>

      <!-- 各頁面專屬欄位（例如狀態、送出時間），插在 Email 之後 -->
      <slot name="basic-extra" />

      <n-form-item-gi label="是否為會員">
        <n-switch
          v-model:value="model.isMember"
          :disabled="readonly || disabledIsMember"
        />
      </n-form-item-gi>
      <n-form-item-gi label="華裔背景 (descent)">
        <n-switch v-model:value="model.descent" :disabled="readonly" />
      </n-form-item-gi>
      <n-form-item-gi label="大頭照" :span="2">
        <div class="flex items-center gap-4">
          <n-avatar v-if="model.avatarUrl" :size="80" :src="model.avatarUrl" />
          <span v-else-if="readonly" class="text-gray-400">未提供</span>
          <n-upload
            v-if="!readonly"
            accept="image/jpeg,image/png,image/webp"
            :show-file-list="false"
            :default-upload="false"
            @change="onChange"
          >
            <n-button>選擇圖片並裁切</n-button>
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
      title="裁切大頭照"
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
          <n-button @click="showCropper = false">取消</n-button>
          <n-button type="primary" @click="confirmCrop">確認上傳</n-button>
        </div>
      </template>
    </n-modal>
  </n-form>
</template>
