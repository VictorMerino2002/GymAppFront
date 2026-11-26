export const LANGUAGES = [
  { id: "es", label: "Español" },
  { id: "en", label: "English" },
] as const

export type LanguageId = (typeof LANGUAGES)[number]["id"]

export const DEFAULT_LANGUAGE: LanguageId = "es"

export function isLanguageId(value: string | undefined): value is LanguageId {
  return LANGUAGES.some((language) => language.id === value)
}
