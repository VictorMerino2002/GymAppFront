import { z } from "zod"

export type ExerciseHistory = {
  id: string
  user_id: string
  exercise_id: string
  session_id: string | null
  performed_at: string
  weight_kg: number | null
  reps: number | null
  xp_awarded: number
}

export type NewExerciseSet = {
  exercise_id: string
  session_id?: string
  weight_kg?: number
  reps: number
}

export const LOG_SET_ERRORS = [
  "weightInvalid",
  "weightTooHigh",
  "repsRequired",
  "repsInvalid",
] as const

export type LogSetError = (typeof LOG_SET_ERRORS)[number]

export function isLogSetError(value: string | undefined): value is LogSetError {
  return LOG_SET_ERRORS.some((error) => error === value)
}

const MAX_WEIGHT_KG = 1000
const MAX_REPS = 1000

export const logSetSchema = z.object({
  weight: z
    .string()
    .trim()
    .transform((value) =>
      value === "" ? undefined : Number(value.replace(",", "."))
    )
    .pipe(
      z
        .number({ error: "weightInvalid" satisfies LogSetError })
        .min(0, "weightInvalid" satisfies LogSetError)
        .max(MAX_WEIGHT_KG, "weightTooHigh" satisfies LogSetError)
        .optional()
    ),
  reps: z
    .string()
    .trim()
    .min(1, "repsRequired" satisfies LogSetError)
    .transform(Number)
    .pipe(
      z
        .number({ error: "repsInvalid" satisfies LogSetError })
        .int("repsInvalid" satisfies LogSetError)
        .min(1, "repsInvalid" satisfies LogSetError)
        .max(MAX_REPS, "repsInvalid" satisfies LogSetError)
    ),
})

export type LogSetInput = z.input<typeof logSetSchema>
export type LogSetValues = z.output<typeof logSetSchema>
