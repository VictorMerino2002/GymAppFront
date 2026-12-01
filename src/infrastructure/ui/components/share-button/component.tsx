import { Share2 } from "lucide-react"
import { useShareButton, type ShareButtonProps } from "./script"
import styles from "./style.module.css"

export function ShareButton(props: ShareButtonProps) {
  const { onClick, label, ariaLabel, feedback, failed } = useShareButton(props)

  return (
    <span className={styles.root}>
      <button
        type="button"
        aria-label={ariaLabel}
        className={styles.button}
        onClick={onClick}
      >
        <Share2 aria-hidden="true" />
        <span className={styles.label}>{label}</span>
      </button>
      <span
        role="status"
        data-failed={failed || undefined}
        className={styles.feedback}
      >
        {feedback}
      </span>
    </span>
  )
}
