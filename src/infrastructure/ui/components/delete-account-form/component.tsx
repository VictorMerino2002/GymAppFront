import { Trash2 } from "lucide-react"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useDeleteAccountForm } from "./script"
import styles from "./style.module.css"

export function DeleteAccountForm() {
  const {
    isOpen,
    open,
    close,
    field,
    fieldError,
    onSubmit,
    isPending,
    submitError,
    text,
  } = useDeleteAccountForm()

  if (!isOpen) {
    return (
      <Button
        type="button"
        variant="destructive"
        className={styles.start}
        onClick={open}
      >
        <Trash2 aria-hidden="true" />
        {text.start}
      </Button>
    )
  }

  return (
    <form noValidate className={styles.form} onSubmit={onSubmit}>
      <p className={styles.warning}>{text.warning}</p>
      <label htmlFor="delete-password" className={styles.label}>
        {text.password}
      </label>
      <input
        id="delete-password"
        type="password"
        autoComplete="current-password"
        autoFocus
        aria-invalid={fieldError !== null}
        aria-describedby={fieldError ? "delete-password-error" : undefined}
        className={styles.input}
        {...field}
      />
      {fieldError && (
        <span id="delete-password-error" className={styles.error}>
          {fieldError}
        </span>
      )}
      {submitError && (
        <p role="alert" className={styles.error}>
          {submitError}
        </p>
      )}
      <div className={styles.actions}>
        <Button
          type="submit"
          variant="destructive"
          disabled={isPending}
          className={styles.confirm}
        >
          {text.confirm}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={isPending}
          className={styles.cancel}
          onClick={close}
        >
          {text.cancel}
        </Button>
      </div>
    </form>
  )
}
