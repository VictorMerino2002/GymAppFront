import { Pencil, Play } from "lucide-react"
import { Link } from "react-router"
import { FavoriteButton } from "@/infrastructure/ui/components/favorite-button/component"
import type { SessionCardData } from "./script"
import styles from "./style.module.css"

export function SessionCard({ card }: { card: SessionCardData }) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.name}>
          <Link to={card.to} className={styles.nameLink}>
            {card.name}
          </Link>
        </h3>
        <FavoriteButton data={card.favorite} />
      </div>
      <div className={styles.info}>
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
      <div className={styles.actions}>
        <Link to={card.startTo} className={styles.start}>
          <Play aria-hidden="true" />
          {card.startLabel}
        </Link>
        {card.edit && (
          <Link
            to={card.edit.to}
            aria-label={card.edit.ariaLabel}
            className={styles.edit}
          >
            <Pencil aria-hidden="true" />
            {card.edit.label}
          </Link>
        )}
      </div>
    </article>
  )
}
