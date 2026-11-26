import { LogOut } from "lucide-react"
import { LanguageSwitcher } from "@/infrastructure/ui/components/language-switcher/component"
import { ThemeSwitcher } from "@/infrastructure/ui/components/theme-switcher/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useProfilePage } from "./script"
import styles from "./style.module.css"

export function ProfilePage() {
  const { username, text, isLoggingOut, logout } = useProfilePage()
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{username}</h1>
      <section aria-labelledby="profile-theme" className={styles.card}>
        <h2 id="profile-theme" className={styles.cardTitle}>
          {text.theme}
        </h2>
        <ThemeSwitcher />
      </section>
      <section aria-labelledby="profile-language" className={styles.card}>
        <h2 id="profile-language" className={styles.cardTitle}>
          {text.language}
        </h2>
        <LanguageSwitcher />
      </section>
      <Button
        variant="outline"
        disabled={isLoggingOut}
        className={styles.logout}
        onClick={logout}
      >
        <LogOut aria-hidden="true" />
        {text.logout}
      </Button>
    </div>
  )
}
