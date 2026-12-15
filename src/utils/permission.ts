import type { Role } from "@/types";

/** 權限層級：system > admin > member */
export const ROLE_RANK: Record<Role, number> = {
  system: 3,
  admin: 2,
  member: 1,
};

export const ROLE_LABEL: Record<Role, string> = {
  system: "System",
  admin: "Admin",
  member: "Member",
};

/** 後台管理頁（醫師管理以外）所需的最低層級 */
export const ADMIN_UP: Role[] = ["system", "admin"];
export const ALL_ROLES: Role[] = ["system", "admin", "member"];

/** 下層身分不能看到上層身分：只能看到同層與下層 */
export function canSee(actor: Role | null, target: Role): boolean {
  return !!actor && ROLE_RANK[target] <= ROLE_RANK[actor];
}

/** system 可管理全部；admin 只能管理比自己低的身分 */
export function canManage(actor: Role | null, target: Role): boolean {
  if (!actor) return false;
  if (actor === "system") return true;
  return ROLE_RANK[target] < ROLE_RANK[actor];
}

/** 可指派 / 建立的角色清單 */
export function assignableRoles(actor: Role | null): Role[] {
  if (actor === "system") return ["system", "admin", "member"];
  if (actor === "admin") return ["member"];
  return [];
}
