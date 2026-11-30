import { Minus, Plus } from "lucide-react"
import type { NumberStepperData } from "./script"
import styles from "./style.module.css"

export function NumberStepper({ data }: { data: NumberStepperData }) {
  return (
    <div
      role="group"
      aria-labelledby={`${data.id}-label`}
      className={styles.root}
    >
      <span id={`${data.id}-label`} className={styles.label}>
        {data.label}
      </span>
      <div className={styles.controls}>
        <button
          type="button"
          aria-label={data.decreaseLabel}
          disabled={!data.canDecrease}
          className={styles.button}
          onClick={data.decrease}
        >
          <Minus aria-hidden="true" />
        </button>
        <output aria-live="polite" className={styles.value}>
          {data.value}
        </output>
        <button
          type="button"
          aria-label={data.increaseLabel}
          disabled={!data.canIncrease}
          className={styles.button}
          onClick={data.increase}
        >
          <Plus aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
