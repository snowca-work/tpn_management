<script setup lang="ts">
import { login } from "@/api/example.api";
import { useAppStore } from "@/stores/useAppStore";
import type { FormInst } from "naive-ui";

const store = useAppStore();
const router = useRouter();
const route = useRoute();
const message = useMessage();
const { t } = useI18n();

const formRef = ref<FormInst | null>(null);
const loading = ref(false);
const model = reactive({ username: "", password: "" });
const rules = computed(() => ({
  username: {
    required: true,
    message: t("login.usernameRequired"),
    trigger: "blur",
  },
  // 開發模擬帳號密碼為空白，故不強制必填（正式環境由後端驗證）
  password: { required: false },
}));

async function onSubmit() {
  await formRef.value?.validate();
  loading.value = true;
  try {
    const { token } = await login(model);
    store.setToken(token);
    router.replace((route.query.redirect as string) || "/");
  } catch {
    message.error(t("login.failed"));
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex h-full items-center justify-center bg-gray-100">
    <n-card :title="t('login.title')" class="w-96">
      <n-form
        ref="formRef"
        :model="model"
        :rules="rules"
        @submit.prevent="onSubmit"
      >
        <n-form-item :label="t('login.usernameLabel')" path="username">
          <n-input
            v-model:value="model.username"
            :placeholder="t('login.usernamePlaceholder')"
          />
        </n-form-item>
        <n-form-item :label="t('login.passwordLabel')" path="password">
          <n-input
            v-model:value="model.password"
            type="password"
            show-password-on="click"
            :placeholder="t('login.passwordPlaceholder')"
            @keyup.enter="onSubmit"
          />
        </n-form-item>
        <n-button type="primary" block attr-type="submit" :loading="loading">
          {{ t("login.submit") }}
        </n-button>
      </n-form>
    </n-card>
  </div>
</template>
