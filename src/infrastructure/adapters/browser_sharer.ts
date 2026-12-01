import type {
  ShareContent,
  ShareResult,
  Sharer,
} from "@/application/ports/sharer"

function canUseNativeShare(content: ShareContent): boolean {
  if (typeof navigator.share !== "function") {
    return false
  }
  return typeof navigator.canShare !== "function" || navigator.canShare(content)
}

export class BrowserSharer implements Sharer {
  async share(content: ShareContent): Promise<ShareResult> {
    if (canUseNativeShare(content)) {
      try {
        await navigator.share(content)
        return "shared"
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return "cancelled"
        }
      }
    }
    await navigator.clipboard.writeText(content.url)
    return "copied"
  }
}
