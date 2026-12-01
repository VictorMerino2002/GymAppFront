import { useLocation } from "react-router"
import { translateLegacyPath } from "@/infrastructure/ui/lib/legacy-paths"

export function useLegacyRedirect() {
  const location = useLocation()
  return {
    to: `${translateLegacyPath(location.pathname)}${location.search}${location.hash}`,
  }
}
