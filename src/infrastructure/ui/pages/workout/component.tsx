import { BellRing, Check, Dumbbell, Minus, Plus, X } from "lucide-react"
import { Link } from "react-router"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useWorkoutPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function WorkoutPage() {
  const {
    text,
    view,
    phase,
    canAskReminder,
    enableReminder,
    isPending,
    isError,
    canRetry,
    retry,
    isSaving,
    isCompleting,
    confirmingFinish,
    askFinish,
    cancelFinish,
    confirmFinish,
    weightDown,
    weightUp,
    repsDown,
    repsUp,
    markDone,
    restMinus,
    restPlus,
    skipRest,
    complete,
  } = useWorkoutPage()

  return (
    <div className={styles.root}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <Link to="/train" aria-label={text.close} className={styles.close}>
            <X aria-hidden="true" />
          </Link>
          {view && (
            <span className={styles.sessionName}>{view.sessionName}</span>
          )}
          {view && phase !== "done" && (
            <span className={styles.xpBadge}>{view.xp}</span>
          )}
        </div>

        {isPending && <Skeleton variant="detail" label={text.loading} />}

        {isError && (
          <div role="alert" className={styles.status}>
            {text.loadError}
            {canRetry ? (
              <Button variant="outline" onClick={retry}>
                {text.retry}
              </Button>
            ) : (
              <Link to="/train" className={styles.textLink}>
                {text.backToTraining}
              </Link>
            )}
          </div>
        )}

        {view && phase !== "done" && (
          <header className={styles.header}>
            <div className={styles.headerRow}>
              <span className={styles.progress}>{view.progress}</span>
              {confirmingFinish ? (
                <div
                  role="group"
                  aria-label={text.finishConfirm}
                  className={styles.confirm}
                >
                  <span className={styles.confirmText}>
                    {text.finishConfirm}
                  </span>
                  <Button
                    variant="outline"
                    className={styles.smallButton}
                    onClick={cancelFinish}
                  >
                    {text.finishNo}
                  </Button>
                  <Button
                    variant="destructive"
                    className={styles.smallButton}
                    onClick={confirmFinish}
                  >
                    {text.finishYes}
                  </Button>
                </div>
              ) : (
                phase !== "finishing" && (
                  <Button
                    variant="outline"
                    className={styles.smallButton}
                    onClick={askFinish}
                  >
                    {text.finish}
                  </Button>
                )
              )}
            </div>
            <ol aria-label={text.stepsLabel} className={styles.steps}>
              {view.steps.map((step) => (
                <li
                  key={step.id}
                  data-status={step.status}
                  className={styles.step}
                >
                  <span aria-hidden="true" className={styles.stepBar} />
                  <span lang="en" className={styles.stepName}>
                    {step.name}
                  </span>
                </li>
              ))}
            </ol>
          </header>
        )}

        {view && phase === "exercise" && (
          <section
            aria-labelledby="workout-exercise"
            className={styles.exerciseCard}
          >
            <div className={styles.media}>
              {view.exercise.imageUrl ? (
                <img
                  src={view.exercise.imageUrl}
                  alt=""
                  className={styles.image}
                />
              ) : (
                <Dumbbell aria-hidden="true" className={styles.mediaIcon} />
              )}
              <Link to={view.exercise.techniqueTo} className={styles.technique}>
                {text.viewTechnique}
              </Link>
            </div>
            <div className={styles.exerciseBody}>
              <div className={styles.exerciseHeading}>
                <div className={styles.exerciseTitleGroup}>
                  <h1
                    id="workout-exercise"
                    lang="en"
                    className={styles.exerciseName}
                  >
                    {view.exercise.name}
                  </h1>
                  <span className={styles.meta}>{view.exercise.meta}</span>
                </div>
                <span className={styles.setCounter}>
                  {view.exercise.setNumber}{" "}
                  <span className={styles.setTotal}>
                    {view.exercise.setTotal}
                  </span>
                </span>
              </div>

              <ol aria-label={text.setsLabel} className={styles.dots}>
                {view.exercise.dots.map((dot) => (
                  <li
                    key={dot.id}
                    data-status={dot.status}
                    className={styles.dot}
                  />
                ))}
              </ol>

              <div className={styles.steppers}>
                <div className={styles.stepper}>
                  <span id="workout-weight" className={styles.stepperLabel}>
                    {text.weight}
                  </span>
                  <div className={styles.stepperControls}>
                    <button
                      type="button"
                      aria-label={text.weightDown}
                      className={styles.stepperButton}
                      onClick={weightDown}
                    >
                      <Minus aria-hidden="true" />
                    </button>
                    <output
                      aria-labelledby="workout-weight"
                      aria-live="polite"
                      className={styles.stepperValue}
                    >
                      {view.exercise.weight}
                    </output>
                    <button
                      type="button"
                      aria-label={text.weightUp}
                      className={styles.stepperButton}
                      onClick={weightUp}
                    >
                      <Plus aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className={styles.stepper}>
                  <span id="workout-reps" className={styles.stepperLabel}>
                    {text.reps}
                  </span>
                  <div className={styles.stepperControls}>
                    <button
                      type="button"
                      aria-label={text.repsDown}
                      className={styles.stepperButton}
                      onClick={repsDown}
                    >
                      <Minus aria-hidden="true" />
                    </button>
                    <output
                      aria-labelledby="workout-reps"
                      aria-live="polite"
                      className={styles.stepperValue}
                    >
                      {view.exercise.reps}
                    </output>
                    <button
                      type="button"
                      aria-label={text.repsUp}
                      className={styles.stepperButton}
                      onClick={repsUp}
                    >
                      <Plus aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              <span className={styles.history}>{view.exercise.history}</span>

              {text.saveError && (
                <p role="alert" className={styles.error}>
                  {text.saveError}
                </p>
              )}

              <button
                type="button"
                disabled={isSaving}
                className={styles.doneButton}
                onClick={markDone}
              >
                <Check aria-hidden="true" />
                {text.done}
              </button>
            </div>
          </section>
        )}

        {view && phase === "rest" && (
          <section aria-labelledby="workout-rest" className={styles.restCard}>
            <div className={styles.restHeading}>
              <h1 id="workout-rest" className={styles.restTitle}>
                {text.rest}
              </h1>
              <span className={styles.restSaved}>{view.rest.saved}</span>
            </div>
            <div className={styles.ring}>
              <svg
                aria-hidden="true"
                viewBox="0 0 280 280"
                className={styles.ringSvg}
              >
                <circle
                  cx="140"
                  cy="140"
                  r="120"
                  className={styles.ringTrack}
                />
                <circle
                  cx="140"
                  cy="140"
                  r="120"
                  strokeDasharray={view.rest.ringCircumference}
                  strokeDashoffset={view.rest.ringOffset}
                  className={styles.ringProgress}
                />
              </svg>
              <div role="timer" aria-live="off" className={styles.ringCenter}>
                <span className={styles.clock}>{view.rest.clock}</span>
                <span className={styles.clockTotal}>{view.rest.total}</span>
              </div>
            </div>
            <div className={styles.restActions}>
              <button
                type="button"
                aria-label={text.restMinusLabel}
                className={styles.restButton}
                onClick={restMinus}
              >
                {text.restMinus}
              </button>
              <button
                type="button"
                aria-label={text.restPlusLabel}
                className={styles.restButton}
                onClick={restPlus}
              >
                {text.restPlus}
              </button>
              <button
                type="button"
                className={styles.skipButton}
                onClick={skipRest}
              >
                {text.skipRest}
              </button>
            </div>
            {canAskReminder && (
              <button
                type="button"
                className={styles.reminderButton}
                onClick={enableReminder}
              >
                <BellRing aria-hidden="true" />
                {text.enableReminder}
              </button>
            )}
            {view.rest.next && (
              <div className={styles.next}>
                <span className={styles.nextIcon}>
                  <Dumbbell aria-hidden="true" />
                </span>
                <div className={styles.nextInfo}>
                  <span className={styles.nextLabel}>
                    {view.rest.next.label}
                  </span>
                  <span lang="en" className={styles.nextName}>
                    {view.rest.next.name}
                  </span>
                  <span className={styles.nextDetail}>
                    {view.rest.next.detail}
                  </span>
                </div>
              </div>
            )}
          </section>
        )}

        {view && phase === "finishing" && (
          <section aria-live="polite" className={styles.finishing}>
            {isCompleting ? (
              <p role="status">{text.finishing}</p>
            ) : (
              <div role="alert" className={styles.status}>
                {text.completeError}
                <Button onClick={complete}>{text.completeRetry}</Button>
              </div>
            )}
          </section>
        )}

        {view?.completion && phase === "done" && (
          <section aria-labelledby="workout-done" className={styles.doneCard}>
            <span className={styles.doneIcon}>
              <Check aria-hidden="true" />
            </span>
            <h1 id="workout-done" className={styles.doneTitle}>
              {text.completedTitle}
            </h1>
            <p className={styles.doneDetail}>{view.completion.detail}</p>
            <ul className={styles.doneStats}>
              <li className={styles.doneStat}>{view.completion.xp}</li>
              <li className={styles.doneStat}>{view.completion.level}</li>
              {view.completion.streak && (
                <li data-highlight className={styles.doneStat}>
                  {view.completion.streak}
                </li>
              )}
            </ul>
            <div className={styles.doneActions}>
              <Link to="/" className={styles.doneHome}>
                {text.home}
              </Link>
              <Link to="/train" className={styles.doneAgain}>
                {text.another}
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
