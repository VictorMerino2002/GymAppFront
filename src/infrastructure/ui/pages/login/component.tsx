import { Dumbbell } from "lucide-react"
import { LanguageSwitcher } from "@/infrastructure/ui/components/language-switcher/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { Input } from "@/infrastructure/ui/components/ui/input"
import { Label } from "@/infrastructure/ui/components/ui/label"
import { useLoginPage } from "./script"
import styles from "./style.module.css"

export function LoginPage() {
  const {
    tabs,
    text,
    isRegister,
    passwordAutocomplete,
    isPending,
    formError,
    fields,
    errors,
    onSubmit,
    toggleMode,
  } = useLoginPage()

  return (
    <div className={styles.root}>
      <section className={styles.hero}>
        <div className={styles.brand}>
          <span className={styles.logo}>
            <Dumbbell aria-hidden="true" />
          </span>
          gym.
        </div>
        <div className={styles.pitch}>
          <h1 className={styles.headline}>{text.headline}</h1>
          <p className={styles.lead}>{text.lead}</p>
        </div>
        <ul className={styles.highlights}>
          {text.highlights.map((highlight) => (
            <li key={highlight.id} className={styles.highlight}>
              {highlight.label}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.panel}>
        <div className={styles.card}>
          <div
            role="tablist"
            aria-label={text.tabsLabel}
            className={styles.tabs}
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tab.selected}
                className={styles.tab}
                onClick={tab.select}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className={styles.heading}>
            <h2 className={styles.title}>{text.title}</h2>
            <p className={styles.subtitle}>{text.subtitle}</p>
          </div>

          <form noValidate className={styles.form} onSubmit={onSubmit}>
            <div className={styles.field}>
              <Label htmlFor="auth-username" className={styles.label}>
                {text.usernameLabel}
              </Label>
              <Input
                id="auth-username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="marta.lifts"
                aria-invalid={errors.username ? true : undefined}
                aria-describedby="auth-username-help"
                className={styles.input}
                {...fields.username}
              />
              {errors.username ? (
                <span id="auth-username-help" className={styles.error}>
                  {errors.username}
                </span>
              ) : (
                isRegister && (
                  <span id="auth-username-help" className={styles.hint}>
                    {text.usernameHint}
                  </span>
                )
              )}
            </div>

            <div className={styles.field}>
              <Label htmlFor="auth-password" className={styles.label}>
                {text.passwordLabel}
              </Label>
              <Input
                id="auth-password"
                type="password"
                autoComplete={passwordAutocomplete}
                placeholder="••••••••"
                aria-invalid={errors.password ? true : undefined}
                aria-describedby="auth-password-help"
                className={styles.input}
                {...fields.password}
              />
              {errors.password ? (
                <span id="auth-password-help" className={styles.error}>
                  {errors.password}
                </span>
              ) : (
                isRegister && (
                  <span id="auth-password-help" className={styles.hint}>
                    {text.passwordHint}
                  </span>
                )
              )}
            </div>

            {formError && (
              <p role="alert" className={styles.formError}>
                {formError}
              </p>
            )}

            <Button
              type="submit"
              disabled={isPending}
              className={styles.submit}
            >
              {isPending ? text.pendingCta : text.cta}
            </Button>
          </form>

          <p className={styles.switch}>
            {text.switchText}{" "}
            <button
              type="button"
              className={styles.switchButton}
              onClick={toggleMode}
            >
              {text.switchCta}
            </button>
          </p>

          <div className={styles.language}>
            <LanguageSwitcher />
          </div>
        </div>
      </section>
    </div>
  )
}
