import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRef, useState, type ChangeEvent } from "react"
import { useTranslation } from "react-i18next"
import { levelProgress, type Profile } from "@/domain/entities/profile"
import {
  PROFILE_PICTURE_TYPES,
  validateProfilePicture,
  type PictureError,
} from "@/domain/value_objects/upload"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { avatarFor } from "@/infrastructure/ui/components/avatar/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useInstallPrompt } from "@/infrastructure/ui/hooks/use-install-prompt"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { formatNumber, pluralForm } from "@/infrastructure/ui/lib/format"
import { describeLastWorkoutDay } from "@/infrastructure/ui/lib/last-workout"

export function useProfilePage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { data: profile, isPending, isError, refetch } = useProfile()
  const [isEditingName, setIsEditingName] = useState(false)
  const [pictureError, setPictureError] = useState<PictureError | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const installPrompt = useInstallPrompt()

  const storeProfile = (updated: Profile) => {
    queryClient.setQueryData(queryKeys.profile, updated)
  }

  const pictureMutation = useMutation({
    mutationFn: (file: File) =>
      dependencies.changeProfilePictureUseCase.execute(file),
    onSuccess: storeProfile,
  })

  const removePictureMutation = useMutation({
    mutationFn: () => dependencies.removeProfilePictureUseCase.execute(),
    onSuccess: storeProfile,
  })

  const logoutMutation = useMutation({
    mutationFn: () => dependencies.logoutUseCase.execute(),
    onSettled: () => {
      queryClient.clear()
    },
  })

  const choosePicture = () => {
    fileInput.current?.click()
  }

  const onPictureChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) {
      return
    }
    const error = validateProfilePicture(file)
    setPictureError(error)
    if (!error) {
      pictureMutation.mutate(file)
    }
  }

  const removePicture = () => {
    setPictureError(null)
    removePictureMutation.mutate()
  }

  const stats = profile?.stats
  const isUploading =
    pictureMutation.isPending || removePictureMutation.isPending

  const pictureMessage = pictureError
    ? t(`profile.picture.errors.${pictureError}`)
    : pictureMutation.isError || removePictureMutation.isError
      ? t("profile.picture.errors.uploadFailed")
      : null

  const hero = profile
    ? {
        avatar: avatarFor(profile),
        username: profile.username,
        role: t(`profile.roles.${profile.role}`),
        level: t("profile.level", { level: profile.stats.level }),
        progress: levelProgress(profile.stats),
        progressLabel: t("profile.progressLabel", {
          level: profile.stats.level + 1,
        }),
        progressText: t("profile.progressText", {
          xp: formatNumber(profile.stats.xp),
          next: formatNumber(profile.stats.next_level_xp),
        }),
        hasPicture: profile.picture_url !== null,
      }
    : null

  const statItems = stats
    ? [
        {
          id: "sessions",
          label: t("profile.stats.sessions"),
          value: formatNumber(stats.sessions_done),
          accent: false,
        },
        {
          id: "sets",
          label: t("profile.stats.sets"),
          value: formatNumber(stats.exercises_done),
          accent: false,
        },
        {
          id: "streak",
          label: t("profile.stats.streak"),
          value: t(`profile.stats.weeks.${pluralForm(stats.streak_weeks)}`, {
            count: stats.streak_weeks,
          }),
          accent: stats.streak_weeks > 0,
        },
        {
          id: "last",
          label: t("profile.stats.lastWorkout"),
          value: describeLastWorkoutDay(t, stats.last_workout_date),
          accent: false,
        },
      ]
    : []

  const text = {
    loading: t("profile.loading"),
    loadError: t("profile.loadError"),
    retry: t("profile.retry"),
    editProfile: t("profile.editProfile"),
    changePicture: t("profile.picture.change"),
    removePicture: t("profile.picture.remove"),
    uploading: t("profile.picture.uploading"),
    statsLabel: t("profile.stats.label"),
    progress: t("progress.exerciseTitle"),
    recordsTitle: t("profile.records.title"),
    preferences: t("profile.preferences"),
    install: t("profile.install"),
    installHint: t("profile.installHint"),
    theme: t("profile.theme"),
    radius: t("profile.radius"),
    language: t("profile.language"),
    account: t("profile.account"),
    logout: t("profile.logout"),
  }

  return {
    text,
    isPending,
    isError,
    retry: () => {
      void refetch()
    },
    hero,
    isEditingName,
    startEditName: () => setIsEditingName(true),
    stopEditName: () => setIsEditingName(false),
    fileInput,
    acceptedPictureTypes: PROFILE_PICTURE_TYPES.join(","),
    choosePicture,
    onPictureChange,
    removePicture,
    isUploading,
    pictureMessage,
    statItems,
    records: profile?.personal_records ?? {},
    canInstall: installPrompt.available,
    install: installPrompt.install,
    isLoggingOut: logoutMutation.isPending,
    logout: () => logoutMutation.mutate(),
  }
}
