import type { ComponentType } from "react"
import { createBrowserRouter, Navigate } from "react-router"
import { AppLayout } from "@/infrastructure/ui/components/app-layout/component"
import { PageLoading } from "@/infrastructure/ui/components/page-loading/component"
import { PublicOnly } from "@/infrastructure/ui/components/public-only/component"
import { RequireAuth } from "@/infrastructure/ui/components/require-auth/component"

function page<Name extends string>(
  load: () => Promise<Record<Name, ComponentType>>,
  name: Name
) {
  return async () => ({ Component: (await load())[name] })
}

export const router = createBrowserRouter([
  {
    hydrateFallbackElement: <PageLoading />,
    children: [
      {
        element: <PublicOnly />,
        children: [
          {
            path: "/login",
            lazy: page(
              () => import("@/infrastructure/ui/pages/login/component"),
              "LoginPage"
            ),
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: "entrenar/:sessionId",
            lazy: page(
              () => import("@/infrastructure/ui/pages/workout/component"),
              "WorkoutPage"
            ),
          },
          {
            element: <AppLayout />,
            children: [
              {
                index: true,
                lazy: page(
                  () => import("@/infrastructure/ui/pages/home/component"),
                  "HomePage"
                ),
              },
              {
                path: "entrenar",
                lazy: page(
                  () => import("@/infrastructure/ui/pages/training/component"),
                  "TrainingPage"
                ),
              },
              {
                path: "sesiones/nueva",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/session-editor/component"),
                  "SessionEditorPage"
                ),
              },
              {
                path: "sesiones/:sessionId",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/session-detail/component"),
                  "SessionDetailPage"
                ),
              },
              {
                path: "sesiones/:sessionId/editar",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/session-editor/component"),
                  "SessionEditorPage"
                ),
              },
              {
                path: "ejercicios",
                lazy: page(
                  () => import("@/infrastructure/ui/pages/exercises/component"),
                  "ExercisesPage"
                ),
              },
              {
                path: "ejercicios/:exerciseId",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/exercise-detail/component"),
                  "ExerciseDetailPage"
                ),
              },
              {
                path: "rutinas",
                lazy: page(
                  () => import("@/infrastructure/ui/pages/routines/component"),
                  "RoutinesPage"
                ),
              },
              {
                path: "rutinas/nueva",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/routine-editor/component"),
                  "RoutineEditorPage"
                ),
              },
              {
                path: "rutinas/:routineId",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/routine-detail/component"),
                  "RoutineDetailPage"
                ),
              },
              {
                path: "rutinas/:routineId/editar",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/routine-editor/component"),
                  "RoutineEditorPage"
                ),
              },
              {
                path: "social",
                lazy: page(
                  () => import("@/infrastructure/ui/pages/social/component"),
                  "SocialPage"
                ),
              },
              {
                path: "usuarios/:userId",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/user-profile/component"),
                  "UserProfilePage"
                ),
              },
              {
                path: "perfil",
                lazy: page(
                  () => import("@/infrastructure/ui/pages/profile/component"),
                  "ProfilePage"
                ),
              },
            ],
          },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
])
