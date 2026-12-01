type InstallPromptEvent = Event & {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

let installPrompt: InstallPromptEvent | null = null
const listeners = new Set<() => void>()

function notify() {
  for (const listener of listeners) {
    listener()
  }
}

export function startPwa(registerWorker: boolean) {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault()
    installPrompt = event as InstallPromptEvent
    notify()
  })

  window.addEventListener("appinstalled", () => {
    installPrompt = null
    notify()
  })

  if (registerWorker && "serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      void navigator.serviceWorker.register("/sw.js").catch(() => undefined)
    })
  }
}

export function subscribeInstallPrompt(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function canInstall(): boolean {
  return installPrompt !== null
}

export async function promptInstall(): Promise<boolean> {
  if (!installPrompt) {
    return false
  }
  const prompt = installPrompt
  installPrompt = null
  notify()
  await prompt.prompt()
  const choice = await prompt.userChoice
  return choice.outcome === "accepted"
}
