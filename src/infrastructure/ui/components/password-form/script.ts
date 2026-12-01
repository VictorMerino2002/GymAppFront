import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { isCredentialError } from "@/domain/entities/credentials"
import {
  passwordChangeFormSchema,
  type PasswordChangeForm,
} from "@/domain/entities/profile_forms"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"

function errorKey(error: Error | null) {
  if (error instanceof ApiError && error.status === 401) {
    return "profile.errors.wrongPassword" as const
  }
  if (error instanceof ApiError && error.status === 400) {
    return "validation.passwordTooShort" as const
  }
  return "profile.errors.saveFailed" as const
}

export function usePasswordForm() {
  const { t } = useTranslation()

  const form = useForm<PasswordChangeForm>({
    resolver: zodResolver(passwordChangeFormSchema),
    defaultValues: { current_password: "", new_password: "" },
  })

  const mutation = useMutation({
    mutationFn: (values: PasswordChangeForm) =>
      dependencies.changePasswordUseCase.execute(values),
    onSuccess: () => {
      form.reset()
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    mutation.mutate(values)
  })

  const translate = (message: string | undefined) =>
    isCredentialError(message) ? t(`validation.${message}`) : null

  const isPending = mutation.isPending

  return {
    currentField: form.register("current_password"),
    newField: form.register("new_password"),
    currentError: translate(form.formState.errors.current_password?.message),
    newError: translate(form.formState.errors.new_password?.message),
    onSubmit,
    isPending,
    submitError: mutation.isError ? t(errorKey(mutation.error)) : null,
    success: mutation.isSuccess ? t("profile.password.success") : null,
    text: {
      title: t("profile.password.title"),
      current: t("profile.password.current"),
      next: t("profile.password.new"),
      hint: t("login.hints.password"),
      submit: isPending ? t("profile.saving") : t("profile.password.submit"),
      note: t("profile.password.note"),
    },
  }
}
