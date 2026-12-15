<script setup lang="ts">
import { getSettings, updateSetting } from "@/api/admin.api";
import type { FormConfig, SiteInfo } from "@/types";

const message = useMessage();
const siteInfo = reactive<SiteInfo>({
  title: "",
  slogan: "",
  contactEmail: "",
});
const formConfig = reactive<FormConfig>({
  isOpen: true,
  welcomeTitle: "",
  welcomeDescription: "",
});

async function load() {
  const s = await getSettings();
  Object.assign(siteInfo, s.site_info ?? {});
  Object.assign(formConfig, s.form_config ?? {});
}

async function saveSite() {
  await updateSetting("site_info", { ...siteInfo });
  message.success("已儲存");
}

async function saveForm() {
  await updateSetting("form_config", { ...formConfig });
  message.success("已儲存");
}

onMounted(load);
</script>

<template>
  <n-card title="全站與表單設定">
    <n-tabs type="line">
      <n-tab-pane name="site" tab="網站資訊">
        <n-form label-placement="top" class="max-w-xl">
          <n-form-item label="Title">
            <n-input v-model:value="siteInfo.title" />
          </n-form-item>
          <n-form-item label="Slogan">
            <n-input v-model:value="siteInfo.slogan" />
          </n-form-item>
          <n-form-item label="管理員通知信箱">
            <n-input v-model:value="siteInfo.contactEmail" />
          </n-form-item>
          <n-button type="primary" @click="saveSite">儲存</n-button>
        </n-form>
      </n-tab-pane>
      <n-tab-pane name="form" tab="申請表單">
        <n-form label-placement="top" class="max-w-xl">
          <n-form-item label="開放申請">
            <n-switch v-model:value="formConfig.isOpen" />
          </n-form-item>
          <n-form-item label="歡迎標題">
            <n-input v-model:value="formConfig.welcomeTitle" />
          </n-form-item>
          <n-form-item label="說明文字">
            <n-input
              v-model:value="formConfig.welcomeDescription"
              type="textarea"
            />
          </n-form-item>
          <n-button type="primary" @click="saveForm">儲存</n-button>
        </n-form>
      </n-tab-pane>
    </n-tabs>
  </n-card>
</template>
