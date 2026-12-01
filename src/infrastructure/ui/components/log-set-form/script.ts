import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import {
  isLogSetError,
  logSetSchema,
  type LogSetInput,
  type LogSetValues,
} from "@/domain/entities/exercise_history"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"

const EMPTY_SET: LogSetInput = { weight: "", reps: "" }

export type LogSetFormProps = {
  exerciseId: string
  lastSet: LogSetInput | null
}

export function useLogSetForm({ exerciseId, lastSet }: LogSetFormProps) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  const form = useForm<LogSetInput, unknown, LogSetValues>({
    resolver: zodResolver(logSetSchema),
    defaultValues: EMPTY_SET,
    values: lastSet ?? undefined,
    resetOptions: { keepDirtyValues: true },
  })

  const mutation = useMutation({
    mutationFn: (values: LogSetValues) =>
      dependencies.logSetUseCase.execute({
        exercise_id: exerciseId,
        weight_kg: values.weight,
        reps: values.reps,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.exerciseHistory(exerciseId),
      })
      void queryClient.invalidateQueries({
        queryKey: ["exercise-history", "range"],
      })
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    mutation.mutate(values)
  })

  const fieldError = (message: string | undefined) =>
    isLogSetError(message) ? t(`logSet.${message}`) : undefined

  const xp = mutation.data?.xp_awarded ?? 0

  const status = mutation.isSuccess
    ? xp > 0
      ? t("exercise.saved", { xp })
      : t("exercise.savedNoXp")
    : null

  const { errors } = form.formState

  const text = {
    title: t("exercise.logSet"),
    weight: t("exercise.weight"),
    weightHint: t("exercise.weightHint"),
    reps: t("exercise.reps"),
    submit: mutation.isPending ? t("exercise.saving") : t("exercise.save"),
  }

  return {
    text,
    fields: {
      weight: form.register("weight"),
      reps: form.register("reps"),
    },
    errors: {
      weight: fieldError(errors.weight?.message),
      reps: fieldError(errors.reps?.message),
    },
    status,
    saveError: mutation.isError ? t("exercise.saveError") : null,
    isPending: mutation.isPending,
    onSubmit,
  }
}
