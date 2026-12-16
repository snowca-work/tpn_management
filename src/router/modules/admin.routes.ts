import type { RouteRecordRaw } from "vue-router";
import { ADMIN_UP, ALL_ROLES } from "@/utils/permission";

const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/LoginView.vue"),
    meta: { public: true },
  },
  {
    path: "/",
    component: () => import("@/layouts/AdminLayout.vue"),
    redirect: "/doctors",
    children: [
      // 醫師管理：所有身分皆可進入（member 僅能編輯自己的資料）
      {
        path: "doctors",
        name: "doctors",
        component: () => import("@/views/DoctorListView.vue"),
        meta: { roles: ALL_ROLES },
      },
      {
        path: "doctors/create",
        name: "doctor-create",
        component: () => import("@/views/DoctorFormView.vue"),
        meta: { roles: ADMIN_UP },
      },
      {
        path: "doctors/:id",
        name: "doctor-edit",
        component: () => import("@/views/DoctorFormView.vue"),
        meta: { roles: ALL_ROLES },
      },
      {
        path: "profile",
        name: "profile",
        component: () => import("@/views/ProfileSettingsView.vue"),
        meta: { roles: ["member"] },
      },
      {
        path: "submissions",
        name: "submissions",
        component: () => import("@/views/SubmissionsView.vue"),
        meta: { roles: ADMIN_UP },
      },
      {
        path: "submissions/:id",
        name: "submission-detail",
        component: () => import("@/views/SubmissionDetailView.vue"),
        meta: { roles: ADMIN_UP },
      },
      {
        path: "custom-fields",
        name: "custom-fields",
        component: () => import("@/views/CustomFieldsView.vue"),
        meta: { roles: ADMIN_UP },
      },
      {
        path: "survey-config",
        name: "survey-config",
        component: () => import("@/views/SurveyConfigView.vue"),
        meta: { roles: ADMIN_UP },
      },
      {
        path: "settings",
        name: "settings",
        component: () => import("@/views/SettingsView.vue"),
        meta: { roles: ADMIN_UP },
      },
      {
        path: "accounts",
        name: "accounts",
        component: () => import("@/views/AccountsView.vue"),
        meta: { roles: ADMIN_UP },
      },
    ],
  },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

export default routes;
