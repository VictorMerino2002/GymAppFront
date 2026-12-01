import { z } from "zod"
import { registerCredentialsSchema, type CredentialError } from "./credentials"

export const usernameFormSchema = registerCredentialsSchema.pick({
  username: true,
})

export const passwordChangeFormSchema = z.object({
  current_password: z
    .string()
    .min(1, "passwordRequired" satisfies CredentialError),
  new_password: registerCredentialsSchema.shape.password,
})

export const deleteAccountFormSchema = z.object({
  password: z.string().min(1, "passwordRequired" satisfies CredentialError),
})

export type UsernameForm = z.infer<typeof usernameFormSchema>
export type PasswordChangeForm = z.infer<typeof passwordChangeFormSchema>
export type DeleteAccountForm = z.infer<typeof deleteAccountFormSchema>
