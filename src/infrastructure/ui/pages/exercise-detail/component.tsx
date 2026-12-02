import { ChevronLeft, Dumbbell, Trophy } from "lucide-react"
import { Link } from "react-router"
import { LogSetForm } from "@/infrastructure/ui/components/log-set-form/component"
import { ProgressChart } from "@/infrastructure/ui/components/progress-chart/component"
import { ShareButton } from "@/infrastructure/ui/components/share-button/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useExerciseDetailPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function ExerciseDetailPage() {
  const {
    text,
    exerciseId,
    progress,
    progressLoaded,
    shareLink,
    backTo,
    goBack,
    detail,
    record,
    history,
    isHistoryLoaded,
    lastSet,
    isPending,
    isError,
    canRetry,
    retry,
  } = useExerciseDetailPage()

  return (
    <div className={styles.page}>
      <Link to={backTo} className={styles.back} onClick={goBack}>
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
        <div className={styles.layout}>
          <div className={styles.main}>
            <div className={styles.media}>
              {detail.videoUrl ? (
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={detail.imageUrl ?? undefined}
                  aria-label={detail.videoLabel}
                  className={styles.video}
                  src={detail.videoUrl}
                />
              ) : detail.imageUrl ? (
                <img src={detail.imageUrl} alt="" className={styles.video} />
              ) : (
                <Dumbbell aria-hidden="true" className={styles.mediaIcon} />
              )}
            </div>

            <div className={styles.intro}>
              <div className={styles.introTop}>
                <ul className={styles.tags}>
                  {detail.tags.map((tag) => (
                    <li
                      key={tag.id}
                      data-highlight={tag.highlight || undefined}
                      className={styles.tag}
                    >
                      {tag.label}
                    </li>
                  ))}
                </ul>
                <ShareButton content={detail.share} share={shareLink} />
              </div>
              <h1 lang="en" className={styles.title}>
                {detail.name}
              </h1>
              {detail.description && (
                <p lang="en" className={styles.description}>
                  {detail.description}
                </p>
              )}
            </div>

            {progressLoaded && (
              <section
                aria-labelledby="exercise-progress"
                className={styles.section}
              >
                <div className={styles.progressHeader}>
                  <h2 id="exercise-progress" className={styles.sectionTitle}>
                    {text.progressTitle}
                  </h2>
                  {progress && (
                    <span className={styles.progressMeta}>
                      {progress.metric} · {progress.change}
                    </span>
                  )}
                </div>
                {progress ? (
                  <ProgressChart points={progress.points} />
                ) : (
                  <p className={styles.progressEmpty}>{text.progressEmpty}</p>
                )}
              </section>
            )}

            {detail.steps.length > 0 && (
              <section
                aria-labelledby="exercise-steps"
                className={styles.section}
              >
                <h2 id="exercise-steps" className={styles.sectionTitle}>
                  {text.instructions}
                </h2>
                <ol lang="en" className={styles.steps}>
                  {detail.steps.map((step) => (
                    <li key={step.id} className={styles.step}>
                      <span aria-hidden="true" className={styles.stepNumber}>
                        {step.number}
                      </span>
                      {step.text}
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          <aside className={styles.aside}>
            <section aria-labelledby="exercise-record" className={styles.card}>
              <div className={styles.recordHeader}>
                <Trophy aria-hidden="true" />
                <h2 id="exercise-record" className={styles.cardTitle}>
                  {text.personalRecord}
                </h2>
              </div>
              {record ? (
                <span className={styles.recordValue}>
                  {record.weight}{" "}
                  <span className={styles.recordReps}>{record.reps}</span>
                </span>
              ) : (
                <span className={styles.muted}>{text.noRecord}</span>
              )}
            </section>

            <section aria-labelledby="exercise-muscles" className={styles.card}>
              <h2 id="exercise-muscles" className={styles.cardTitle}>
                {text.muscles}
              </h2>
              {detail.primaryMuscles.length > 0 && (
                <div className={styles.muscleGroup}>
                  <span className={styles.muted}>{text.primaryMuscles}</span>
                  <ul className={styles.chips}>
                    {detail.primaryMuscles.map((muscle) => (
                      <li key={muscle.id} className={styles.primaryChip}>
                        {muscle.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {detail.secondaryMuscles.length > 0 && (
                <div className={styles.muscleGroup}>
                  <span className={styles.muted}>{text.secondaryMuscles}</span>
                  <ul className={styles.chips}>
                    {detail.secondaryMuscles.map((muscle) => (
                      <li key={muscle.id} className={styles.secondaryChip}>
                        {muscle.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            <LogSetForm exerciseId={exerciseId} lastSet={lastSet} />

            <section aria-labelledby="exercise-history" className={styles.card}>
              <h2 id="exercise-history" className={styles.cardTitle}>
                {text.history}
              </h2>
              {isHistoryLoaded && history.length === 0 && (
                <span className={styles.muted}>{text.noHistory}</span>
              )}
              {history.length > 0 && (
                <ul className={styles.history}>
                  {history.map((entry) => (
                    <li key={entry.id} className={styles.historyRow}>
                      <span className={styles.muted}>{entry.date}</span>
                      <span className={styles.historyValue}>{entry.value}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      )}
    </div>
  )
}
