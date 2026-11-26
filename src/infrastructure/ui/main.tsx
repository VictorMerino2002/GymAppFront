import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@/infrastructure/ui/i18n"
import "@/infrastructure/ui/index.css"
import { App } from "@/infrastructure/ui/components/app/component"
import { ThemeProvider } from "@/infrastructure/ui/components/theme-provider/component"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
)
