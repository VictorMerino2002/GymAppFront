import { Camera, Download, LogOut, Pencil, Trophy } from "lucide-react"
import { Avatar } from "@/infrastructure/ui/components/avatar/component"
import { DeleteAccountForm } from "@/infrastructure/ui/components/delete-account-form/component"
import { LanguageSwitcher } from "@/infrastructure/ui/components/language-switcher/component"
import { ProgressOverview } from "@/infrastructure/ui/components/progress-overview/component"
import { RecordsTable } from "@/infrastructure/ui/components/records-table/component"
import { PasswordForm } from "@/infrastructure/ui/components/password-form/component"
import { RadiusSwitcher } from "@/infrastructure/ui/components/radius-switcher/component"
import { ThemeSwitcher } from "@/infrastructure/ui/components/theme-switcher/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { UsernameEditForm } from "@/infrastructure/ui/components/username-form/component"
import { useProfilePage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function ProfilePage() {
  const {
    text,
    isPending,
    isError,
    retry,
    hero,
    isEditingName,
    startEditName,
    stopEditName,
    fileInput,
    acceptedPictureTypes,
    choosePicture,
    onPictureChange,
    removePicture,
    isUploading,
    pictureMessage,
    statItems,
    records,
    canInstall,
    install,
    isLoggingOut,
    logout,
  } = useProfilePage()

  return (
    <div className={styles.page}>
      {isPending && <Skeleton variant="page" label={text.loading} />}

      {isError && (
        <div role="alert" className={styles.status}>
          {text.loadError}
          <Button variant="outline" onClick={retry}>
            {text.retry}
          </Button>
        </div>
      )}

      {hero && (
        <>
          <section className={styles.hero}>
            <div className={styles.pictureColumn}>
              <div
                className={styles.picture}
                data-busy={isUploading || undefined}
              >
                <Avatar data={hero.avatar} />
                <button
                  type="button"
                  aria-label={text.changePicture}
                  title={text.changePicture}
                  disabled={isUploading}
                  className={styles.pictureButton}
                  onClick={choosePicture}
                >
                  <Camera aria-hidden="true" />
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  accept={acceptedPictureTypes}
                  tabIndex={-1}
                  aria-hidden="true"
                  className={styles.fileInput}
                  onChange={onPictureChange}
                />
              </div>
              {isUploading && (
                <span role="status" className={styles.pictureStatus}>
                  {text.uploading}
                </span>
              )}
              {hero.hasPicture && !isUploading && (
                <button
                  type="button"
                  className={styles.removePicture}
                  onClick={removePicture}
                >
                  {text.removePicture}
                </button>
              )}
            </div>

            <div className={styles.identity}>
              {isEditingName ? (
                <UsernameEditForm
                  username={hero.username}
                  onDone={stopEditName}
                />
              ) : (
                <div className={styles.nameRow}>
                  <h1 className={styles.username}>{hero.username}</h1>
                  <span className={styles.role}>{hero.role}</span>
                </div>
              )}
              <div className={styles.levelRow}>
                <span className={styles.level}>{hero.level}</span>
                <div
                  role="progressbar"
                  aria-label={hero.progressLabel}
                  aria-valuenow={hero.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className={styles.progress}
                >
                  <div
                    className={styles.progressFill}
                    style={{ width: `${hero.progress}%` }}
                  />
                </div>
                <span className={styles.progressText}>{hero.progressText}</span>
              </div>
              {pictureMessage && (
                <p role="alert" className={styles.error}>
                  {pictureMessage}
                </p>
              )}
            </div>

            {!isEditingName && (
              <Button
                variant="outline"
                className={styles.editButton}
                onClick={startEditName}
              >
                <Pencil aria-hidden="true" />
                {text.editProfile}
              </Button>
            )}
          </section>

          <section aria-label={text.statsLabel} className={styles.stats}>
            {statItems.map((item) => (
              <div key={item.id} className={styles.stat}>
                <span className={styles.statLabel}>{item.label}</span>
                <span
                  data-accent={item.accent || undefined}
                  className={styles.statValue}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </section>

          <section
            id="progress"
            aria-labelledby="profile-progress"
            className={styles.progressSection}
          >
            <h2 id="profile-progress" className={styles.sectionTitle}>
              {text.progress}
            </h2>
            <ProgressOverview />
          </section>

          <div className={styles.columns}>
            <section aria-labelledby="records-title" className={styles.records}>
              <div className={styles.recordsHeader}>
                <Trophy aria-hidden="true" className={styles.trophy} />
                <h2 id="records-title" className={styles.sectionTitle}>
                  {text.recordsTitle}
                </h2>
              </div>
              <RecordsTable records={records} />
            </section>

            <div className={styles.side}>
              <PasswordForm />

              <section
                aria-labelledby="preferences-title"
                className={styles.card}
              >
                <h2 id="preferences-title" className={styles.cardTitle}>
                  {text.preferences}
                </h2>
                {canInstall && (
                  <div className={styles.preference}>
                    <Button
                      variant="outline"
                      className={styles.install}
                      onClick={install}
                    >
                      <Download aria-hidden="true" />
                      {text.install}
                    </Button>
                    <span className={styles.preferenceLabel}>
                      {text.installHint}
                    </span>
                  </div>
                )}
                <div className={styles.preference}>
                  <span className={styles.preferenceLabel}>{text.theme}</span>
                  <ThemeSwitcher />
                </div>
                <div className={styles.preference}>
                  <span className={styles.preferenceLabel}>{text.radius}</span>
                  <RadiusSwitcher />
                </div>
                <div className={styles.preference}>
                  <span className={styles.preferenceLabel}>
                    {text.language}
                  </span>
                  <LanguageSwitcher />
                </div>
              </section>

              <section aria-labelledby="account-title" className={styles.card}>
                <h2 id="account-title" className={styles.cardTitle}>
                  {text.account}
                </h2>
                <Button
                  variant="outline"
                  disabled={isLoggingOut}
                  className={styles.logout}
                  onClick={logout}
                >
                  <LogOut aria-hidden="true" />
                  {text.logout}
                </Button>
                <DeleteAccountForm />
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
