import { useRadiusSwitcher } from "./script"
import styles from "./style.module.css"

export function RadiusSwitcher() {
  const { label, options } = useRadiusSwitcher()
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
            data-radius={option.id}
            className={styles.swatch}
          />
          {option.label}
        </button>
      ))}
    </div>
  )
}
