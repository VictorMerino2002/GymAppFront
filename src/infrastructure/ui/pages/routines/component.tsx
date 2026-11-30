import { Plus } from "lucide-react"
import { Link } from "react-router"
import { RoutineCard } from "@/infrastructure/ui/components/routine-card/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useRoutinesPage } from "./script"
import styles from "./style.module.css"

export function RoutinesPage() {
  const {
    text,
    tabs,
    cards,
    isPending,
    isError,
    isEmpty,
    hasMore,
    isLoadingMore,
    loadMore,
    retry,
  } = useRoutinesPage()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h1 className={styles.title}>{text.title}</h1>
          <p className={styles.subtitle}>{text.subtitle}</p>
        </div>
        <Link to="/rutinas/nueva" className={styles.create}>
          <Plus aria-hidden="true" />
          {text.create}
        </Link>
      </header>

      <div role="tablist" aria-label={text.tabsLabel} className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.selected}
            className={styles.tab}
            onClick={tab.select}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isPending && (
        <p role="status" className={styles.status}>
          {text.loading}
        </p>
      )}

      {isError && (
        <div role="alert" className={styles.status}>
          {text.loadError}
          <Button variant="outline" onClick={retry}>
            {text.retry}
          </Button>
        </div>
      )}

      {isEmpty && <p className={styles.status}>{text.empty}</p>}

      {cards.length > 0 && (
        <ul className={styles.grid}>
          {cards.map((card) => (
            <li key={card.id} className={styles.item}>
              <RoutineCard card={card} />
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <div className={styles.more}>
          <Button
            variant="outline"
            disabled={isLoadingMore}
            className={styles.moreButton}
            onClick={loadMore}
          >
            {text.loadMore}
          </Button>
        </div>
      )}
    </div>
  )
}
