import { useTranslation } from "react-i18next"
import {
  RADII,
  useTheme,
} from "@/infrastructure/ui/components/theme-provider/script"

export function useRadiusSwitcher() {
  const { t } = useTranslation()
  const { radius, setRadius } = useTheme()

  const options = RADII.map((id) => ({
    id,
    label: t(`radii.${id}`),
    selected: id === radius,
    select: () => setRadius(id),
  }))

  return { label: t("profile.radius"), options }
}
