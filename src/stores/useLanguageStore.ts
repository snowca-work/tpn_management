import { ref } from "vue";
import { defineStore } from "pinia";
import type { Language } from "@/types";

export type { Language };

interface LanguageLabel {
  en: string;
  zh: string;
}

export const useLanguageStore = defineStore("language", () => {
  const language = ref<Language>(
    (localStorage.getItem("language") as Language) || "en",
  );

  function setLanguage(lang: Language) {
    language.value = lang;
    localStorage.setItem("language", lang);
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
