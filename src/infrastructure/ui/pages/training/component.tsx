import { Play, Plus } from "lucide-react"
import { Link } from "react-router"
import { SessionCard } from "@/infrastructure/ui/components/session-card/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useTrainingPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function TrainingPage() {
  const {
    text,
    tabs,
    cards,
    resume,
    next,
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
        <Link to="/sessions/new" className={styles.newSession}>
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

      {next && (
        <section aria-labelledby="training-next" className={styles.next}>
          <div className={styles.nextInfo}>
            <Link to={next.routineTo} className={styles.nextEyebrow}>
              {next.eyebrow}
            </Link>
            <h2 id="training-next" className={styles.nextName}>
              {next.name}
            </h2>
            <span className={styles.nextDetail}>
              {next.week}
              {next.summary && ` · ${next.summary}`}
            </span>
            {next.muscles.length > 0 && (
              <ul className={styles.nextMuscles}>
                {next.muscles.map((muscle) => (
                  <li key={muscle.id} className={styles.nextMuscle}>
                    {muscle.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className={styles.nextActions}>
            <Link
              to={next.startTo}
              aria-label={next.startAriaLabel}
              className={styles.nextStart}
            >
              <Play aria-hidden="true" />
              {next.startLabel}
            </Link>
            <Link to={next.detailTo} className={styles.nextLink}>
              {next.detailLabel}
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
