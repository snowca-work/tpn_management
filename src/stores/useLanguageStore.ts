import { ref } from "vue";
import { defineStore } from "pinia";
import type { Language } from "@/types";
import i18n, { initialLanguage } from "@/locales/i18n";

export type { Language };

interface LanguageLabel {
  en: string;
  zh: string;
}

export const useLanguageStore = defineStore("language", () => {
  const language = ref<Language>(initialLanguage);

  /** 切換語言：同步 vue-i18n locale 與 localStorage */
  function setLanguage(lang: Language) {
    language.value = lang;
    i18n.global.locale.value = lang;
    localStorage.setItem("language", lang);
    document.documentElement.lang = lang === "zh" ? "zh-TW" : "en";
  }

  /** 根據當前語言返回對應標籤 */
  function getLabel(labels: LanguageLabel): string {
    return labels[language.value];
  }

  return {
    language,
    setLanguage,
    getLabel,
  };
});
