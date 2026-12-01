import type { ComponentType } from "react"
import { createBrowserRouter, Navigate } from "react-router"
import { AppLayout } from "@/infrastructure/ui/components/app-layout/component"
import { LegacyRedirect } from "@/infrastructure/ui/components/legacy-redirect/component"
import { PageLoading } from "@/infrastructure/ui/components/page-loading/component"
import { PublicOnly } from "@/infrastructure/ui/components/public-only/component"
import { RequireAuth } from "@/infrastructure/ui/components/require-auth/component"
import { LEGACY_ROOTS } from "@/infrastructure/ui/lib/legacy-paths"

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
            path: "train/:sessionId",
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
                path: "train",
                lazy: page(
                  () => import("@/infrastructure/ui/pages/training/component"),
                  "TrainingPage"
                ),
              },
              {
                path: "sessions/new",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/session-editor/component"),
                  "SessionEditorPage"
                ),
              },
              {
                path: "sessions/:sessionId",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/session-detail/component"),
                  "SessionDetailPage"
                ),
              },
              {
                path: "sessions/:sessionId/edit",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/session-editor/component"),
                  "SessionEditorPage"
                ),
              },
              {
                path: "exercises",
                lazy: page(
                  () => import("@/infrastructure/ui/pages/exercises/component"),
                  "ExercisesPage"
                ),
              },
              {
                path: "exercises/:exerciseId",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/exercise-detail/component"),
                  "ExerciseDetailPage"
                ),
              },
              {
                path: "routines",
                lazy: page(
                  () => import("@/infrastructure/ui/pages/routines/component"),
                  "RoutinesPage"
                ),
              },
              {
                path: "routines/new",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/routine-editor/component"),
                  "RoutineEditorPage"
                ),
              },
              {
                path: "routines/:routineId",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/routine-detail/component"),
                  "RoutineDetailPage"
                ),
              },
              {
                path: "routines/:routineId/edit",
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
                path: "users/:userId",
                lazy: page(
                  () =>
                    import("@/infrastructure/ui/pages/user-profile/component"),
                  "UserProfilePage"
                ),
              },
              {
                path: "profile",
                lazy: page(
                  () => import("@/infrastructure/ui/pages/profile/component"),
                  "ProfilePage"
                ),
              },
            ],
          },
        ],
      },
      ...LEGACY_ROOTS.map((root) => ({
        path: `${root}/*`,
        element: <LegacyRedirect />,
      })),
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
])
