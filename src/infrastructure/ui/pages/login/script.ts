import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { useForm, type Resolver } from "react-hook-form"
import { useTranslation } from "react-i18next"
import {
  isCredentialError,
  loginCredentialsSchema,
  registerCredentialsSchema,
  type Credentials,
} from "@/domain/entities/credentials"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"

type AuthMode = "login" | "register"

type ErrorKey =
  | "errors.network"
  | "errors.invalidCredentials"
  | "errors.usernameTaken"
  | "errors.invalidRegister"
  | "errors.invalidData"
  | "errors.server"
  | "errors.unknown"

const MODES = ["login", "register"] as const

const loginResolver = zodResolver(loginCredentialsSchema)
const registerResolver = zodResolver(registerCredentialsSchema)

const resolver: Resolver<Credentials, AuthMode> = (values, mode, options) =>
  mode === "register"
    ? registerResolver(values, mode, options)
    : loginResolver(values, mode, options)

function errorKey(error: unknown, mode: AuthMode): ErrorKey {
  if (!(error instanceof ApiError)) {
    return "errors.unknown"
  }
  if (error.status === 0) {
    return "errors.network"
  }
  if (error.status === 401) {
    return "errors.invalidCredentials"
  }
  if (error.status === 409) {
    return "errors.usernameTaken"
  }
  if (error.status === 400) {
    return mode === "register" ? "errors.invalidRegister" : "errors.invalidData"
  }
  return "errors.server"
}

function authenticate(mode: AuthMode, credentials: Credentials) {
  return mode === "register"
    ? dependencies.registerUseCase.execute(credentials)
    : dependencies.loginUseCase.execute(credentials)
}

export function useLoginPage() {
  const { t } = useTranslation()
  const [mode, setMode] = useState<AuthMode>("login")

  const form = useForm<Credentials, AuthMode>({
    resolver,
    context: mode,
    defaultValues: { username: "", password: "" },
  })

  const mutation = useMutation({
    mutationFn: (credentials: Credentials) => authenticate(mode, credentials),
  })

  const changeMode = (next: AuthMode) => {
    if (next === mode) {
      return
    }
    setMode(next)
    form.clearErrors()
    mutation.reset()
  }

  const tabs = MODES.map((id) => ({
    id,
    label: t(`login.tabs.${id}`),
    selected: id === mode,
    select: () => changeMode(id),
  }))

  const toggleMode = () => changeMode(mode === "login" ? "register" : "login")

  const onSubmit = form.handleSubmit((credentials) => {
    mutation.mutate(credentials)
  })

  const fieldError = (message: string | undefined) =>
    isCredentialError(message) ? t(`validation.${message}`) : undefined

  const { errors } = form.formState

  const text = {
    headline: t("login.headline"),
    lead: t("login.lead"),
    highlights: [
      { id: "exercises", label: t("login.highlights.exercises") },
      { id: "records", label: t("login.highlights.records") },
      { id: "ranking", label: t("login.highlights.ranking") },
    ],
    tabsLabel: t("login.tabsLabel"),
    title: t(`login.modes.${mode}.title`),
    subtitle: t(`login.modes.${mode}.subtitle`),
    cta: t(`login.modes.${mode}.cta`),
    pendingCta: t(`login.modes.${mode}.pendingCta`),
    switchText: t(`login.modes.${mode}.switchText`),
    switchCta: t(`login.modes.${mode}.switchCta`),
    usernameLabel: t("login.fields.username"),
    passwordLabel: t("login.fields.password"),
    usernameHint: t("login.hints.username"),
    passwordHint: t("login.hints.password"),
  }

  return {
    tabs,
    text,
    isRegister: mode === "register",
    isPending: mutation.isPending,
    passwordAutocomplete:
      mode === "register" ? "new-password" : "current-password",
    formError: mutation.isError ? t(errorKey(mutation.error, mode)) : null,
    fields: {
      username: form.register("username"),
      password: form.register("password"),
    },
    errors: {
      username: fieldError(errors.username?.message),
      password: fieldError(errors.password?.message),
    },
    onSubmit,
    toggleMode,
  }
}
