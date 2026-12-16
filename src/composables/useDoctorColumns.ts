import { h } from "vue";
import { NButton, NSwitch } from "naive-ui";
import type { DataTableColumns } from "naive-ui";
import dayjs from "dayjs";
import StatusTag from "@/components/StatusTag.vue";
import { useAppStore } from "@/stores/useAppStore";
import { DOCTOR_STATUS } from "@/utils/status";
import type { Doctor } from "@/types";

/** 醫師列表的表格欄位定義 */
export function useDoctorColumns(handlers: {
  onToggle: (row: Doctor, published: boolean) => void;
  onRemove: (row: Doctor) => void;
}) {
  const store = useAppStore();
  const router = useRouter();
  const { t } = useI18n();

  return computed<DataTableColumns<Doctor>>(() => [
    { title: t("doctors.nameEn"), key: "memberNameEn" },
    { title: t("doctors.nameCh"), key: "memberNameCh" },
    { title: t("doctors.email"), key: "mail" },
    {
      title: t("common.status"),
      key: "status",
      render: (r) => h(StatusTag, { value: r.status, map: DOCTOR_STATUS }),
    },
    ...(store.isAdminUp
      ? [
          {
            title: t("doctors.publish"),
            key: "toggle",
            render: (r: Doctor) =>
              h(NSwitch, {
                value: r.status === "published",
                "onUpdate:value": (v: boolean) => handlers.onToggle(r, v),
              }),
          },
        ]
      : []),
    {
      title: t("doctors.updatedAt"),
      key: "updatedAt",
      render: (r) => dayjs(r.updatedAt).format("YYYY-MM-DD HH:mm"),
    },
    {
      title: t("common.actions"),
      key: "actions",
      render: (r) => {
        const editable = store.canEditDoctor(r.id);
        const btns = [
          h(
            NButton,
            { size: "small", onClick: () => router.push(`/doctors/${r.id}`) },
            // member 對他人資料僅能檢視（唯讀）
            () => (editable ? t("common.edit") : t("common.view")),
          ),
        ];
        if (store.isAdminUp) {
          btns.push(
            h(
              NButton,
              {
                size: "small",
                type: "error",
                onClick: () => handlers.onRemove(r),
              },
              () => t("common.delete"),
            ),
          );
        }
        return h("div", { class: "flex gap-2" }, btns);
      },
    },
  ]);
}
