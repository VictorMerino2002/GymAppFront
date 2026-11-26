import { useSyncExternalStore } from "react"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"

export function useSession() {
  const tokens = useSyncExternalStore(
    dependencies.tokenStorage.subscribe,
    dependencies.tokenStorage.get
  )
  return { isAuthenticated: tokens !== null }
}
