import { Play, Plus } from "lucide-react"
import { Link } from "react-router"
import { RoutineCard } from "@/infrastructure/ui/components/routine-card/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useRoutinesPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function RoutinesPage() {
  const {
    text,
    tabs,
    activeBanner,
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
        <Link to="/routines/new" className={styles.create}>
          <Plus aria-hidden="true" />
          {text.create}
        </Link>
      </header>

      {activeBanner && (
        <section aria-labelledby="routines-active" className={styles.active}>
          <div className={styles.activeInfo}>
            <span className={styles.activeStatus}>{activeBanner.status}</span>
            <h2 id="routines-active" className={styles.activeTitle}>
              <span className="sr-only">{activeBanner.label}: </span>
              {activeBanner.title}
            </h2>
            {activeBanner.next && (
              <span className={styles.activeNext}>{activeBanner.next}</span>
            )}
          </div>
          <div aria-hidden="true" className={styles.activeProgress}>
            <div
              className={styles.activeProgressFill}
              style={{ width: `${activeBanner.progress}%` }}
            />
          </div>
          <div className={styles.activeActions}>
            {activeBanner.startTo && (
              <Link to={activeBanner.startTo} className={styles.activeStart}>
                <Play aria-hidden="true" />
                {activeBanner.startLabel}
              </Link>
            )}
            <Link to={activeBanner.viewTo} className={styles.activeView}>
              {activeBanner.viewLabel}
            </Link>
          </div>
        </section>
      )}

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

      {isPending && <Skeleton variant="cards" label={text.loading} />}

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
