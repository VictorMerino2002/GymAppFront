import { ArrowDown, ArrowUp, ChevronLeft, Trash2, X } from "lucide-react"
import { Link } from "react-router"
import { ExercisePicker } from "@/infrastructure/ui/components/exercise-picker/component"
import { NumberStepper } from "@/infrastructure/ui/components/number-stepper/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useSessionEditorPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function SessionEditorPage() {
  const {
    text,
    isEdit,
    isPending,
    isError,
    canRetry,
    retry,
    isForbidden,
    isReady,
    name,
    nameMaxLength,
    nameError,
    exercisesError,
    onNameChange,
    onSubmit,
    rows,
    pick,
    addedIds,
    isSaving,
    saveError,
    confirmingDelete,
    startDelete,
    cancelDelete,
    confirmDelete,
    isDeleting,
    deleteError,
  } = useSessionEditorPage()

  return (
    <div className={styles.page}>
      <Link to="/train" className={styles.back}>
        <ChevronLeft aria-hidden="true" />
        {text.back}
      </Link>

      <h1 className={styles.title}>{text.title}</h1>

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

      {isForbidden && (
        <p role="alert" className={styles.status}>
          {text.forbidden}
        </p>
      )}

      {isReady && (
        <div className={styles.layout}>
          <form noValidate className={styles.form} onSubmit={onSubmit}>
            <div className={styles.card}>
              <label htmlFor="session-name" className={styles.label}>
                {text.nameLabel}
              </label>
              <input
                id="session-name"
                value={name}
                maxLength={nameMaxLength}
                placeholder={text.namePlaceholder}
                autoComplete="off"
                aria-invalid={nameError !== null}
                aria-describedby={nameError ? "session-name-error" : undefined}
                className={styles.input}
                onChange={onNameChange}
              />
              {nameError && (
                <span id="session-name-error" className={styles.error}>
                  {nameError}
                </span>
              )}
            </div>

            <section
              aria-labelledby="session-exercises"
              className={styles.exercises}
            >
              <h2 id="session-exercises" className={styles.sectionTitle}>
                {text.exercisesTitle}
              </h2>

              {rows.length === 0 && (
                <p className={styles.empty}>{text.exercisesEmpty}</p>
              )}

              {exercisesError && (
                <p role="alert" className={styles.error}>
                  {exercisesError}
                </p>
              )}

              {rows.length > 0 && (
                <ol className={styles.rows}>
                  {rows.map((row) => (
                    <li key={row.key} className={styles.row}>
                      <div className={styles.rowTop}>
                        <span aria-hidden="true" className={styles.number}>
                          {row.number}
                        </span>
                        <h3 className={styles.rowName}>{row.name}</h3>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            aria-label={row.moveUp.label}
                            title={row.moveUp.label}
                            disabled={row.moveUp.disabled}
                            className={styles.iconButton}
                            onClick={row.moveUp.action}
                          >
                            <ArrowUp aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={row.moveDown.label}
                            title={row.moveDown.label}
                            disabled={row.moveDown.disabled}
                            className={styles.iconButton}
                            onClick={row.moveDown.action}
                          >
                            <ArrowDown aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={row.remove.label}
                            title={row.remove.label}
                            className={styles.iconButton}
                            data-variant="danger"
                            onClick={row.remove.action}
                          >
                            <X aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <div className={styles.steppers}>
                        {row.steppers.map((stepper) => (
                          <NumberStepper key={stepper.id} data={stepper} />
                        ))}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {saveError && (
              <p role="alert" className={styles.error}>
                {saveError}
              </p>
            )}

            <div className={styles.actions}>
              <Button type="submit" disabled={isSaving} className={styles.save}>
                {text.save}
              </Button>
              <Link to="/train" className={styles.cancel}>
                {text.cancel}
              </Link>
            </div>

            {isEdit && (
              <div className={styles.danger}>
                {confirmingDelete ? (
                  <div role="group" className={styles.confirm}>
                    <span className={styles.confirmText}>
                      {text.deleteConfirm}
                    </span>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={isDeleting}
                      className={styles.dangerButton}
                      onClick={confirmDelete}
                    >
                      {text.deleteYes}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={isDeleting}
                      className={styles.dangerButton}
                      onClick={cancelDelete}
                    >
                      {text.deleteNo}
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="destructive"
                    className={styles.dangerButton}
                    onClick={startDelete}
                  >
                    <Trash2 aria-hidden="true" />
                    {text.delete}
                  </Button>
                )}
                {deleteError && (
                  <p role="alert" className={styles.error}>
                    {deleteError}
                  </p>
                )}
              </div>
            )}
          </form>

          <aside className={styles.aside}>
            <ExercisePicker addedIds={addedIds} onPick={pick} />
          </aside>
        </div>
      )}
    </div>
  )
}
