import { Link } from "react-router"
import { TrainingCalendar } from "@/infrastructure/ui/components/training-calendar/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { WeekChart } from "@/infrastructure/ui/components/week-chart/component"
import { useProgressOverview } from "./script"
import styles from "./style.module.css"

export function ProgressOverview() {
  const {
    isPending,
    isError,
    isEmpty,
    retry,
    summary,
    weeks,
    calendar,
    workoutItems,
    hasMoreWorkouts,
    showMoreWorkouts,
    exerciseLinkState,
    text,
  } = useProgressOverview()

  return (
    <div className={styles.root}>
      <p className={styles.subtitle}>{text.subtitle}</p>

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

      {isEmpty && (
        <div className={styles.empty}>
          <p>{text.empty}</p>
          <Link to="/train" className={styles.emptyLink}>
            {text.startTraining}
          </Link>
        </div>
      )}

      {!isPending && !isError && !isEmpty && (
        <>
          <section aria-labelledby="progress-week" className={styles.week}>
            <h3 id="progress-week" className={styles.weekTitle}>
              {text.summaryLabel}
            </h3>
            <div className={styles.summary}>
              {summary.map((item) => (
                <div key={item.id} className={styles.stat}>
                  <span className={styles.statLabel}>{item.label}</span>
                  <span className={styles.statValue}>{item.value}</span>
                  <span
                    data-direction={item.delta.direction}
                    className={styles.delta}
                  >
                    {item.delta.text}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <div className={styles.columns}>
            <section aria-labelledby="progress-weekly" className={styles.card}>
              <h3 id="progress-weekly" className={styles.cardTitle}>
                {text.weeklyTitle}
              </h3>
              <WeekChart weeks={weeks} />
            </section>

            <section
              aria-labelledby="progress-calendar"
              className={styles.card}
            >
              <h3 id="progress-calendar" className={styles.cardTitle}>
                {text.calendarTitle}
              </h3>
              <TrainingCalendar days={calendar} />
            </section>
          </div>

          <section aria-labelledby="progress-workouts" className={styles.card}>
            <h3 id="progress-workouts" className={styles.cardTitle}>
              {text.workoutsTitle}
            </h3>
            <ol className={styles.workouts}>
              {workoutItems.map((workout) => (
                <li key={workout.id} className={styles.workout}>
                  <div className={styles.workoutHeader}>
                    <span className={styles.workoutDate}>{workout.date}</span>
                    <h4 className={styles.workoutTitle}>
                      {workout.sessionTo ? (
                        <Link to={workout.sessionTo} className={styles.link}>
                          {workout.title}
                        </Link>
                      ) : (
                        workout.title
                      )}
                    </h4>
                    <span className={styles.workoutMeta}>{workout.meta}</span>
                  </div>
                  <ul className={styles.exercises}>
                    {workout.exercises.map((exercise) => (
                      <li key={exercise.id} className={styles.exercise}>
                        <Link
                          to={exercise.to}
                          state={exerciseLinkState}
                          lang="en"
                          className={styles.link}
                        >
                          {exercise.name}
                        </Link>
                        <span className={styles.exerciseDetail}>
                          {exercise.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
            {hasMoreWorkouts && (
              <Button
                variant="outline"
                className={styles.more}
                onClick={showMoreWorkouts}
              >
                {text.more}
              </Button>
            )}
          </section>
        </>
      )}
    </div>
  )
}
