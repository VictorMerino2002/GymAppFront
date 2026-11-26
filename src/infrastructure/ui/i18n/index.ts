import i18n from "i18next"
import LanguageDetector from "i18next-browser-languagedetector"
import { initReactI18next } from "react-i18next"
import { DEFAULT_LANGUAGE, LANGUAGES } from "./languages"
import { en } from "./locales/en"
import { es } from "./locales/es"

function syncDocumentLanguage(language: string) {
  document.documentElement.lang = i18n.resolvedLanguage ?? language
}

i18n.on("languageChanged", syncDocumentLanguage)

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      es: { translation: es },
      en: { translation: en },
    },
    supportedLngs: LANGUAGES.map((language) => language.id),
    fallbackLng: DEFAULT_LANGUAGE,
    nonExplicitSupportedLngs: true,
    load: "languageOnly",
    initAsync: false,
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: "gym.language",
      caches: ["localStorage"],
    },
  })

export { i18n }
