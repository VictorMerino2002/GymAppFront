import { Dumbbell } from "lucide-react"
import { usePageLoading } from "./script"
import styles from "./style.module.css"

export function PageLoading() {
  const { label } = usePageLoading()
  return (
    <div role="status" className={styles.root}>
      <span className={styles.logo}>
        <Dumbbell aria-hidden="true" />
      </span>
      <span className="sr-only">{label}</span>
    </div>
  )
}
