import { usePlaceholderPage, type PlaceholderTitleKey } from "./script"
import styles from "./style.module.css"

export function PlaceholderPage({
  titleKey,
}: {
  titleKey: PlaceholderTitleKey
}) {
  const { title, text } = usePlaceholderPage(titleKey)
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.text}>{text}</p>
    </div>
  )
}
