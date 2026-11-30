import { Plus } from "lucide-react"
import { Link } from "react-router"
import { SessionCard } from "@/infrastructure/ui/components/session-card/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useTrainingPage } from "./script"
import styles from "./style.module.css"

export function TrainingPage() {
  const {
    text,
    tabs,
    cards,
    resume,
    discard,
    isPending,
    isError,
    isEmpty,
    hasMore,
    isLoadingMore,
    loadMore,
    retry,
  } = useTrainingPage()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h1 className={styles.title}>{text.title}</h1>
          <p className={styles.subtitle}>{text.subtitle}</p>
        </div>
        <Link to="/sesiones/nueva" className={styles.newSession}>
          <Plus aria-hidden="true" />
          {text.newSession}
        </Link>
      </header>

      {resume && (
        <section aria-labelledby="training-resume" className={styles.resume}>
          <div className={styles.resumeInfo}>
            <h2 id="training-resume" className={styles.resumeTitle}>
              {text.resumeTitle}
            </h2>
            <span className={styles.resumeName}>{resume.name}</span>
            <span className={styles.resumeDetail}>{resume.detail}</span>
          </div>
          <div className={styles.resumeActions}>
            <Link to={resume.to} className={styles.resumeButton}>
              {text.resume}
            </Link>
            <Button
              variant="ghost"
              className={styles.discardButton}
              onClick={discard}
            >
              {text.discard}
            </Button>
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
              <SessionCard card={card} />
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
