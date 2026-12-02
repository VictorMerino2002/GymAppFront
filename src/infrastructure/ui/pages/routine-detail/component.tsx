import { CalendarCheck, ChevronLeft, Pencil, Play } from "lucide-react"
import { Link } from "react-router"
import { FavoriteButton } from "@/infrastructure/ui/components/favorite-button/component"
import { ShareButton } from "@/infrastructure/ui/components/share-button/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useRoutineDetailPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function RoutineDetailPage() {
  const { text, detail, shareRoutine, isPending, isError, canRetry, retry } =
    useRoutineDetailPage()

  return (
    <div className={styles.page}>
      <Link to="/routines" className={styles.back}>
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
              <span data-level={detail.level.id} className={styles.level}>
                {detail.level.label}
              </span>
              <div className={styles.headerActions}>
                <ShareButton content={detail.share} share={shareRoutine} />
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

          {detail.follow.isActive ? (
            <section
              aria-labelledby="routine-follow"
              className={styles.follow}
              data-active
            >
              <div className={styles.followInfo}>
                <h2 id="routine-follow" className={styles.followTitle}>
                  {detail.follow.title}
                </h2>
                <span className={styles.followDetail}>
                  {detail.follow.detail}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={detail.follow.progressLabel}
                aria-valuenow={detail.follow.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className={styles.followProgress}
              >
                <div
                  className={styles.followProgressFill}
                  style={{ width: `${detail.follow.progress}%` }}
                />
              </div>
              <div className={styles.followActions}>
                {detail.follow.start && (
                  <Link
                    to={detail.follow.start.to}
                    className={styles.followStart}
                  >
                    <Play aria-hidden="true" />
                    {detail.follow.start.label}
                  </Link>
                )}
                <Button
                  variant="ghost"
                  disabled={detail.follow.isChanging}
                  className={styles.followStop}
                  onClick={detail.follow.stop}
                >
                  {detail.follow.stopLabel}
                </Button>
              </div>
              {detail.follow.error && (
                <p role="alert" className={styles.followError}>
                  {detail.follow.error}
                </p>
              )}
            </section>
          ) : (
            <section className={styles.follow}>
              <p className={styles.followHint}>{detail.follow.hint}</p>
              <Button
                disabled={!detail.follow.canFollow || detail.follow.isChanging}
                className={styles.followButton}
                onClick={detail.follow.follow}
              >
                <CalendarCheck aria-hidden="true" />
                {detail.follow.followLabel}
              </Button>
              {detail.follow.error && (
                <p role="alert" className={styles.followError}>
                  {detail.follow.error}
                </p>
              )}
            </section>
          )}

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
                  <li
                    key={session.id}
                    data-next={session.isNext || undefined}
                    className={styles.session}
                  >
                    <div className={styles.sessionTop}>
                      <div className={styles.sessionHeading}>
                        {session.isNext && (
                          <span className={styles.nextBadge}>
                            {session.nextLabel}
                          </span>
                        )}
                        <h3 className={styles.sessionName}>
                          {session.isLinkable ? (
                            <Link
                              to={session.to}
                              className={styles.sessionLink}
                            >
                              {session.name}
                            </Link>
                          ) : (
                            session.name
                          )}
                        </h3>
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
