import { useThemeSwitcher } from "./script"
import styles from "./style.module.css"

export function ThemeSwitcher() {
  const { label, options } = useThemeSwitcher()
  return (
    <div role="radiogroup" aria-label={label} className={styles.root}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={option.selected}
          className={styles.option}
          onClick={option.select}
        >
          <span
            aria-hidden="true"
            data-theme={option.id}
            className={styles.swatch}
          />
          {option.label}
        </button>
      ))}
    </div>
  )
}
