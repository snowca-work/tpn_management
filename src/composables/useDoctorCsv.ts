import type { Ref } from "vue";
import dayjs from "dayjs";
import { createDoctor } from "@/api/admin.api";
import { downloadCsv, downloadDoctorTemplate, parseCsv } from "@/utils/csv";
import { useConfirm } from "@/composables/useConfirm";
import type { CustomFieldDefinition, Doctor } from "@/types";

/**
 * CSV 欄位標題。範本與匯入必須使用相同標題，
 * 因此不隨介面語言切換（避免下載與匯入時語言不同而對不上）。
 */
const LABEL_EN = "英文姓名";
const LABEL_CH = "中文姓名";
const LABEL_MAIL = "Email";
const LABEL_MEMBER = "是否為會員";
const LABEL_DESCENT = "華裔背景 (descent)";
const MULTI_SEP = ";";

function optionList(f: CustomFieldDefinition) {
  return (f.options ?? []).map((o) =>
    typeof o === "string" ? { label: o, value: o } : o,
  );
}

function toBool(v: string) {
  return ["true", "是", "1", "yes"].includes(v.trim().toLowerCase());
}

/** 醫師 CSV 匯出、下載範本與匯入 */
export function useDoctorCsv(options: {
  doctors: Ref<Doctor[]>;
  customFields: Ref<CustomFieldDefinition[]>;
  /** 匯入完成後重新載入列表 */
  reload: () => void | Promise<void>;
}) {
  const { doctors, customFields, reload } = options;
  const message = useMessage();
  const { t } = useI18n();
  const { confirmInfo } = useConfirm();
  const importing = ref(false);

  function buildCustomData(row: Record<string, string>) {
    const data: Record<string, unknown> = {};
    for (const f of customFields.value) {
      const raw = (row[f.label] ?? "").trim();
      if (raw === "") continue;
      const opts = optionList(f);
      const toValue = (s: string) =>
        opts.find((o) => o.label === s || o.value === s)?.value ?? s;
      if (f.fieldType === "boolean") data[f.fieldKey] = toBool(raw);
      else if (f.fieldType === "multiselect")
        data[f.fieldKey] = raw
          .split(MULTI_SEP)
          .map((s) => s.trim())
          .filter(Boolean)
          .map(toValue);
      else if (f.fieldType === "select" || f.fieldType === "radio")
        data[f.fieldKey] = toValue(raw);
      else data[f.fieldKey] = raw;
    }
    return data;
  }

  function downloadTemplate() {
    const headers = [
      LABEL_EN,
      LABEL_CH,
      LABEL_MAIL,
      LABEL_MEMBER,
      LABEL_DESCENT,
      ...customFields.value.map((f) => f.label),
    ];
    const example = [
      "John Doe",
      "約翰",
      "john@example.com",
      "true",
      "false",
      ...customFields.value.map((f) => {
        if (f.fieldType === "boolean") return "true";
        if (f.fieldType === "multiselect")
          return optionList(f)
            .slice(0, 2)
            .map((o) => o.label)
            .join(MULTI_SEP);
        if (f.fieldType === "select" || f.fieldType === "radio")
          return optionList(f)[0]?.label ?? "";
        return "";
      }),
    ];
    downloadDoctorTemplate(headers, example);
    message.success(t("csv.templateDone"));
  }

  function exportCsv() {
    downloadCsv(
      `doctors-${dayjs().format("YYYYMMDD")}.csv`,
      doctors.value as unknown as Record<string, unknown>[],
    );
  }

  async function importRows(rows: Record<string, string>[]) {
    let success = 0;
    let fail = 0;
    for (const row of rows) {
      try {
        await createDoctor({
          memberNameEn: row[LABEL_EN].trim(),
          memberNameCh: row[LABEL_CH]?.trim() || null,
          mail: row[LABEL_MAIL].trim(),
          isMember: toBool(row[LABEL_MEMBER] ?? ""),
          descent: toBool(row[LABEL_DESCENT] ?? ""),
          status: "draft",
          customData: buildCustomData(row),
        });
        success++;
      } catch (err) {
        fail++;
        console.error("import row failed:", err);
      }
    }
    message.success(
      fail > 0
        ? t("csv.doneWithFail", { success, fail })
        : t("csv.done", { success }),
    );
    reload();
  }

  async function handleImport(opts: { file: { file: File | null } }) {
    const file = opts.file.file;
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      message.error(t("csv.notCsv"));
      return;
    }

    importing.value = true;
    try {
      const rows = await parseCsv(file);
      if (!rows.length) {
        message.error(t("csv.empty"));
        return;
      }

      const invalid = rows.filter(
        (row) => !row[LABEL_EN]?.trim() || !row[LABEL_MAIL]?.trim(),
      );
      if (invalid.length > 0) {
        message.error(
          t("csv.missingRequired", {
            count: invalid.length,
            fields: `${LABEL_EN}、${LABEL_MAIL}`,
          }),
        );
        return;
      }

      confirmInfo({
        title: t("csv.confirmTitle"),
        content: t("csv.confirmContent", { count: rows.length }),
        positiveText: t("csv.confirmOk"),
        errorMessage: t("csv.error"),
        onConfirm: () => importRows(rows),
      });
    } catch (err) {
      message.error(
        t("csv.parseFailed", {
          message: err instanceof Error ? err.message : t("csv.unknown"),
        }),
      );
    } finally {
      importing.value = false;
    }
  }

  return { importing, downloadTemplate, exportCsv, handleImport };
}
