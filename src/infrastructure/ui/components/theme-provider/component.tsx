import type { ReactNode } from "react"
import { ThemeContext, useThemeProvider } from "./script"

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { value } = useThemeProvider()
  return <ThemeContext value={value}>{children}</ThemeContext>
}
