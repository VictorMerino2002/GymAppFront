import { Button } from "@/infrastructure/ui/components/ui/button"
import { usePasswordForm } from "./script"
import styles from "./style.module.css"

export function PasswordForm() {
  const {
    currentField,
    newField,
    currentError,
    newError,
    onSubmit,
    isPending,
    submitError,
    success,
    text,
  } = usePasswordForm()

  return (
    <section aria-labelledby="password-title" className={styles.card}>
      <h2 id="password-title" className={styles.title}>
        {text.title}
      </h2>
      <form noValidate className={styles.form} onSubmit={onSubmit}>
        <div className={styles.field}>
          <label htmlFor="password-current" className={styles.label}>
            {text.current}
          </label>
          <input
            id="password-current"
            type="password"
            autoComplete="current-password"
            aria-invalid={currentError !== null}
            aria-describedby={
              currentError ? "password-current-error" : undefined
            }
            className={styles.input}
            {...currentField}
          />
          {currentError && (
            <span id="password-current-error" className={styles.error}>
              {currentError}
            </span>
          )}
        </div>
        <div className={styles.field}>
          <label htmlFor="password-new" className={styles.label}>
            {text.next}
          </label>
          <input
            id="password-new"
            type="password"
            autoComplete="new-password"
            aria-invalid={newError !== null}
            aria-describedby="password-new-hint"
            className={styles.input}
            {...newField}
          />
          <span
            id="password-new-hint"
            className={newError ? styles.error : styles.hint}
          >
            {newError ?? text.hint}
          </span>
        </div>
        {submitError && (
          <p role="alert" className={styles.error}>
            {submitError}
          </p>
        )}
        {success && (
          <p role="status" className={styles.success}>
            {success}
          </p>
        )}
        <Button type="submit" disabled={isPending} className={styles.submit}>
          {text.submit}
        </Button>
        <span className={styles.hint}>{text.note}</span>
      </form>
    </section>
  )
}
