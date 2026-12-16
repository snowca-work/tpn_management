<script setup lang="ts">
import { getSettings, updateSetting } from "@/api/admin.api";
import type { FormConfig, SiteInfo } from "@/types";

const message = useMessage();
const { t } = useI18n();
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
  message.success(t("common.saved"));
}

async function saveForm() {
  await updateSetting("form_config", { ...formConfig });
  message.success(t("common.saved"));
}

onMounted(load);
</script>

<template>
  <n-card :title="t('settings.title')">
    <n-tabs type="line">
      <n-tab-pane name="site" :tab="t('settings.tabSite')">
        <n-form label-placement="top" class="max-w-xl">
          <n-form-item :label="t('settings.siteTitle')">
            <n-input v-model:value="siteInfo.title" />
          </n-form-item>
          <n-form-item :label="t('settings.slogan')">
            <n-input v-model:value="siteInfo.slogan" />
          </n-form-item>
          <n-form-item :label="t('settings.contactEmail')">
            <n-input v-model:value="siteInfo.contactEmail" />
          </n-form-item>
          <n-button type="primary" @click="saveSite">{{
            t("common.save")
          }}</n-button>
        </n-form>
      </n-tab-pane>
      <n-tab-pane name="form" :tab="t('settings.tabForm')">
        <n-form label-placement="top" class="max-w-xl">
          <n-form-item :label="t('settings.isOpen')">
            <n-switch v-model:value="formConfig.isOpen" />
          </n-form-item>
          <n-form-item :label="t('settings.welcomeTitle')">
            <n-input v-model:value="formConfig.welcomeTitle" />
          </n-form-item>
          <n-form-item :label="t('settings.welcomeDescription')">
            <n-input
              v-model:value="formConfig.welcomeDescription"
              type="textarea"
            />
          </n-form-item>
          <n-button type="primary" @click="saveForm">{{
            t("common.save")
          }}</n-button>
        </n-form>
      </n-tab-pane>
    </n-tabs>
  </n-card>
</template>
