import { Check, ChevronLeft, Trophy, UserPlus } from "lucide-react"
import { Link, Navigate } from "react-router"
import { Avatar } from "@/infrastructure/ui/components/avatar/component"
import { RecordsTable } from "@/infrastructure/ui/components/records-table/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useUserProfilePage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function UserProfilePage() {
  const {
    isMe,
    isPending,
    isError,
    canRetry,
    retry,
    hero,
    stats,
    friendship,
    records,
    text,
  } = useUserProfilePage()

  if (isMe) {
    return <Navigate to="/profile" replace />
  }

  return (
    <div className={styles.page}>
      <Link to="/social" className={styles.back}>
        <ChevronLeft aria-hidden="true" />
        {text.back}
      </Link>

      {isPending && <Skeleton variant="page" label={text.loading} />}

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

      {hero && (
        <>
          <section className={styles.hero}>
            <span className={styles.picture}>
              <Avatar data={hero.avatar} />
            </span>
            <div className={styles.identity}>
              <h1 className={styles.username}>{hero.username}</h1>
              <span className={styles.level}>
                {hero.level} · {hero.xp}
              </span>
            </div>

            <div className={styles.friendship}>
              {friendship.state === "none" && (
                <Button
                  disabled={friendship.busy}
                  className={styles.primary}
                  onClick={friendship.send}
                >
                  <UserPlus aria-hidden="true" />
                  {text.add}
                </Button>
              )}
              {friendship.state === "outgoing" && (
                <>
                  <span className={styles.state}>{text.sent}</span>
                  <Button
                    variant="ghost"
                    disabled={friendship.busy}
                    className={styles.secondary}
                    onClick={friendship.remove}
                  >
                    {text.cancel}
                  </Button>
                </>
              )}
              {friendship.state === "incoming" && (
                <>
                  <span className={styles.state}>{text.incoming}</span>
                  <Button
                    disabled={friendship.busy}
                    className={styles.primary}
                    onClick={friendship.accept}
                  >
                    {text.accept}
                  </Button>
                  <Button
                    variant="ghost"
                    disabled={friendship.busy}
                    className={styles.secondary}
                    onClick={friendship.remove}
                  >
                    {text.reject}
                  </Button>
                </>
              )}
              {friendship.state === "friends" &&
                (friendship.confirmingRemove ? (
                  <div role="group" className={styles.confirm}>
                    <span className={styles.state}>{text.removeConfirm}</span>
                    <Button
                      variant="destructive"
                      disabled={friendship.busy}
                      className={styles.secondary}
                      onClick={friendship.remove}
                    >
                      {text.removeYes}
                    </Button>
                    <Button
                      variant="ghost"
                      className={styles.secondary}
                      onClick={friendship.cancelRemove}
                    >
                      {text.keep}
                    </Button>
                  </div>
                ) : (
                  <>
                    <span className={styles.friends}>
                      <Check aria-hidden="true" />
                      {text.friends}
                    </span>
                    <Button
                      variant="ghost"
                      disabled={friendship.busy}
                      className={styles.secondary}
                      onClick={friendship.askRemove}
                    >
                      {text.remove}
                    </Button>
                  </>
                ))}
              {friendship.error && (
                <p role="alert" className={styles.error}>
                  {friendship.error}
                </p>
              )}
            </div>
          </section>

          <section aria-label={text.statsLabel} className={styles.stats}>
            {stats.map((item) => (
              <div key={item.id} className={styles.stat}>
                <span className={styles.statLabel}>{item.label}</span>
                <span
                  data-accent={item.accent || undefined}
                  className={styles.statValue}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </section>

          <section aria-labelledby="user-records" className={styles.records}>
            <div className={styles.recordsHeader}>
              <Trophy aria-hidden="true" className={styles.trophy} />
              <h2 id="user-records" className={styles.sectionTitle}>
                {text.recordsTitle}
              </h2>
            </div>
            {records ? (
              <RecordsTable records={records} />
            ) : (
              <p className={styles.hidden}>{text.recordsHidden}</p>
            )}
          </section>
        </>
      )}
    </div>
  )
}
