import { createI18n } from "vue-i18n";
import type { Language } from "@/types";
import zh from "./messages/zh.json";
import en from "./messages/en.json";

const saved = localStorage.getItem("language");
export const initialLanguage: Language = saved === "zh" ? "zh" : "en";

/** 唯一的語系來源：locale 與 useLanguageStore 同步 */
const i18n = createI18n({
  legacy: false,
  locale: initialLanguage,
  fallbackLocale: "en",
  messages: { zh, en },
});

export default i18n;
