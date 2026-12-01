import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { isCredentialError } from "@/domain/entities/credentials"
import {
  deleteAccountFormSchema,
  type DeleteAccountForm,
} from "@/domain/entities/profile_forms"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"

function errorKey(error: Error | null) {
  if (error instanceof ApiError && error.status === 401) {
    return "profile.errors.wrongPassword" as const
  }
  return "profile.errors.deleteFailed" as const
}

export function useDeleteAccountForm() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)

  const form = useForm<DeleteAccountForm>({
    resolver: zodResolver(deleteAccountFormSchema),
    defaultValues: { password: "" },
  })

  const mutation = useMutation({
    mutationFn: (values: DeleteAccountForm) =>
      dependencies.deleteAccountUseCase.execute(values.password),
    onSuccess: () => {
      queryClient.clear()
    },
  })

  const open = () => setIsOpen(true)
  const close = () => {
    setIsOpen(false)
    form.reset()
    mutation.reset()
  }

  const onSubmit = form.handleSubmit((values) => {
    mutation.mutate(values)
  })

  const message = form.formState.errors.password?.message
  const isPending = mutation.isPending

  return {
    isOpen,
    open,
    close,
    field: form.register("password"),
    fieldError: isCredentialError(message) ? t(`validation.${message}`) : null,
    onSubmit,
    isPending,
    submitError: mutation.isError ? t(errorKey(mutation.error)) : null,
    text: {
      start: t("profile.deleteAccount.start"),
      warning: t("profile.deleteAccount.warning"),
      password: t("profile.deleteAccount.password"),
      confirm: isPending
        ? t("profile.deleteAccount.deleting")
        : t("profile.deleteAccount.confirm"),
      cancel: t("profile.cancel"),
    },
  }
}
