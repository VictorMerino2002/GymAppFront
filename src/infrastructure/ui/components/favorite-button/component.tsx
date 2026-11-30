import { Star } from "lucide-react"
import type { FavoriteButtonData } from "./script"
import styles from "./style.module.css"

export function FavoriteButton({ data }: { data: FavoriteButtonData }) {
  return (
    <button
      type="button"
      aria-pressed={data.pressed}
      aria-label={data.label}
      title={data.label}
      disabled={data.disabled}
      className={styles.button}
      onClick={data.toggle}
    >
      <Star aria-hidden="true" className={styles.icon} />
    </button>
  )
}
