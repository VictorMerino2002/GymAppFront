import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import type { ShareContent, ShareResult } from "@/application/ports/sharer"

const FEEDBACK_MS = 2500

type Status = "idle" | "copied" | "failed"

export type ShareButtonProps = {
  content: ShareContent
  share: (content: ShareContent) => Promise<ShareResult>
}

export function useShareButton({ content, share }: ShareButtonProps) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<Status>("idle")

  useEffect(() => {
    if (status === "idle") {
      return
    }
    const timer = setTimeout(() => setStatus("idle"), FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [status])

  const onClick = () => {
    share(content)
      .then((result) => setStatus(result === "copied" ? "copied" : "idle"))
      .catch(() => setStatus("failed"))
  }

  const feedback =
    status === "copied"
      ? t("share.copied")
      : status === "failed"
        ? t("share.failed")
        : null

  return {
    onClick,
    label: t("share.label"),
    ariaLabel: t("share.ariaLabel", { name: content.title }),
    feedback,
    failed: status === "failed",
  }
}
