import { z } from "zod"

export const CREDENTIAL_ERRORS = [
  "usernameRequired",
  "passwordRequired",
  "usernameTooShort",
  "usernameTooLong",
  "usernameFormat",
  "passwordTooShort",
  "passwordTooLong",
] as const

export type CredentialError = (typeof CREDENTIAL_ERRORS)[number]

export function isCredentialError(
  value: string | undefined
): value is CredentialError {
  return CREDENTIAL_ERRORS.some((error) => error === value)
}

export const loginCredentialsSchema = z.object({
  username: z.string().min(1, "usernameRequired" satisfies CredentialError),
  password: z.string().min(1, "passwordRequired" satisfies CredentialError),
})

export const registerCredentialsSchema = z.object({
  username: z
    .string()
    .min(3, "usernameTooShort" satisfies CredentialError)
    .max(20, "usernameTooLong" satisfies CredentialError)
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9_.]*$/,
      "usernameFormat" satisfies CredentialError
    ),
  password: z
    .string()
    .min(8, "passwordTooShort" satisfies CredentialError)
    .max(128, "passwordTooLong" satisfies CredentialError),
})

export type Credentials = z.infer<typeof loginCredentialsSchema>
