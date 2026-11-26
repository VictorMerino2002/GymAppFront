import { useLanguageSwitcher } from "./script"
import styles from "./style.module.css"

export function LanguageSwitcher() {
  const { label, options } = useLanguageSwitcher()
  return (
    <div role="radiogroup" aria-label={label} className={styles.root}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          lang={option.id}
          aria-checked={option.selected}
          className={styles.option}
          onClick={option.select}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
