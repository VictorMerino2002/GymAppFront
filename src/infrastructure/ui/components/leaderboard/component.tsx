import { Link } from "react-router"
import { Avatar } from "@/infrastructure/ui/components/avatar/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useLeaderboard, type LeaderboardProps } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function Leaderboard(props: LeaderboardProps) {
  const { rows, isPending, isError, hasFriends, retry, text } =
    useLeaderboard(props)

  return (
    <div className={styles.root}>
      {isPending && <Skeleton variant="list" label={text.loading} />}
      {isError && (
        <div role="alert" className={styles.status}>
          {text.loadError}
          <Button variant="outline" onClick={retry}>
            {text.retry}
          </Button>
        </div>
      )}
      {rows.length > 0 && (
        <ol className={styles.list}>
          {rows.map((row) => (
            <li
              key={row.id}
              data-me={row.isMe || undefined}
              className={styles.row}
            >
              <span data-medal={row.medal ?? undefined} className={styles.rank}>
                {row.rank}
              </span>
              <Link to={row.to} className={styles.user}>
                <span className={styles.avatar}>
                  <Avatar data={row.avatar} />
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{row.name}</span>
                  <span className={styles.meta}>
                    {row.level}
                    {row.streak && (
                      <span className={styles.streak}> · {row.streak}</span>
                    )}
                  </span>
                </span>
              </Link>
              <span className={styles.xp}>{row.xp}</span>
            </li>
          ))}
        </ol>
      )}
      {!isPending && !isError && !hasFriends && (
        <p className={styles.alone}>{text.alone}</p>
      )}
    </div>
  )
}
