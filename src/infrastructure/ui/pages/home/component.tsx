import { Flame, Play, TrendingUp } from "lucide-react"
import { Link } from "react-router"
import { FeedList } from "@/infrastructure/ui/components/feed-list/component"
import { Leaderboard } from "@/infrastructure/ui/components/leaderboard/component"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useHomePage } from "./script"
import styles from "./style.module.css"

export function HomePage() {
  const {
    text,
    isPending,
    isError,
    retry,
    header,
    level,
    streak,
    today,
    statItems,
    next,
  } = useHomePage()

  if (isPending) {
    return (
      <div className={styles.page}>
        <Skeleton variant="page" label={text.loading} />
      </div>
    )
  }

  if (isError || !header || !level || !streak || !today) {
    return (
      <div className={styles.page}>
        <div role="alert" className={styles.status}>
          {text.loadError}
          <Button variant="outline" onClick={retry}>
            {text.retry}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <span className={styles.date}>{header.date}</span>
          <h1 className={styles.title}>{header.greeting}</h1>
        </div>
        <Link to={header.startTo} className={styles.start}>
          <Play aria-hidden="true" />
          {header.start}
        </Link>
      </header>

      <section aria-label={text.progressLabel} className={styles.progressRow}>
        <div className={styles.levelCard}>
          <div className={styles.levelTop}>
            <div className={styles.levelMain}>
              <span className={styles.levelBadge}>
                <span className={styles.levelBadgeLabel}>{level.badge}</span>
                <span className={styles.levelBadgeValue}>{level.value}</span>
              </span>
              <div className={styles.levelText}>
                <span className={styles.levelXp}>{level.xp}</span>
                <span className={styles.muted}>{level.remaining}</span>
              </div>
            </div>
            <span className={styles.range}>{level.range}</span>
          </div>
          <div
            role="progressbar"
            aria-label={level.progressLabel}
            aria-valuenow={level.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className={styles.bar}
          >
            <div
              className={styles.barFill}
              style={{ width: `${level.progress}%` }}
            />
          </div>
          <ul className={styles.rules}>
            {level.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>

        <div className={styles.card}>
          <span className={styles.streakTitle}>
            <Flame aria-hidden="true" />
            {streak.title}
          </span>
          <span className={styles.bigValue}>{streak.value}</span>
          <span className={styles.muted}>{streak.detail}</span>
        </div>

        <div className={styles.card}>
          <span className={styles.cardLabel}>{today.title}</span>
          <span className={styles.bigValue}>
            {today.value} <span className={styles.cap}>{today.cap}</span>
          </span>
          <div
            role="progressbar"
            aria-label={today.progressLabel}
            aria-valuenow={today.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className={styles.smallBar}
          >
            <div
              className={styles.smallBarFill}
              style={{ width: `${today.progress}%` }}
            />
          </div>
          <span className={styles.muted}>{today.note}</span>
        </div>
      </section>

      <section aria-label={text.statsLabel} className={styles.stats}>
        {statItems.map((item) => (
          <div key={item.id} className={styles.stat}>
            <span className={styles.statLabel}>{item.label}</span>
            <span className={styles.statValue}>{item.value}</span>
          </div>
        ))}
      </section>
      <Link to="/profile#progress" className={styles.progressLink}>
        <TrendingUp aria-hidden="true" />
        {text.progress}
      </Link>

      <div className={styles.columns}>
        {next ? (
          <section aria-labelledby="home-next" className={styles.next}>
            <div className={styles.nextHeader}>
              <div className={styles.nextHeading}>
                <span className={styles.eyebrow}>{next.eyebrow}</span>
                <h2 id="home-next" className={styles.sectionTitle}>
                  {next.name}
                </h2>
                <span className={styles.muted}>
                  {next.week}
                  {next.summary && ` · ${next.summary}`}
                </span>
              </div>
              <Link to={next.routineTo} className={styles.link}>
                {next.routineLabel}
              </Link>
            </div>
            {next.exercises.length > 0 && (
              <ul className={styles.exercises}>
                {next.exercises.map((exercise) => (
                  <li key={exercise.id} className={styles.exercise}>
                    <span className={styles.exerciseName}>{exercise.name}</span>
                    <span className={styles.muted}>{exercise.target}</span>
                  </li>
                ))}
              </ul>
            )}
            {next.muscles.length > 0 && (
              <ul className={styles.muscles}>
                {next.muscles.map((muscle) => (
                  <li key={muscle.id} className={styles.muscle}>
                    {muscle.label}
                  </li>
                ))}
              </ul>
            )}
            <Link to={next.startTo} className={styles.nextStart}>
              <Play aria-hidden="true" />
              {next.startLabel}
            </Link>
          </section>
        ) : (
          <section aria-labelledby="home-next" className={styles.next}>
            <h2 id="home-next" className={styles.sectionTitle}>
              {text.noRoutineTitle}
            </h2>
            <p className={styles.muted}>{text.noRoutineText}</p>
            <Link to="/routines" className={styles.nextStart}>
              {text.browseRoutines}
            </Link>
          </section>
        )}

        <section aria-labelledby="home-ranking" className={styles.side}>
          <div className={styles.sideHeader}>
            <h2 id="home-ranking" className={styles.sideTitle}>
              {text.leaderboardTitle}
            </h2>
            <Link
              to="/social"
              aria-label={text.seeAllLeaderboard}
              className={styles.link}
            >
              {text.seeAll}
            </Link>
          </div>
          <Leaderboard limit={4} />
        </section>
      </div>

      <section aria-labelledby="home-feed" className={styles.feed}>
        <div className={styles.sideHeader}>
          <h2 id="home-feed" className={styles.sideTitle}>
            {text.feedTitle}
          </h2>
          <Link
            to="/social"
            aria-label={text.seeAllFeed}
            className={styles.link}
          >
            {text.seeAll}
          </Link>
        </div>
        <FeedList pageSize={5} paginate={false} />
      </section>
    </div>
  )
}
