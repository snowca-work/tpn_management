const toOpts = (values: readonly string[]) =>
  values.map((v) => ({ label: v, value: v }));

/** 自訂欄位型別 */
export const FIELD_TYPES = [
  "text",
  "textarea",
  "url",
  "boolean",
  "select",
  "multiselect",
  "radio",
] as const;
export const fieldTypeOptions = toOpts(FIELD_TYPES);

/** 帶選項的欄位型別 */
export const OPTION_FIELD_TYPES: readonly string[] = [
  "select",
  "multiselect",
  "radio",
];

/** 自訂欄位分區 */
export const FIELD_SECTIONS = ["basic", "practice", "region"] as const;
export const fieldSectionOptions = toOpts(FIELD_SECTIONS);
