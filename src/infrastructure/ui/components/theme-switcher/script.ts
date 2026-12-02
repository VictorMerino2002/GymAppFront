import { flushSync } from "react-dom"
import { useTranslation } from "react-i18next"
import {
  THEMES,
  useTheme,
  type ThemeId,
} from "@/infrastructure/ui/components/theme-provider/script"

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function withTransition(apply: () => void) {
  if (!document.startViewTransition || prefersReducedMotion()) {
    apply()
    return
  }
  document.startViewTransition(() => flushSync(apply))
}

export function useThemeSwitcher() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()

  const change = (id: ThemeId) => {
    if (id !== theme) {
      withTransition(() => setTheme(id))
    }
  }

  const options = THEMES.map((id) => ({
    id,
    label: t(`themes.${id}`),
    selected: id === theme,
    select: () => change(id),
  }))

  return { label: t("profile.theme"), options }
}
