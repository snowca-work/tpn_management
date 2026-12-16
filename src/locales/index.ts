import { createI18n } from "vue-i18n";import { createI18n } from "vue-i18n";

import type { Language } from "@/types";import zhTW from "./zh-TW.json";

import zh from "./zh-TW.json";import en from "./en.json";

import en from "./en.json";

export default createI18n({

const saved = localStorage.getItem("language");  legacy: false,

export const initialLanguage: Language = saved === "zh" ? "zh" : "en";  locale: "zh-TW",

  fallbackLocale: "en",

/** 唯一的語系來源：locale 與 useLanguageStore 同步 */  messages: { "zh-TW": zhTW, en },

const i18n = createI18n({});

  legacy: false,
  locale: initialLanguage,
  fallbackLocale: "en",
  messages: { zh, en },
});

export default i18n;
