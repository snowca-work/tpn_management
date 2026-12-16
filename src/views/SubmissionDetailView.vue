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
const { t } = useI18n();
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
    title: t("submissionDetail.approveTitle"),
    content: t("submissionDetail.approveContent", {
      name: model.value.memberNameEn,
    }),
    positiveText: t("submissionDetail.approve"),
    successMessage: t("submissionDetail.approved"),
    errorMessage: t("submissionDetail.approveFailed"),
    onConfirm: async () => {
      await approveSubmission(id.value);
      back();
    },
  });
}

async function confirmReject() {
  if (!reason.value.trim()) {
    message.warning(t("submissionDetail.reasonRequired"));
    return;
  }
  await rejectSubmission(id.value, reason.value);
  message.success(t("submissionDetail.rejected"));
  showReject.value = false;
  back();
}

onMounted(async () => {
  loading.value = true;
  try {
    fields.value = await getCustomFields();
    const s = await getSubmission(id.value);
    if (!s) {
      message.error(t("submissionDetail.notFound"));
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
  <n-card :title="t('submissionDetail.title')">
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
          <n-form-item-gi :label="t('submissions.submittedAt')">
            <n-input
              :value="dayjs(model.submittedAt).format('YYYY-MM-DD HH:mm')"
              readonly
            />
          </n-form-item-gi>
        </template>
        <template #avatar-extra>
          <n-form-item-gi
            v-if="model.reviewStatus === 'rejected'"
            :label="t('submissionDetail.rejectReason')"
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
        <n-button @click="back">{{
          t("submissionDetail.backToList")
        }}</n-button>
        <n-button v-if="isPending" type="error" @click="showReject = true">
          {{ t("submissionDetail.reject") }}
        </n-button>
        <n-button v-if="isPending" type="primary" @click="approve">
          {{ t("submissionDetail.approve") }}
        </n-button>
      </div>
    </template>

    <FormModal
      v-model:show="showReject"
      :title="t('submissionDetail.rejectReason')"
      width="24rem"
      :submit-text="t('submissionDetail.confirmReject')"
      submit-type="error"
      :use-form="false"
      @submit="confirmReject"
    >
      <n-input
        v-model:value="reason"
        type="textarea"
        :placeholder="t('submissionDetail.reasonPlaceholder')"
      />
    </FormModal>
  </n-card>
</template>
