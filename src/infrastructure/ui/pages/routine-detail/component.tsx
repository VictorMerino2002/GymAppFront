import { ChevronLeft, Pencil, Play } from "lucide-react"
import { Link } from "react-router"
import { FavoriteButton } from "@/infrastructure/ui/components/favorite-button/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useRoutineDetailPage } from "./script"
import styles from "./style.module.css"

export function RoutineDetailPage() {
  const { text, detail, isPending, isError, canRetry, retry } =
    useRoutineDetailPage()

  return (
    <div className={styles.page}>
      <Link to="/rutinas" className={styles.back}>
        <ChevronLeft aria-hidden="true" />
        {text.back}
      </Link>

      {isPending && (
        <p role="status" className={styles.status}>
          {text.loading}
        </p>
      )}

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
              <span data-level={detail.level.id} className={styles.level}>
                {detail.level.label}
              </span>
              <div className={styles.headerActions}>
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
            <h1 className={styles.title}>{detail.title}</h1>
            <ul className={styles.meta}>
              {detail.meta.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {detail.description && (
              <p className={styles.description}>{detail.description}</p>
            )}
          </header>

          <section
            aria-labelledby="routine-sessions"
            className={styles.sessions}
          >
            <h2 id="routine-sessions" className={styles.sessionsTitle}>
              {text.sessionsTitle}
            </h2>

            {detail.sessions.length === 0 && (
              <p className={styles.status}>{text.emptySessions}</p>
            )}

            {detail.sessions.length > 0 && (
              <ol className={styles.list}>
                {detail.sessions.map((session) => (
                  <li key={session.id} className={styles.session}>
                    <div className={styles.sessionTop}>
                      <div className={styles.sessionHeading}>
                        <h3 className={styles.sessionName}>{session.name}</h3>
                        {session.count && (
                          <span className={styles.sessionCount}>
                            {session.count}
                          </span>
                        )}
                      </div>
                      <FavoriteButton data={session.favorite} />
                    </div>
                    <p className={styles.sessionSummary}>{session.summary}</p>
                    {session.canStart && (
                      <Link
                        to={session.startTo}
                        aria-label={session.startAriaLabel}
                        className={styles.start}
                      >
                        <Play aria-hidden="true" />
                        {session.startLabel}
                      </Link>
                    )}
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
