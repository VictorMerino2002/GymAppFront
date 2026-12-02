import { ArrowDown, ArrowUp, ChevronLeft, Trash2, X } from "lucide-react"
import { Link } from "react-router"
import { NumberStepper } from "@/infrastructure/ui/components/number-stepper/component"
import { SessionPicker } from "@/infrastructure/ui/components/session-picker/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useRoutineEditorPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function RoutineEditorPage() {
  const {
    text,
    backTo,
    isEdit,
    isPending,
    isError,
    canRetry,
    retry,
    isForbidden,
    isReady,
    title,
    titleMaxLength,
    titleError,
    onTitleChange,
    levels,
    weeksStepper,
    description,
    descriptionMaxLength,
    onDescriptionChange,
    sessionsError,
    rows,
    pick,
    addedIds,
    onSubmit,
    isSaving,
    saveError,
    confirmingDelete,
    startDelete,
    cancelDelete,
    confirmDelete,
    isDeleting,
    deleteError,
  } = useRoutineEditorPage()

  return (
    <div className={styles.page}>
      <Link to={backTo} className={styles.back}>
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
              <div className={styles.field}>
                <label htmlFor="routine-title" className={styles.label}>
                  {text.titleLabel}
                </label>
                <input
                  id="routine-title"
                  value={title}
                  maxLength={titleMaxLength}
                  placeholder={text.titlePlaceholder}
                  autoComplete="off"
                  aria-invalid={titleError !== null}
                  aria-describedby={
                    titleError ? "routine-title-error" : undefined
                  }
                  className={styles.input}
                  onChange={onTitleChange}
                />
                {titleError && (
                  <span id="routine-title-error" className={styles.error}>
                    {titleError}
                  </span>
                )}
              </div>

              <div className={styles.settings}>
                <div className={styles.field}>
                  <span id="routine-level" className={styles.label}>
                    {text.levelLabel}
                  </span>
                  <div
                    role="radiogroup"
                    aria-labelledby="routine-level"
                    className={styles.levels}
                  >
                    {levels.map((level) => (
                      <button
                        key={level.id}
                        type="button"
                        role="radio"
                        aria-checked={level.selected}
                        data-level={level.id}
                        className={styles.level}
                        onClick={level.select}
                      >
                        {level.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={styles.weeks}>
                  <NumberStepper data={weeksStepper} />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="routine-description" className={styles.label}>
                  {text.descriptionLabel}
                </label>
                <textarea
                  id="routine-description"
                  value={description}
                  maxLength={descriptionMaxLength}
                  rows={3}
                  placeholder={text.descriptionPlaceholder}
                  className={styles.textarea}
                  onChange={onDescriptionChange}
                />
              </div>
            </div>

            <section
              aria-labelledby="routine-sessions"
              className={styles.sessions}
            >
              <div className={styles.sessionsHeader}>
                <h2 id="routine-sessions" className={styles.sectionTitle}>
                  {text.sessionsTitle}
                </h2>
                <p className={styles.hint}>{text.sessionsHint}</p>
              </div>

              {rows.length === 0 && (
                <p className={styles.empty}>{text.sessionsEmpty}</p>
              )}

              {sessionsError && (
                <p role="alert" className={styles.error}>
                  {sessionsError}
                </p>
              )}

              {rows.length > 0 && (
                <ol className={styles.rows}>
                  {rows.map((row) => (
                    <li key={row.key} className={styles.row}>
                      <span aria-hidden="true" className={styles.number}>
                        {row.number}
                      </span>
                      <span className={styles.rowName}>{row.name}</span>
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
                          data-variant="danger"
                          className={styles.iconButton}
                          onClick={row.remove.action}
                        >
                          <X aria-hidden="true" />
                        </button>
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
              <Link to={backTo} className={styles.cancel}>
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
            <SessionPicker addedIds={addedIds} onPick={pick} />
          </aside>
        </div>
      )}
    </div>
  )
}
