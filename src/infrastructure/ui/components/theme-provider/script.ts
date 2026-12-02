import { createContext, use, useEffect, useMemo, useState } from "react"

export const THEMES = [
  "volt",
  "ocean",
  "forest",
  "grape",
  "ember",
  "light",
  "sand",
  "sakura",
] as const

export type ThemeId = (typeof THEMES)[number]

type ThemeContextValue = {
  theme: ThemeId
  setTheme: (theme: ThemeId) => void
}

const STORAGE_KEY = "gym.theme"
const DEFAULT_THEME: ThemeId = "volt"

export const ThemeContext = createContext<ThemeContextValue | null>(null)

function isThemeId(value: string | null): value is ThemeId {
  return THEMES.some((theme) => theme === value)
}

function readStoredTheme(): ThemeId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return isThemeId(stored) ? stored : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

function storeTheme(theme: ThemeId): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function useThemeProvider() {
  const [theme, setTheme] = useState<ThemeId>(readStoredTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    storeTheme(theme)
  }, [theme])

  const value = useMemo(() => ({ theme, setTheme }), [theme])

  return { value }
}

export function useTheme() {
  const context = use(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider")
  }
  return context
}
