import { createContext, use, useLayoutEffect, useMemo, useState } from "react"

export const THEMES = [
  "volt",
  "ocean",
  "forest",
  "grape",
  "ember",
  "glass",
  "light",
  "sand",
  "sakura",
] as const

export type ThemeId = (typeof THEMES)[number]

export const RADII = ["theme", "sharp", "soft", "round"] as const

export type RadiusId = (typeof RADII)[number]

type ThemeContextValue = {
  theme: ThemeId
  setTheme: (theme: ThemeId) => void
  radius: RadiusId
  setRadius: (radius: RadiusId) => void
}

const THEME_KEY = "gym.theme"
const RADIUS_KEY = "gym.radius"
const DEFAULT_THEME: ThemeId = "volt"
const DEFAULT_RADIUS: RadiusId = "theme"

export const ThemeContext = createContext<ThemeContextValue | null>(null)

function readStored<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T
): T {
  try {
    const stored = localStorage.getItem(key)
    return allowed.find((value) => value === stored) ?? fallback
  } catch {
    return fallback
  }
}

function store(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function useThemeProvider() {
  const [theme, setTheme] = useState<ThemeId>(() =>
    readStored(THEME_KEY, THEMES, DEFAULT_THEME)
  )
  const [radius, setRadius] = useState<RadiusId>(() =>
    readStored(RADIUS_KEY, RADII, DEFAULT_RADIUS)
  )

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    store(THEME_KEY, theme)
  }, [theme])

  useLayoutEffect(() => {
    document.documentElement.dataset.radius = radius
    store(RADIUS_KEY, radius)
  }, [radius])

  const value = useMemo(
    () => ({ theme, setTheme, radius, setRadius }),
    [theme, radius]
  )

  return { value }
}

export function useTheme() {
  const context = use(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider")
  }
  return context
}
