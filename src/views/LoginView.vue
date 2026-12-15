<script setup lang="ts">
import { login } from "@/api/example.api";
import { useAppStore } from "@/stores/useAppStore";
import type { FormInst } from "naive-ui";

const store = useAppStore();
const router = useRouter();
const route = useRoute();
const message = useMessage();

const formRef = ref<FormInst | null>(null);
const loading = ref(false);
const model = reactive({ username: "", password: "" });
const rules = {
  username: { required: true, message: "請輸入帳號", trigger: "blur" },
  // 開發模擬帳號密碼為空白，故不強制必填（正式環境由後端驗證）
  password: { required: false },
};

async function onSubmit() {
  await formRef.value?.validate();
  loading.value = true;
  try {
    const { token } = await login(model);
    store.setToken(token);
    router.replace((route.query.redirect as string) || "/");
  } catch {
    message.error("登入失敗，請檢查帳號密碼");
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex h-full items-center justify-center bg-gray-100">
    <n-card title="後台登入" class="w-96">
      <n-form
        ref="formRef"
        :model="model"
        :rules="rules"
        @submit.prevent="onSubmit"
      >
        <n-form-item label="帳號 / Email" path="username">
          <n-input
            v-model:value="model.username"
            placeholder="Username 或 member Email"
          />
        </n-form-item>
        <n-form-item label="密碼" path="password">
          <n-input
            v-model:value="model.password"
            type="password"
            show-password-on="click"
            placeholder="Password"
            @keyup.enter="onSubmit"
          />
        </n-form-item>
        <n-button type="primary" block attr-type="submit" :loading="loading">
          登入
        </n-button>
      </n-form>
    </n-card>
  </div>
</template>
