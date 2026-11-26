import { useLocation } from "react-router"
import { useSession } from "@/infrastructure/ui/hooks/use-session"

export function useRequireAuth() {
  const { isAuthenticated } = useSession()
  const location = useLocation()
  const redirectState = { from: `${location.pathname}${location.search}` }
  return { isAuthenticated, redirectState }
}
