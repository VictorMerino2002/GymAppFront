import type {
  NotificationPermissionState,
  RestNotifier,
  RestReminder,
} from "@/application/ports/rest_notifier"

const TAG = "gym-rest"
const ICON = "/icons/icon-192.png"
const VIBRATION = [200, 100, 200]

function isSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window
}

async function show(reminder: RestReminder): Promise<void> {
  const options: NotificationOptions & {
    vibrate?: number[]
    renotify?: boolean
  } = {
    body: reminder.body,
    tag: TAG,
    renotify: true,
    icon: ICON,
    badge: ICON,
    vibrate: VIBRATION,
    data: { url: reminder.url },
  }
  const registration =
    "serviceWorker" in navigator
      ? await navigator.serviceWorker.getRegistration()
      : undefined
  if (registration) {
    await registration.showNotification(reminder.title, options)
    return
  }
  new Notification(reminder.title, options)
}

export class BrowserRestNotifier implements RestNotifier {
  permission(): NotificationPermissionState {
    return isSupported() ? Notification.permission : "unsupported"
  }

  async requestPermission(): Promise<NotificationPermissionState> {
    if (!isSupported()) {
      return "unsupported"
    }
    return Notification.requestPermission()
  }

  schedule(reminder: RestReminder): () => void {
    const delay = Math.max(reminder.at - Date.now(), 0)
    const timer = window.setTimeout(() => {
      if (document.visibilityState === "visible") {
        navigator.vibrate?.(VIBRATION)
        return
      }
      if (this.permission() === "granted") {
        void show(reminder).catch(() => undefined)
      }
    }, delay)
    return () => window.clearTimeout(timer)
  }
}
