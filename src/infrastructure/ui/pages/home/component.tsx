import { Button } from "@/infrastructure/ui/components/ui/button"
import { useHomePage } from "./script"
import styles from "./style.module.css"

export function HomePage() {
  const { summary, text, isPending, isError, retry } = useHomePage()

  if (isPending) {
    return <p className={styles.status}>{text.loading}</p>
  }

  if (isError || !summary) {
    return (
      <div role="alert" className={styles.status}>
        {text.loadError}
        <Button variant="outline" onClick={retry}>
          {text.retry}
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{summary.greeting}</h1>
      <section aria-labelledby="home-level" className={styles.levelCard}>
        <h2 id="home-level" className={styles.level}>
          {summary.level}
        </h2>
        <progress
          aria-label={summary.progressLabel}
          className={styles.progress}
          value={summary.progress}
          max={100}
        />
        <span className={styles.xp}>{summary.xp}</span>
      </section>
      <section aria-label={text.statsLabel} className={styles.stats}>
        {summary.stats.map((stat) => (
          <div key={stat.id} className={styles.stat}>
            <span
              data-highlight={stat.highlight || undefined}
              className={styles.statValue}
            >
              {stat.value}
            </span>
            <span className={styles.statLabel}>{stat.label}</span>
          </div>
        ))}
      </section>
    </div>
  )
}
