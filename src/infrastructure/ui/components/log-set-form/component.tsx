import { Button } from "@/infrastructure/ui/components/ui/button"
import { Input } from "@/infrastructure/ui/components/ui/input"
import { Label } from "@/infrastructure/ui/components/ui/label"
import { useLogSetForm, type LogSetFormProps } from "./script"
import styles from "./style.module.css"

export function LogSetForm(props: LogSetFormProps) {
  const { text, fields, errors, status, saveError, isPending, onSubmit } =
    useLogSetForm(props)

  return (
    <section aria-labelledby="log-set-title" className={styles.card}>
      <h2 id="log-set-title" className={styles.title}>
        {text.title}
      </h2>
      <form noValidate className={styles.form} onSubmit={onSubmit}>
        <div className={styles.fields}>
          <div className={styles.field}>
            <Label htmlFor="log-set-weight" className={styles.label}>
              {text.weight}
            </Label>
            <Input
              id="log-set-weight"
              inputMode="decimal"
              autoComplete="off"
              aria-invalid={errors.weight ? true : undefined}
              aria-describedby="log-set-weight-help"
              className={styles.input}
              {...fields.weight}
            />
            <span
              id="log-set-weight-help"
              className={errors.weight ? styles.error : styles.hint}
            >
              {errors.weight ?? text.weightHint}
            </span>
          </div>
          <div className={styles.field}>
            <Label htmlFor="log-set-reps" className={styles.label}>
              {text.reps}
            </Label>
            <Input
              id="log-set-reps"
              inputMode="numeric"
              autoComplete="off"
              aria-invalid={errors.reps ? true : undefined}
              aria-describedby="log-set-reps-help"
              className={styles.input}
              {...fields.reps}
            />
            {errors.reps && (
              <span id="log-set-reps-help" className={styles.error}>
                {errors.reps}
              </span>
            )}
          </div>
        </div>
        <Button type="submit" disabled={isPending} className={styles.submit}>
          {text.submit}
        </Button>
        <p role="status" className={styles.status}>
          {status}
        </p>
        {saveError && (
          <p role="alert" className={styles.error}>
            {saveError}
          </p>
        )}
      </form>
    </section>
  )
}
