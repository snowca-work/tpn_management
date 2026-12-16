export type TagType = "default" | "success" | "warning" | "error" | "info";

export interface StatusMeta {
  /** vue-i18n key */
  labelKey: string;
  type: TagType;
}

export const DOCTOR_STATUS: Record<string, StatusMeta> = {
  published: { labelKey: "status.published", type: "success" },
  draft: { labelKey: "status.draft", type: "default" },
  hidden: { labelKey: "status.hidden", type: "default" },
};

export const REVIEW_STATUS: Record<string, StatusMeta> = {
  pending: { labelKey: "status.pending", type: "warning" },
  approved: { labelKey: "status.approved", type: "success" },
  rejected: { labelKey: "status.rejected", type: "error" },
};

export const ACTIVE_STATUS: Record<string, StatusMeta> = {
  true: { labelKey: "status.active", type: "success" },
  false: { labelKey: "status.inactive", type: "default" },
};

/** 轉成下拉選項；label 於呼叫時依目前語系翻譯 */
export const toOptions = (
  map: Record<string, StatusMeta>,
  t: (key: string) => string,
) => Object.entries(map).map(([value, m]) => ({ label: t(m.labelKey), value }));
