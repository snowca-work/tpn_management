import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
import { useAppStore } from "@/stores/useAppStore";

// 自動匯入 modules/ 下所有 *.routes.ts，新增模組只需新增檔案
const modules = import.meta.glob<{ default: RouteRecordRaw[] }>(
  "./modules/*.routes.ts",
  {
    eager: true,
  },
);
const routes: RouteRecordRaw[] = Object.values(modules).flatMap(
  (m) => m.default,
);

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const store = useAppStore();
  if (!to.meta.public && !store.isLoggedIn) {
    return { name: "login", query: { redirect: to.fullPath } };
  }
  if (to.name === "login" && store.isLoggedIn) return "/";
  const roles = to.meta.roles as string[] | undefined;
  if (roles && (!store.userRole || !roles.includes(store.userRole))) {
    return store.isMember ? "/doctors" : "/";
  }
  return true;
});

export default router;
