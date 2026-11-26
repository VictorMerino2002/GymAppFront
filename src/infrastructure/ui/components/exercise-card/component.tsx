import { Dumbbell } from "lucide-react"
import { Link } from "react-router"
import type { ExerciseCardData } from "./script"
import styles from "./style.module.css"

export function ExerciseCard({ card }: { card: ExerciseCardData }) {
  return (
    <Link to={card.to} state={card.linkState} className={styles.card}>
      <div className={styles.media}>
        {card.imageUrl ? (
          <img
            src={card.imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className={styles.image}
          />
        ) : (
          <Dumbbell aria-hidden="true" className={styles.icon} />
        )}
        <span className={styles.badge}>{card.category}</span>
      </div>
      <div className={styles.body}>
        <span className={styles.name}>{card.name}</span>
        <span className={styles.summary}>{card.summary}</span>
      </div>
    </Link>
  )
}
