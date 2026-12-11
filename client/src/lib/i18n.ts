import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../locales/en.json";
import ja from "../locales/ja.json";
import ne from "../locales/ne.json";
import zh from "../locales/zh.json";
import ko from "../locales/ko.json";
export const supportedLanguages = [
  { id: "en", label: "🇬🇧 English" },
  { id: "ja", label: "🇯🇵 日本語" },
  { id: "ne", label: "🇳🇵 नेपाली" },
  { id: "zh", label: "🇨🇳 简体中文" },
  { id: "ko", label: "🇰🇷 한국어" },
];
const saved = localStorage.getItem("tabenavi-language") || "en";
i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ja: { translation: ja },
      ne: { translation: ne },
      zh: { translation: zh },
      ko: { translation: ko },
    },
    lng: supportedLanguages.some(l => l.id === saved) ? saved : "en",
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });
i18n.on("languageChanged", language => {
  document.documentElement.lang = language;
  localStorage.setItem("tabenavi-language", language);
});
export function money(value: number, language = i18n.language) {
  return new Intl.NumberFormat(language, {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(value);
}
export function localDate(date: string, language = i18n.language) {
  return new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
    timeZone: "Asia/Tokyo",
  }).format(new Date(date + "T12:00:00+09:00"));
}
export type Locale = "en" | "ja" | "ne" | "zh" | "ko";
export default i18n;
