import { useExample } from "./script"
import styles from "./style.module.css"

export function Example() {
  const { example, sayHello } = useExample()
  return (
    <button type="button" className={styles.button} onClick={sayHello}>
      {example}
    </button>
  )
}
