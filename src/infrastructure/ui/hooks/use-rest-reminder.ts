import { useEffect, useState } from "react"
import type { NotificationPermissionState } from "@/application/ports/rest_notifier"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"

type RestReminderOptions = {
  endsAt: number | null
  title: string
  body: string
  url: string
}

export function useRestReminder({
  endsAt,
  title,
  body,
  url,
}: RestReminderOptions) {
  const notifier = dependencies.restNotifier
  const [permission, setPermission] = useState<NotificationPermissionState>(
    () => notifier.permission()
  )

  useEffect(() => {
    if (endsAt === null) {
      return
    }
    return notifier.schedule({ at: endsAt, title, body, url })
  }, [notifier, endsAt, title, body, url])

  const enable = () => {
    void notifier.requestPermission().then(setPermission)
  }

  return {
    canAsk: permission === "default",
    enable,
  }
}
