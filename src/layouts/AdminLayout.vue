<script setup lang="ts">
import { useAppStore } from "@/stores/useAppStore";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";
import { ROLE_LABEL } from "@/utils/permission";

const store = useAppStore();
const route = useRoute();
const router = useRouter();
const { t } = useI18n();

const menus = computed(() => {
  const items = [{ label: t("nav.doctors"), key: "/doctors" }];
  // member 僅能使用醫師管理；admin 以上才有其他選單
  if (store.isAdminUp) {
    items.push(
      { label: t("nav.submissions"), key: "/submissions" },
      { label: t("nav.customFields"), key: "/custom-fields" },
      { label: t("nav.surveyConfig"), key: "/survey-config" },
      { label: t("nav.settings"), key: "/settings" },
      { label: t("nav.accounts"), key: "/accounts" },
    );
  }
  // 身分為 member 時顯示個人設定
  if (store.isMember) items.push({ label: t("nav.profile"), key: "/profile" });
  return items;
});

const active = computed(() => "/" + (route.path.split("/")[1] ?? ""));

function logout() {
  store.logout();
  router.replace("/login");
}
</script>

<template>
  <n-layout class="h-full" has-sider position="absolute">
    <n-layout-sider bordered :width="200" :native-scrollbar="false">
      <div class="flex h-full flex-col">
        <div class="p-4 text-lg font-bold">{{ t("nav.appTitle") }}</div>
        <n-menu
          class="min-h-0 flex-1 overflow-y-auto"
          :value="active"
          :options="menus"
          @update:value="(key: string) => router.push(key)"
        />
        <div class="flex shrink-0 flex-col gap-3 border-t border-gray-200 p-4">
          <div class="flex flex-col gap-2">
            <span class="text-sm text-gray-500">{{
              t("nav.currentRole")
            }}</span>
            <n-tag :type="store.isSystem ? 'warning' : 'info'">
              {{ store.userRole ? ROLE_LABEL[store.userRole] : "" }}
            </n-tag>
          </div>
          <div class="flex flex-col gap-2">
            <span class="text-sm text-gray-500">{{ t("nav.language") }}</span>
            <LanguageSwitcher />
          </div>
          <n-button block @click="logout">{{ t("nav.logout") }}</n-button>
        </div>
      </div>
    </n-layout-sider>
    <!-- 右側：Flex 直向排版，頂欄固定高度、內容區填滿剩餘空間並獨立捲動 -->
    <n-layout class="h-full min-w-0" style="overflow: hidden">
      <n-layout-content
        class="min-h-0 flex-1"
        content-class="p-6"
        :native-scrollbar="false"
      >
        <router-view />
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>
