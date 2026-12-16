<script setup lang="ts">
import type { FormInst, FormRules } from "naive-ui";
import { getMyProfile, updateMyProfile } from "@/api/admin.api";
import { useAppStore } from "@/stores/useAppStore";

const store = useAppStore();
const message = useMessage();
const { t } = useI18n();

const formRef = ref<FormInst | null>(null);
const loading = ref(false);
const saving = ref(false);
const hasPassword = ref(false);
const model = reactive({ email: "", password: "", confirm: "" });

const rules = computed<FormRules>(() => ({
  email: [
    { required: true, message: t("profile.emailRequired"), trigger: "blur" },
    {
      type: "email",
      message: t("profile.emailInvalid"),
      trigger: ["blur", "input"],
    },
  ],
  password: [
    {
      validator: (_r, v: string) => !v || v.length >= 8,
      message: t("profile.passwordMin"),
      trigger: ["blur", "input"],
    },
  ],
  confirm: [
    {
      validator: (_r, v: string) => v === model.password,
      message: t("profile.passwordMismatch"),
      trigger: ["blur", "input"],
    },
  ],
}));

onMounted(async () => {
  loading.value = true;
  try {
    // 預設登入 Email 為審核通過時的醫師 Email
    const p = await getMyProfile(store.doctorId);
    model.email = p.email;
    hasPassword.value = p.hasPassword;
  } finally {
    loading.value = false;
  }
});

async function save() {
  await formRef.value?.validate();
  saving.value = true;
  try {
    await updateMyProfile({
      email: model.email.trim(),
      password: model.password || undefined,
    });
    if (model.password) hasPassword.value = true;
    model.password = "";
    model.confirm = "";
    message.success(t("common.saved"));
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <n-card :title="t('profile.title')" class="max-w-xl">
    <n-spin :show="loading">
      <n-form
        ref="formRef"
        :model="model"
        :rules="rules"
        label-placement="left"
        label-width="100"
      >
        <n-form-item :label="t('profile.email')" path="email">
          <n-input
            v-model:value="model.email"
            placeholder="login@example.com"
          />
        </n-form-item>
        <n-form-item
          :label="
            hasPassword ? t('profile.newPassword') : t('profile.loginPassword')
          "
          path="password"
        >
          <n-input
            v-model:value="model.password"
            type="password"
            show-password-on="click"
            :placeholder="
              hasPassword ? t('profile.keepBlank') : t('profile.setPassword')
            "
          />
        </n-form-item>
        <n-form-item :label="t('profile.confirmPassword')" path="confirm">
          <n-input
            v-model:value="model.confirm"
            type="password"
            show-password-on="click"
          />
        </n-form-item>
      </n-form>
    </n-spin>
    <template #action>
      <div class="flex justify-end">
        <n-button type="primary" :loading="saving" @click="save">{{
          t("common.save")
        }}</n-button>
      </div>
    </template>
  </n-card>
</template>
