import { useSyncExternalStore } from "react"
import {
  canInstall,
  promptInstall,
  subscribeInstallPrompt,
} from "@/infrastructure/ui/lib/pwa"

export function useInstallPrompt() {
  const available = useSyncExternalStore(subscribeInstallPrompt, canInstall)
  return {
    available,
    install: () => {
      void promptInstall()
    },
  }
}
