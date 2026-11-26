import { useTranslation } from "react-i18next"
import {
  THEMES,
  useTheme,
} from "@/infrastructure/ui/components/theme-provider/script"

export function useThemeSwitcher() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()

  const options = THEMES.map((id) => ({
    id,
    label: t(`themes.${id}`),
    selected: id === theme,
    select: () => setTheme(id),
  }))

  return { label: t("profile.theme"), options }
}
