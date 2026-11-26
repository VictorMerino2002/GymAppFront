import { useTranslation } from "react-i18next"
import { LANGUAGES } from "@/infrastructure/ui/i18n/languages"

export function useLanguageSwitcher() {
  const { t, i18n } = useTranslation()

  const options = LANGUAGES.map((language) => ({
    ...language,
    selected: language.id === i18n.resolvedLanguage,
    select: () => {
      void i18n.changeLanguage(language.id)
    },
  }))

  return { label: t("profile.language"), options }
}
