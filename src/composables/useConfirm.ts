import { useDialog, useMessage } from "naive-ui";

interface ConfirmOptions {
  title: string;
  content: string;
  positiveText?: string;
  negativeText?: string;
  /** 確認後執行的動作 */
  onConfirm: () => Promise<void> | void;
  successMessage?: string;
  errorMessage?: string;
}

type Level = "info" | "warning" | "error";

/** 統一的確認對話框：確認後執行動作，並顯示成功/失敗訊息 */
export function useConfirm() {
  const dialog = useDialog();
  const message = useMessage();

  function open(level: Level, opts: ConfirmOptions) {
    dialog[level]({
      title: opts.title,
      content: opts.content,
      positiveText: opts.positiveText ?? "確認",
      negativeText: opts.negativeText ?? "取消",
      onPositiveClick: async () => {
        try {
          await opts.onConfirm();
          if (opts.successMessage) message.success(opts.successMessage);
        } catch (err) {
          message.error(opts.errorMessage ?? "操作失敗");
          console.error(err);
        }
      },
    });
  }

  return {
    confirmInfo: (opts: ConfirmOptions) => open("info", opts),
    confirmWarning: (opts: ConfirmOptions) => open("warning", opts),
    /** 刪除類操作 */
    confirmDelete: (opts: ConfirmOptions) =>
      open("warning", {
        positiveText: "刪除",
        errorMessage: "刪除失敗",
        ...opts,
      }),
  };
}
