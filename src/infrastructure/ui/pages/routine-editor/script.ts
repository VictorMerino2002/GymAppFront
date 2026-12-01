import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate, useParams } from "react-router"
import { canManageRoutine, type Routine } from "@/domain/entities/routine"
import {
  addSession,
  draftFromRoutine,
  emptyRoutineDraft,
  moveSession,
  removeSession,
  ROUTINE_DESCRIPTION_MAX_LENGTH,
  ROUTINE_TITLE_MAX_LENGTH,
  ROUTINE_WEEKS_LIMITS,
  stepWeeks,
  toRoutineInput,
  validateRoutineDraft,
  type RoutineDraft,
  type RoutineInput,
} from "@/domain/entities/routine_draft"
import type { Session } from "@/domain/entities/session"
import { DIFFICULTY_LEVELS } from "@/domain/value_objects/difficulty_level"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"
import type { NumberStepperData } from "@/infrastructure/ui/components/number-stepper/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"

function isMissing(error: Error | null): boolean {
  return (
    error instanceof ApiError && (error.status === 404 || error.status === 400)
  )
}

function errorKey(error: Error | null) {
  if (error instanceof ApiError && error.status === 403) {
    return "routineEditor.errors.forbidden" as const
  }
  return "routineEditor.errors.saveFailed" as const
}

export function useRoutineEditorPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { routineId } = useParams()
  const isEdit = routineId !== undefined
  const { data: profile } = useProfile()

  const [draft, setDraft] = useState<RoutineDraft | null>(
    isEdit ? null : emptyRoutineDraft()
  )
  const [submitted, setSubmitted] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const routineQuery = useQuery({
    queryKey: queryKeys.routine(routineId ?? ""),
    queryFn: () => dependencies.getRoutineUseCase.execute(routineId ?? ""),
    enabled: isEdit,
  })

  const routine = routineQuery.data
  const loadedDraft = useMemo(
    () => (routine ? draftFromRoutine(routine) : null),
    [routine]
  )
  const current = draft ?? loadedDraft

  const update = (change: (previous: RoutineDraft) => RoutineDraft) => {
    if (current) {
      setDraft(change(current))
    }
  }

  const refreshLists = () => {
    void queryClient.invalidateQueries({ queryKey: ["routines"] })
    void queryClient.invalidateQueries({
      queryKey: queryKeys.favoriteRoutineIds,
    })
  }

  const saveMutation = useMutation({
    mutationFn: (input: RoutineInput) =>
      routineId
        ? dependencies.updateRoutineUseCase.execute(routineId, input)
        : dependencies.createRoutineUseCase.execute(input),
    onSuccess: (saved: Routine) => {
      queryClient.setQueryData(queryKeys.routine(saved.id), saved)
      refreshLists()
      void navigate(`/routines/${saved.id}`, { replace: true })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dependencies.deleteRoutineUseCase.execute(id),
    onSuccess: () => {
      refreshLists()
      void navigate("/routines", { replace: true })
    },
  })

  const canManage =
    !isEdit ||
    (routine !== undefined &&
      profile !== undefined &&
      canManageRoutine(routine, profile.id, profile.role))

  const errors = submitted && current ? validateRoutineDraft(current) : []

  const onTitleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const title = event.target.value
    update((previous) => ({ ...previous, title }))
  }

  const onDescriptionChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const description = event.target.value
    update((previous) => ({ ...previous, description }))
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!current || validateRoutineDraft(current).length > 0) {
      return
    }
    saveMutation.mutate(toRoutineInput(current))
  }

  const pick = (session: Session) => {
    update((previous) => addSession(previous, session))
  }

  const weeks = current?.duration_weeks ?? ROUTINE_WEEKS_LIMITS.min
  const weeksLabel = t("routineEditor.weeksLabel")
  const weeksStepper: NumberStepperData = {
    id: "routine-weeks",
    label: weeksLabel,
    value: String(weeks),
    canDecrease: weeks > ROUTINE_WEEKS_LIMITS.min,
    canIncrease: weeks < ROUTINE_WEEKS_LIMITS.max,
    decreaseLabel: t("routineEditor.weeksDecrease"),
    increaseLabel: t("routineEditor.weeksIncrease"),
    decrease: () => update((previous) => stepWeeks(previous, -1)),
    increase: () => update((previous) => stepWeeks(previous, 1)),
  }

  const levels = DIFFICULTY_LEVELS.map((level) => ({
    id: level,
    label: t(`routines.levels.${level}`),
    selected: current?.level === level,
    select: () => update((previous) => ({ ...previous, level })),
  }))

  const sessions = current?.sessions ?? []

  const rows = sessions.map((session, index) => ({
    key: session.key,
    number: index + 1,
    name: session.name,
    moveUp: {
      label: t("routineEditor.moveUp", { name: session.name }),
      disabled: index === 0,
      action: () =>
        update((previous) => moveSession(previous, session.key, -1)),
    },
    moveDown: {
      label: t("routineEditor.moveDown", { name: session.name }),
      disabled: index === sessions.length - 1,
      action: () => update((previous) => moveSession(previous, session.key, 1)),
    },
    remove: {
      label: t("routineEditor.remove", { name: session.name }),
      action: () => update((previous) => removeSession(previous, session.key)),
    },
  }))

  const startDelete = () => setConfirmingDelete(true)
  const cancelDelete = () => setConfirmingDelete(false)
  const confirmDelete = () => {
    if (routineId) {
      deleteMutation.mutate(routineId)
    }
  }

  const retry = () => {
    void routineQuery.refetch()
  }

  const isNotFound = isMissing(routineQuery.error)
  const isSaving = saveMutation.isPending
  const isDeleting = deleteMutation.isPending

  const text = {
    back: t("routineEditor.back"),
    title: isEdit ? t("routineEditor.editTitle") : t("routineEditor.newTitle"),
    loading: t("routine.loading"),
    loadError: isNotFound ? t("routine.notFound") : t("routine.loadError"),
    retry: t("routine.retry"),
    forbidden: t("routineEditor.notAllowed"),
    titleLabel: t("routineEditor.titleLabel"),
    titlePlaceholder: t("routineEditor.titlePlaceholder"),
    levelLabel: t("routineEditor.levelLabel"),
    descriptionLabel: t("routineEditor.descriptionLabel"),
    descriptionPlaceholder: t("routineEditor.descriptionPlaceholder"),
    sessionsTitle: t("routineEditor.sessionsTitle", {
      count: sessions.length,
    }),
    sessionsHint: t("routineEditor.sessionsHint"),
    sessionsEmpty: t("routineEditor.sessionsEmpty"),
    save: isSaving ? t("routineEditor.saving") : t("routineEditor.save"),
    cancel: t("routineEditor.cancel"),
    delete: t("routineEditor.delete"),
    deleteConfirm: t("routineEditor.deleteConfirm"),
    deleteYes: isDeleting
      ? t("routineEditor.deleting")
      : t("routineEditor.deleteYes"),
    deleteNo: t("routineEditor.deleteNo"),
  }

  return {
    text,
    backTo: routineId ? `/routines/${routineId}` : "/routines",
    isEdit,
    isPending: isEdit && routineQuery.isPending,
    isError: isEdit && routineQuery.isError,
    canRetry: !isNotFound,
    retry,
    isForbidden: isEdit && routine !== undefined && !canManage,
    isReady: current !== null && canManage,
    title: current?.title ?? "",
    titleMaxLength: ROUTINE_TITLE_MAX_LENGTH,
    titleError: errors.includes("titleRequired")
      ? t("routineEditor.errors.titleRequired")
      : null,
    onTitleChange,
    levels,
    weeksStepper,
    description: current?.description ?? "",
    descriptionMaxLength: ROUTINE_DESCRIPTION_MAX_LENGTH,
    onDescriptionChange,
    sessionsError: errors.includes("sessionsRequired")
      ? t("routineEditor.errors.sessionsRequired")
      : null,
    rows,
    pick,
    addedIds: sessions.map((session) => session.session_id),
    onSubmit,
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
