import { Navigate } from "react-router"
import { useLegacyRedirect } from "./script"

export function LegacyRedirect() {
  const { to } = useLegacyRedirect()
  return <Navigate to={to} replace />
}
