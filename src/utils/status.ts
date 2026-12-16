export type TagType = "default" | "success" | "warning" | "error" | "info";

export interface StatusMeta {
  label: string;
  type: TagType;
}

export const DOCTOR_STATUS: Record<string, StatusMeta> = {
  published: { label: "已上架", type: "success" },
  draft: { label: "草稿", type: "default" },
  hidden: { label: "隱藏", type: "default" },
};

export const toOptions = (map: Record<string, StatusMeta>) =>
  Object.entries(map).map(([value, m]) => ({ label: m.label, value }));

export const REVIEW_STATUS: Record<string, StatusMeta> = {
  pending: { label: "待審", type: "warning" },
  approved: { label: "已核准", type: "success" },
  rejected: { label: "已退回", type: "error" },
};

export const ACTIVE_STATUS: Record<string, StatusMeta> = {
  true: { label: "啟用", type: "success" },
  false: { label: "停用", type: "default" },
};
