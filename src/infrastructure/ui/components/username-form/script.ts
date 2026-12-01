import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { isCredentialError } from "@/domain/entities/credentials"
import {
  usernameFormSchema,
  type UsernameForm,
} from "@/domain/entities/profile_forms"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"

export type UsernameFormProps = {
  username: string
  onDone: () => void
}

function errorKey(error: Error | null) {
  if (error instanceof ApiError && error.status === 409) {
    return "errors.usernameTaken" as const
  }
  if (error instanceof ApiError && error.status === 400) {
    return "validation.usernameFormat" as const
  }
  return "profile.errors.saveFailed" as const
}

export function useUsernameForm({ username, onDone }: UsernameFormProps) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  const form = useForm<UsernameForm>({
    resolver: zodResolver(usernameFormSchema),
    defaultValues: { username },
  })

  const mutation = useMutation({
    mutationFn: (values: UsernameForm) =>
      dependencies.updateUsernameUseCase.execute(values.username),
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.profile, profile)
      onDone()
    },
  })

  const onSubmit = form.handleSubmit(
    (values) => {
      if (values.username.trim() === username) {
        onDone()
        return
      }
      mutation.mutate(values)
    },
    () => {
      mutation.reset()
    }
  )

  const fieldError = form.formState.errors.username?.message
  const isPending = mutation.isPending

  return {
    field: form.register("username"),
    onSubmit,
    cancel: onDone,
    fieldError: isCredentialError(fieldError)
      ? t(`validation.${fieldError}`)
      : null,
    submitError: mutation.isError ? t(errorKey(mutation.error)) : null,
    isPending,
    text: {
      label: t("login.fields.username"),
      hint: t("login.hints.username"),
      save: isPending ? t("profile.saving") : t("profile.save"),
      cancel: t("profile.cancel"),
    },
  }
}
