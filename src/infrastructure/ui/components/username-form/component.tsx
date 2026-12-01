import { Button } from "@/infrastructure/ui/components/ui/button"
import { useUsernameForm, type UsernameFormProps } from "./script"
import styles from "./style.module.css"

export function UsernameEditForm(props: UsernameFormProps) {
  const { field, onSubmit, cancel, fieldError, submitError, isPending, text } =
    useUsernameForm(props)

  return (
    <form noValidate className={styles.form} onSubmit={onSubmit}>
      <label htmlFor="profile-username" className={styles.label}>
        {text.label}
      </label>
      <input
        id="profile-username"
        autoComplete="username"
        autoFocus
        aria-invalid={fieldError !== null}
        aria-describedby="profile-username-hint"
        className={styles.input}
        {...field}
      />
      <span
        id="profile-username-hint"
        className={fieldError ? styles.error : styles.hint}
      >
        {fieldError ?? text.hint}
      </span>
      {submitError && (
        <p role="alert" className={styles.error}>
          {submitError}
        </p>
      )}
      <div className={styles.actions}>
        <Button type="submit" disabled={isPending} className={styles.save}>
          {text.save}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={isPending}
          className={styles.cancel}
          onClick={cancel}
        >
          {text.cancel}
        </Button>
      </div>
    </form>
  )
}
