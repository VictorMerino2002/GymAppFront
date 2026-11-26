import { createBrowserRouter, Navigate } from "react-router"
import { AppLayout } from "@/infrastructure/ui/components/app-layout/component"
import { PublicOnly } from "@/infrastructure/ui/components/public-only/component"
import { RequireAuth } from "@/infrastructure/ui/components/require-auth/component"
import { HomePage } from "@/infrastructure/ui/pages/home/component"
import { LoginPage } from "@/infrastructure/ui/pages/login/component"
import { PlaceholderPage } from "@/infrastructure/ui/pages/placeholder/component"
import { ProfilePage } from "@/infrastructure/ui/pages/profile/component"

export const router = createBrowserRouter([
  {
    element: <PublicOnly />,
    children: [{ path: "/login", element: <LoginPage /> }],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <HomePage /> },
          {
            path: "entrenar",
            element: <PlaceholderPage titleKey="nav.training" />,
          },
          {
            path: "ejercicios",
            element: <PlaceholderPage titleKey="nav.exercises" />,
          },
          {
            path: "ejercicios/:exerciseId",
            element: <PlaceholderPage titleKey="nav.exercise" />,
          },
          {
            path: "rutinas",
            element: <PlaceholderPage titleKey="nav.routines" />,
          },
          {
            path: "social",
            element: <PlaceholderPage titleKey="nav.social" />,
          },
          { path: "perfil", element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
])
