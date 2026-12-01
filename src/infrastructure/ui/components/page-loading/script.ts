import { useTranslation } from "react-i18next"

export function usePageLoading() {
  const { t } = useTranslation()
  return { label: t("common.loading") }
}
