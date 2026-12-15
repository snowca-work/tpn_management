import type { CustomFieldDefinition } from "@/types";
import { getUSAStateOptions, getTaiwanCountyOptions } from "@/api/admin.api";
import type { Language } from "@/stores/useLanguageStore";

export interface SelectOption {
  label: string;
  value: string;
}

/**
 * 根據欄位定義和當前語言獲取選項
 * - 如果有靜態 options，直接使用（支援字符串或物件形式）
 * - 如果有 optionsSource，從對應的動態源獲取
 */
export async function getFieldOptions(
  field: CustomFieldDefinition,
  language: Language = "en",
): Promise<SelectOption[]> {
  // 優先使用靜態 options
  if (field.options && field.options.length > 0) {
    return field.options.map((opt) => {
      // 支援物件格式 {label, value}
      if (typeof opt === "object" && opt !== null) {
        return opt as SelectOption;
      }
      // 字符串格式，label 和 value 相同
      return { label: String(opt), value: String(opt) };
    });
  }

  // 然後根據 optionsSource 獲取動態選項
  if (field.optionsSource === "usa_states") {
    return getUSAStateOptions(language);
  }
  if (field.optionsSource === "taiwan_counties") {
    return getTaiwanCountyOptions(language);
  }

  return [];
}

/**
 * 同步版本 - 用於需要同步返回結果的場景
 * （此版本假設動態源已預加載）
 */
export function getFieldOptionsSync(
  field: CustomFieldDefinition,
  language: Language = "en",
): SelectOption[] {
  // 優先使用靜態 options
  if (field.options && field.options.length > 0) {
    return field.options.map((opt) => {
      // 支援物件格式 {label, value}
      if (typeof opt === "object" && opt !== null) {
        return opt as SelectOption;
      }
      // 字符串格式，label 和 value 相同
      return { label: String(opt), value: String(opt) };
    });
  }

  // 然後根據 optionsSource 獲取動態選項
  if (field.optionsSource === "usa_states") {
    return getUSAStateOptions(language);
  }
  if (field.optionsSource === "taiwan_counties") {
    return getTaiwanCountyOptions(language);
  }

  return [];
}
