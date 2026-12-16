<script setup lang="ts">
import dayjs from "dayjs";
import {
  approveSubmission,
  getCustomFields,
  getSubmission,
  rejectSubmission,
} from "@/api/admin.api";
import DoctorProfileForm from "@/components/DoctorProfileForm.vue";
import StatusTag from "@/components/StatusTag.vue";
import { useConfirm } from "@/composables/useConfirm";
import { REVIEW_STATUS } from "@/utils/status";
import type { CustomFieldDefinition, Submission } from "@/types";

const route = useRoute();
const router = useRouter();
const message = useMessage();
const { confirmInfo } = useConfirm();

const id = computed(() => route.params.id as string);
const loading = ref(false);
const fields = ref<CustomFieldDefinition[]>([]);
const model = ref<Submission | null>(null);

const showReject = ref(false);
const reason = ref("");

const isPending = computed(() => model.value?.reviewStatus === "pending");

function back() {
  router.push("/submissions");
}

function approve() {
  if (!model.value) return;
  confirmInfo({
    title: "核准申請",
    content: `核准 ${model.value.memberNameEn} 並寫入醫師名錄？`,
    positiveText: "核准",
    successMessage: "已核准",
    errorMessage: "核准失敗",
    onConfirm: async () => {
      await approveSubmission(id.value);
      back();
    },
  });
}

async function confirmReject() {
  if (!reason.value.trim()) {
    message.warning("請填寫退回原因");
    return;
  }
  await rejectSubmission(id.value, reason.value);
  message.success("已退回");
  showReject.value = false;
  back();
}

onMounted(async () => {
  loading.value = true;
  try {
    fields.value = await getCustomFields();
    const s = await getSubmission(id.value);
    if (!s) {
      message.error("找不到此申請");
      back();
      return;
    }
    model.value = s;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <n-card title="申請詳情">
    <template v-if="model" #header-extra>
      <StatusTag :value="model.reviewStatus" :map="REVIEW_STATUS" />
    </template>

    <n-spin :show="loading">
      <DoctorProfileForm
        v-if="model"
        :model-value="model"
        :fields="fields"
        readonly
      >
        <template #basic-extra>
          <n-form-item-gi label="送出時間">
            <n-input
              :value="dayjs(model.submittedAt).format('YYYY-MM-DD HH:mm')"
              readonly
            />
          </n-form-item-gi>
        </template>
        <template #avatar-extra>
          <n-form-item-gi
            v-if="model.reviewStatus === 'rejected'"
            label="退回原因"
            :span="2"
          >
            <n-input
              type="textarea"
              :value="model.rejectReason ?? ''"
              readonly
            />
          </n-form-item-gi>
        </template>
      </DoctorProfileForm>
    </n-spin>

    <template #action>
      <div class="flex justify-end gap-2">
        <n-button @click="back">返回列表</n-button>
        <n-button v-if="isPending" type="error" @click="showReject = true">
          退回
        </n-button>
        <n-button v-if="isPending" type="primary" @click="approve">
          核准
        </n-button>
      </div>
    </template>

    <FormModal
      v-model:show="showReject"
      title="退回原因"
      width="24rem"
      submit-text="確認退回"
      submit-type="error"
      :use-form="false"
      @submit="confirmReject"
    >
      <n-input
        v-model:value="reason"
        type="textarea"
        placeholder="請填寫退回原因"
      />
    </FormModal>
  </n-card>
</template>
