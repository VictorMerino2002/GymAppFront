import { createBrowserRouter, Navigate } from "react-router"
import { AppLayout } from "@/infrastructure/ui/components/app-layout/component"
import { PublicOnly } from "@/infrastructure/ui/components/public-only/component"
import { RequireAuth } from "@/infrastructure/ui/components/require-auth/component"
import { ExerciseDetailPage } from "@/infrastructure/ui/pages/exercise-detail/component"
import { ExercisesPage } from "@/infrastructure/ui/pages/exercises/component"
import { TrainingPage } from "@/infrastructure/ui/pages/training/component"
import { WorkoutPage } from "@/infrastructure/ui/pages/workout/component"
import { HomePage } from "@/infrastructure/ui/pages/home/component"
import { LoginPage } from "@/infrastructure/ui/pages/login/component"
import { SocialPage } from "@/infrastructure/ui/pages/social/component"
import { UserProfilePage } from "@/infrastructure/ui/pages/user-profile/component"
import { ProfilePage } from "@/infrastructure/ui/pages/profile/component"
import { RoutineDetailPage } from "@/infrastructure/ui/pages/routine-detail/component"
import { RoutineEditorPage } from "@/infrastructure/ui/pages/routine-editor/component"
import { RoutinesPage } from "@/infrastructure/ui/pages/routines/component"
import { SessionEditorPage } from "@/infrastructure/ui/pages/session-editor/component"

export const router = createBrowserRouter([
  {
    element: <PublicOnly />,
    children: [{ path: "/login", element: <LoginPage /> }],
  },
  {
    element: <RequireAuth />,
    children: [
      { path: "entrenar/:sessionId", element: <WorkoutPage /> },
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: "entrenar", element: <TrainingPage /> },
          { path: "sesiones/nueva", element: <SessionEditorPage /> },
          {
            path: "sesiones/:sessionId/editar",
            element: <SessionEditorPage />,
          },
          { path: "ejercicios", element: <ExercisesPage /> },
          { path: "ejercicios/:exerciseId", element: <ExerciseDetailPage /> },
          { path: "rutinas", element: <RoutinesPage /> },
          { path: "rutinas/nueva", element: <RoutineEditorPage /> },
          { path: "rutinas/:routineId", element: <RoutineDetailPage /> },
          {
            path: "rutinas/:routineId/editar",
            element: <RoutineEditorPage />,
          },
          { path: "social", element: <SocialPage /> },
          { path: "usuarios/:userId", element: <UserProfilePage /> },
          { path: "perfil", element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
])
