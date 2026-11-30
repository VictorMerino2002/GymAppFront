import { Link } from "react-router"
import { FavoriteButton } from "@/infrastructure/ui/components/favorite-button/component"
import type { RoutineCardData } from "./script"
import styles from "./style.module.css"

export function RoutineCard({ card }: { card: RoutineCardData }) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <span data-level={card.level.id} className={styles.level}>
          {card.level.label}
        </span>
        <FavoriteButton data={card.favorite} />
      </div>
      <h2 className={styles.title}>
        <Link to={card.to} className={styles.link}>
          {card.title}
        </Link>
      </h2>
      {card.description && (
        <p className={styles.description}>{card.description}</p>
      )}
      <ul className={styles.meta}>
        {card.meta.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  )
}
