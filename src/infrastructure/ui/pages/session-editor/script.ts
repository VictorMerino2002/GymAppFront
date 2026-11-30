import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate, useParams } from "react-router"
import type { Exercise } from "@/domain/entities/exercise"
import { canManageSession, type Session } from "@/domain/entities/session"
import {
  addExercise,
  canStep,
  draftFromSession,
  emptyDraft,
  moveExercise,
  removeExercise,
  SESSION_NAME_MAX_LENGTH,
  stepExercise,
  toSessionInput,
  validateSessionDraft,
  type DraftExercise,
  type DraftField,
  type SessionDraft,
  type SessionInput,
} from "@/domain/entities/session_draft"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"
import type { NumberStepperData } from "@/infrastructure/ui/components/number-stepper/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { capitalize, formatDuration } from "@/infrastructure/ui/lib/format"

const FIELDS: DraftField[] = ["sets", "reps", "rest_secs"]

function isMissing(error: Error | null): boolean {
  return (
    error instanceof ApiError && (error.status === 404 || error.status === 400)
  )
}

function errorKey(error: Error | null) {
  if (error instanceof ApiError && error.status === 403) {
    return "sessionEditor.errors.forbidden" as const
  }
  return "sessionEditor.errors.saveFailed" as const
}

export function useSessionEditorPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { sessionId } = useParams()
  const isEdit = sessionId !== undefined
  const { data: profile } = useProfile()

  const [draft, setDraft] = useState<SessionDraft | null>(
    isEdit ? null : emptyDraft()
  )
  const [submitted, setSubmitted] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const sessionQuery = useQuery({
    queryKey: queryKeys.session(sessionId ?? ""),
    queryFn: () => dependencies.getSessionUseCase.execute(sessionId ?? ""),
    enabled: isEdit,
  })

  const session = sessionQuery.data
  const loadedDraft = useMemo(
    () => (session ? draftFromSession(session) : null),
    [session]
  )
  const current = draft ?? loadedDraft

  const update = (change: (previous: SessionDraft) => SessionDraft) => {
    if (current) {
      setDraft(change(current))
    }
  }

  const afterChange = (saved?: Session) => {
    if (saved) {
      queryClient.setQueryData(queryKeys.session(saved.id), saved)
    }
    void queryClient.invalidateQueries({ queryKey: ["sessions"] })
    void queryClient.invalidateQueries({
      queryKey: queryKeys.favoriteSessionIds,
    })
    void navigate("/entrenar")
  }

  const saveMutation = useMutation({
    mutationFn: (input: SessionInput) =>
      sessionId
        ? dependencies.updateSessionUseCase.execute(sessionId, input)
        : dependencies.createSessionUseCase.execute(input),
    onSuccess: afterChange,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dependencies.deleteSessionUseCase.execute(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.session(id) })
      afterChange()
    },
  })

  const canManage =
    !isEdit ||
    (session !== undefined &&
      profile !== undefined &&
      canManageSession(session, profile.id, profile.role))

  const errors = submitted && current ? validateSessionDraft(current) : []

  const onNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    const name = event.target.value
    update((previous) => ({ ...previous, name }))
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!current || validateSessionDraft(current).length > 0) {
      return
    }
    saveMutation.mutate(toSessionInput(current))
  }

  const pick = (exercise: Exercise) => {
    update((previous) => addExercise(previous, exercise))
  }

  const toStepper = (
    exercise: DraftExercise,
    name: string,
    field: DraftField
  ): NumberStepperData => {
    const label = t(`sessionEditor.fields.${field}`)
    const value = exercise[field]
    return {
      id: `${exercise.key}-${field}`,
      label,
      value: field === "rest_secs" ? formatDuration(value) : String(value),
      canDecrease: canStep(exercise, field, -1),
      canIncrease: canStep(exercise, field, 1),
      decreaseLabel: t("sessionEditor.decrease", {
        field: label.toLocaleLowerCase(),
        name,
      }),
      increaseLabel: t("sessionEditor.increase", {
        field: label.toLocaleLowerCase(),
        name,
      }),
      decrease: () =>
        update((previous) => stepExercise(previous, exercise.key, field, -1)),
      increase: () =>
        update((previous) => stepExercise(previous, exercise.key, field, 1)),
    }
  }

  const exercises = current?.exercises ?? []

  const rows = exercises.map((exercise, index) => {
    const name = capitalize(exercise.name)
    return {
      key: exercise.key,
      number: index + 1,
      name,
      steppers: FIELDS.map((field) => toStepper(exercise, name, field)),
      moveUp: {
        label: t("sessionEditor.moveUp", { name }),
        disabled: index === 0,
        action: () =>
          update((previous) => moveExercise(previous, exercise.key, -1)),
      },
      moveDown: {
        label: t("sessionEditor.moveDown", { name }),
        disabled: index === exercises.length - 1,
        action: () =>
          update((previous) => moveExercise(previous, exercise.key, 1)),
      },
      remove: {
        label: t("sessionEditor.remove", { name }),
        action: () =>
          update((previous) => removeExercise(previous, exercise.key)),
      },
    }
  })

  const startDelete = () => setConfirmingDelete(true)
  const cancelDelete = () => setConfirmingDelete(false)
  const confirmDelete = () => {
    if (sessionId) {
      deleteMutation.mutate(sessionId)
    }
  }

  const retry = () => {
    void sessionQuery.refetch()
  }

  const isNotFound = isMissing(sessionQuery.error)
  const isSaving = saveMutation.isPending
  const isDeleting = deleteMutation.isPending

  const text = {
    back: t("sessionEditor.back"),
    title: isEdit ? t("sessionEditor.editTitle") : t("sessionEditor.newTitle"),
    loading: t("sessionEditor.loading"),
    loadError: isNotFound
      ? t("sessionEditor.notFound")
      : t("sessionEditor.loadError"),
    retry: t("sessionEditor.retry"),
    forbidden: t("sessionEditor.notAllowed"),
    nameLabel: t("sessionEditor.nameLabel"),
    namePlaceholder: t("sessionEditor.namePlaceholder"),
    exercisesTitle: t("sessionEditor.exercisesTitle", {
      count: exercises.length,
    }),
    exercisesEmpty: t("sessionEditor.exercisesEmpty"),
    save: isSaving ? t("sessionEditor.saving") : t("sessionEditor.save"),
    cancel: t("sessionEditor.cancel"),
    delete: t("sessionEditor.delete"),
    deleteConfirm: t("sessionEditor.deleteConfirm"),
    deleteYes: isDeleting
      ? t("sessionEditor.deleting")
      : t("sessionEditor.deleteYes"),
    deleteNo: t("sessionEditor.deleteNo"),
  }

  return {
    text,
    isEdit,
    isPending: isEdit && sessionQuery.isPending,
    isError: isEdit && sessionQuery.isError,
    canRetry: !isNotFound,
    retry,
    isForbidden: isEdit && session !== undefined && !canManage,
    isReady: current !== null && canManage,
    name: current?.name ?? "",
    nameMaxLength: SESSION_NAME_MAX_LENGTH,
    nameError: errors.includes("nameRequired")
      ? t("sessionEditor.errors.nameRequired")
      : null,
    exercisesError: errors.includes("exercisesRequired")
      ? t("sessionEditor.errors.exercisesRequired")
      : null,
    onNameChange,
    onSubmit,
    rows,
    pick,
    addedIds: exercises.map((exercise) => exercise.exercise_id),
    isSaving,
    saveError: saveMutation.isError ? t(errorKey(saveMutation.error)) : null,
    confirmingDelete,
    startDelete,
    cancelDelete,
    confirmDelete,
    isDeleting,
    deleteError: deleteMutation.isError
      ? t(errorKey(deleteMutation.error))
      : null,
  }
}
