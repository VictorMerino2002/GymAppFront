import { Camera, LogOut, Pencil, Trophy } from "lucide-react"
import { Link } from "react-router"
import { Avatar } from "@/infrastructure/ui/components/avatar/component"
import { DeleteAccountForm } from "@/infrastructure/ui/components/delete-account-form/component"
import { LanguageSwitcher } from "@/infrastructure/ui/components/language-switcher/component"
import { PasswordForm } from "@/infrastructure/ui/components/password-form/component"
import { ThemeSwitcher } from "@/infrastructure/ui/components/theme-switcher/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { UsernameEditForm } from "@/infrastructure/ui/components/username-form/component"
import { useProfilePage } from "./script"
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
    recordRows,
    isLoggingOut,
    logout,
  } = useProfilePage()

  return (
    <div className={styles.page}>
      {isPending && (
        <p role="status" className={styles.status}>
          {text.loading}
        </p>
      )}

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

          <div className={styles.columns}>
            <section aria-labelledby="records-title" className={styles.records}>
              <div className={styles.recordsHeader}>
                <Trophy aria-hidden="true" className={styles.trophy} />
                <h2 id="records-title" className={styles.sectionTitle}>
                  {text.recordsTitle}
                </h2>
              </div>
              {recordRows.length === 0 ? (
                <p className={styles.empty}>{text.recordsEmpty}</p>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th scope="col">{text.recordsExercise}</th>
                        <th scope="col">{text.recordsWeight}</th>
                        <th scope="col">{text.recordsReps}</th>
                        <th scope="col">{text.recordsDate}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recordRows.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <Link to={row.to} className={styles.recordLink}>
                              {row.name}
                            </Link>
                          </td>
                          <td className={styles.recordWeight}>{row.weight}</td>
                          <td>{row.reps}</td>
                          <td className={styles.recordDate}>{row.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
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
                <div className={styles.preference}>
                  <span className={styles.preferenceLabel}>{text.theme}</span>
                  <ThemeSwitcher />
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
