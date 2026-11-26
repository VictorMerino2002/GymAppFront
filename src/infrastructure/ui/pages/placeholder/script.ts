import { useTranslation } from "react-i18next"

export type PlaceholderTitleKey =
  | "nav.training"
  | "nav.exercises"
  | "nav.exercise"
  | "nav.routines"
  | "nav.social"

export function usePlaceholderPage(titleKey: PlaceholderTitleKey) {
  const { t } = useTranslation()
  return {
    title: t(titleKey),
    text: t("placeholder.text"),
  }
}
