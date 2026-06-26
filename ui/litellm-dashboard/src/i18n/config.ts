import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import common_en from "./en/common.json";
import common_zh from "./zh-CN/common.json";
import vk_en from "./en/virtualKeys.json";
import vk_zh from "./zh-CN/virtualKeys.json";

export const SUPPORTED_LANGUAGES = ["zh-CN", "en"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = "zh-CN";
export const LANGUAGE_STORAGE_KEY = "lang";

void i18n.use(initReactI18next).init({
  resources: {
    en: { common: common_en, virtualKeys: vk_en },
    "zh-CN": { common: common_zh, virtualKeys: vk_zh },
  },
  lng: DEFAULT_LANGUAGE,
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "virtualKeys"],
  interpolation: { escapeValue: false },
  returnEmptyString: false,
});

export default i18n;
