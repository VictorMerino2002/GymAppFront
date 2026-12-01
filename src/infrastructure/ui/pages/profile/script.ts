import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query"
import { useRef, useState, type ChangeEvent } from "react"
import { useTranslation } from "react-i18next"
import {
  levelProgress,
  type PersonalRecord,
  type Profile,
} from "@/domain/entities/profile"
import {
  PROFILE_PICTURE_TYPES,
  validateProfilePicture,
  type PictureError,
} from "@/domain/value_objects/upload"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { avatarFor } from "@/infrastructure/ui/components/avatar/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import {
  capitalize,
  daysSince,
  formatDay,
  formatNumber,
  pluralForm,
} from "@/infrastructure/ui/lib/format"

type RecordEntry = [string, PersonalRecord]

function byMostRecent([, a]: RecordEntry, [, b]: RecordEntry): number {
  return (b.achieved_at ?? "").localeCompare(a.achieved_at ?? "")
}

export function useProfilePage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { data: profile, isPending, isError, refetch } = useProfile()
  const [isEditingName, setIsEditingName] = useState(false)
  const [pictureError, setPictureError] = useState<PictureError | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const records = Object.entries(profile?.personal_records ?? {}).sort(
    byMostRecent
  )
  const unnamed = records
    .filter(([, record]) => !record.exercise_name)
    .map(([exerciseId]) => exerciseId)

  const nameQueries = useQueries({
    queries: unnamed.map((exerciseId) => ({
      queryKey: queryKeys.exercise(exerciseId),
      queryFn: () => dependencies.getExerciseUseCase.execute(exerciseId),
      staleTime: Infinity,
    })),
  })

  const fallbackNames = new Map(
    unnamed.map((exerciseId, index) => [
      exerciseId,
      nameQueries[index]?.data?.name,
    ])
  )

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

  const lastWorkoutLabel = (isoDay: string | null) => {
    if (!isoDay) {
      return t("profile.stats.never")
    }
    const days = daysSince(isoDay)
    if (days <= 0) {
      return t("profile.stats.today")
    }
    if (days === 1) {
      return t("profile.stats.yesterday")
    }
    return formatDay(isoDay)
  }

  const toRecordRow = ([exerciseId, record]: RecordEntry) => {
    const rawName =
      record.exercise_name ??
      fallbackNames.get(exerciseId) ??
      t("profile.records.unknownExercise")
    return {
      id: exerciseId,
      to: `/ejercicios/${exerciseId}`,
      name: capitalize(rawName),
      weight:
        record.weight_kg > 0
          ? `${formatNumber(record.weight_kg)} kg`
          : t("profile.records.bodyweight"),
      reps: String(record.reps),
      date: record.achieved_at ? formatDay(record.achieved_at) : "—",
    }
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
          value: lastWorkoutLabel(stats.last_workout_date),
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
    recordsTitle: t("profile.records.title"),
    recordsEmpty: t("profile.records.empty"),
    recordsExercise: t("profile.records.exercise"),
    recordsWeight: t("profile.records.weight"),
    recordsReps: t("profile.records.reps"),
    recordsDate: t("profile.records.date"),
    preferences: t("profile.preferences"),
    theme: t("profile.theme"),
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
    recordRows: records.map(toRecordRow),
    isLoggingOut: logoutMutation.isPending,
    logout: () => logoutMutation.mutate(),
  }
}
