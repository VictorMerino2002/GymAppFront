import { Play } from "lucide-react"
import { Link } from "react-router"
import type { SessionCardData } from "./script"
import styles from "./style.module.css"

export function SessionCard({ card }: { card: SessionCardData }) {
  return (
    <article className={styles.card}>
      <div className={styles.info}>
        <h3 className={styles.name}>{card.name}</h3>
        <span className={styles.summary}>{card.summary}</span>
        <span className={styles.author}>{card.author}</span>
      </div>
      {card.muscles.length > 0 && (
        <ul className={styles.muscles}>
          {card.muscles.map((muscle) => (
            <li key={muscle.id} className={styles.muscle}>
              {muscle.label}
            </li>
          ))}
        </ul>
      )}
      <Link to={card.startTo} className={styles.start}>
        <Play aria-hidden="true" />
        {card.startLabel}
      </Link>
    </article>
  )
}
