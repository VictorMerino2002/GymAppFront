export type NotificationPermissionState =
  "granted" | "denied" | "default" | "unsupported"

export type RestReminder = {
  at: number
  title: string
  body: string
  url: string
}

export interface RestNotifier {
  permission(): NotificationPermissionState
  requestPermission(): Promise<NotificationPermissionState>
  schedule(reminder: RestReminder): () => void
}
