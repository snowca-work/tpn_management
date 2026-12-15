import { ref, computed } from "vue";
import { defineStore } from "pinia";
import type { Role } from "@/types";
import { ROLE_RANK } from "@/utils/permission";

interface TokenInfo {
  role: Role | null;
  doctorId: string | null;
}

function parseToken(token: string | null): TokenInfo {
  const empty: TokenInfo = { role: null, doctorId: null };
  if (!token) return empty;
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    const role =
      payload.role ??
      payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
    const valid = role === "system" || role === "admin" || role === "member";
    return {
      role: valid ? role : null,
      doctorId: payload.doctorId ?? null,
    };
  } catch {
    return empty;
  }
}

export const useAppStore = defineStore("app", () => {
  const token = ref<string | null>(localStorage.getItem("token"));
  const initial = parseToken(token.value);
  const userRole = ref<Role | null>(initial.role);
  const doctorId = ref<string | null>(initial.doctorId);

  const isLoggedIn = computed(() => !!token.value);
  const isSystem = computed(() => userRole.value === "system");
  /** admin 以上（system / admin） */
  const isAdminUp = computed(
    () => !!userRole.value && ROLE_RANK[userRole.value] >= ROLE_RANK.admin,
  );
  const isMember = computed(() => userRole.value === "member");

  /** admin 以上可編輯所有醫師；member 僅能編輯自己的資料 */
  function canEditDoctor(id: string): boolean {
    if (isAdminUp.value) return true;
    return isMember.value && !!doctorId.value && doctorId.value === id;
  }

  function setToken(value: string | null) {
    token.value = value;
    const info = parseToken(value);
    userRole.value = info.role;
    doctorId.value = info.doctorId;
    if (value) localStorage.setItem("token", value);
    else localStorage.removeItem("token");
  }

  function logout() {
    setToken(null);
  }

  return {
    token,
    userRole,
    doctorId,
    isLoggedIn,
    isSystem,
    isAdminUp,
    isMember,
    canEditDoctor,
    setToken,
    logout,
  };
});
