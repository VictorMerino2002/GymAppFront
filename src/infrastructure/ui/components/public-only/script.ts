import { useLocation } from "react-router"
import { useSession } from "@/infrastructure/ui/hooks/use-session"

type RedirectState = { from?: string } | null

export function usePublicOnly() {
  const { isAuthenticated } = useSession()
  const location = useLocation()
  const destination = (location.state as RedirectState)?.from ?? "/"
  return { isAuthenticated, destination }
}
