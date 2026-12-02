import { ChevronLeft, Pencil, Play } from "lucide-react"
import { Link } from "react-router"
import { FavoriteButton } from "@/infrastructure/ui/components/favorite-button/component"
import { ShareButton } from "@/infrastructure/ui/components/share-button/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useSessionDetailPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function SessionDetailPage() {
  const {
    detail,
    shareLink,
    exerciseLinkState,
    goBack,
    isPending,
    isError,
    canRetry,
    retry,
    text,
  } = useSessionDetailPage()

  return (
    <div className={styles.page}>
      <Link to="/train" className={styles.back} onClick={goBack}>
        <ChevronLeft aria-hidden="true" />
        {text.back}
      </Link>

      {isPending && <Skeleton variant="detail" label={text.loading} />}

      {isError && (
        <div role="alert" className={styles.status}>
          {text.loadError}
          {canRetry && (
            <Button variant="outline" onClick={retry}>
              {text.retry}
            </Button>
          )}
        </div>
      )}

      {detail && (
        <>
          <header className={styles.header}>
            <div className={styles.headerTop}>
              <h1 className={styles.title}>{detail.name}</h1>
              <div className={styles.headerActions}>
                <ShareButton content={detail.share} share={shareLink} />
                {detail.edit && (
                  <Link
                    to={detail.edit.to}
                    aria-label={detail.edit.ariaLabel}
                    className={styles.edit}
                  >
                    <Pencil aria-hidden="true" />
                    {detail.edit.label}
                  </Link>
                )}
                <FavoriteButton data={detail.favorite} />
              </div>
            </div>
            <ul className={styles.meta}>
              {detail.meta.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {detail.muscles.length > 0 && (
              <ul className={styles.muscles}>
                {detail.muscles.map((muscle) => (
                  <li key={muscle.id} className={styles.muscle}>
                    {muscle.label}
                  </li>
                ))}
              </ul>
            )}
            {detail.canStart && (
              <Link to={detail.startTo} className={styles.start}>
                <Play aria-hidden="true" />
                {text.start}
              </Link>
            )}
          </header>

          <section aria-labelledby="session-exercises" className={styles.card}>
            <h2 id="session-exercises" className={styles.sectionTitle}>
              {text.exercisesTitle}
            </h2>
            {detail.exercises.length === 0 ? (
              <p className={styles.status}>{text.empty}</p>
            ) : (
              <ol className={styles.exercises}>
                {detail.exercises.map((exercise) => (
                  <li key={exercise.id} className={styles.exercise}>
                    <span aria-hidden="true" className={styles.number}>
                      {exercise.number}
                    </span>
                    <Link
                      to={exercise.to}
                      state={exerciseLinkState}
                      lang="en"
                      className={styles.exerciseName}
                    >
                      {exercise.name}
                    </Link>
                    <span className={styles.exerciseTarget}>
                      {exercise.target}
                      <span className={styles.exerciseRest}>
                        {exercise.rest}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </div>
  )
}
