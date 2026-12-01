import { GetActiveRoutineUseCase } from "@/application/use_cases/active_routine/get_active_routine_use_case"
import { StartActiveRoutineUseCase } from "@/application/use_cases/active_routine/start_active_routine_use_case"
import { StopActiveRoutineUseCase } from "@/application/use_cases/active_routine/stop_active_routine_use_case"
import { LoginUseCase } from "@/application/use_cases/auth/login_use_case"
import { LogoutUseCase } from "@/application/use_cases/auth/logout_use_case"
import { RegisterUseCase } from "@/application/use_cases/auth/register_use_case"
import { ListExerciseHistoryUseCase } from "@/application/use_cases/exercise_history/list_exercise_history_use_case"
import { LogSetUseCase } from "@/application/use_cases/exercise_history/log_set_use_case"
import { GetExerciseUseCase } from "@/application/use_cases/exercises/get_exercise_use_case"
import { ListExercisesUseCase } from "@/application/use_cases/exercises/list_exercises_use_case"
import { CompleteSessionUseCase } from "@/application/use_cases/sessions/complete_session_use_case"
import { CreateSessionUseCase } from "@/application/use_cases/sessions/create_session_use_case"
import { DeleteSessionUseCase } from "@/application/use_cases/sessions/delete_session_use_case"
import { UpdateSessionUseCase } from "@/application/use_cases/sessions/update_session_use_case"
import { GetSessionUseCase } from "@/application/use_cases/sessions/get_session_use_case"
import { ListFavoriteSessionsUseCase } from "@/application/use_cases/sessions/list_favorite_sessions_use_case"
import { ListFavoriteSessionIdsUseCase } from "@/application/use_cases/sessions/list_favorite_session_ids_use_case"
import { ListSessionsUseCase } from "@/application/use_cases/sessions/list_sessions_use_case"
import { SetSessionFavoriteUseCase } from "@/application/use_cases/sessions/set_session_favorite_use_case"
import { CreateRoutineUseCase } from "@/application/use_cases/routines/create_routine_use_case"
import { DeleteRoutineUseCase } from "@/application/use_cases/routines/delete_routine_use_case"
import { GetRoutineUseCase } from "@/application/use_cases/routines/get_routine_use_case"
import { UpdateRoutineUseCase } from "@/application/use_cases/routines/update_routine_use_case"
import { ListFavoriteRoutineIdsUseCase } from "@/application/use_cases/routines/list_favorite_routine_ids_use_case"
import { ListFavoriteRoutinesUseCase } from "@/application/use_cases/routines/list_favorite_routines_use_case"
import { ListRoutinesUseCase } from "@/application/use_cases/routines/list_routines_use_case"
import { SetRoutineFavoriteUseCase } from "@/application/use_cases/routines/set_routine_favorite_use_case"
import { ChangePasswordUseCase } from "@/application/use_cases/me/change_password_use_case"
import { ChangeProfilePictureUseCase } from "@/application/use_cases/me/change_profile_picture_use_case"
import { DeleteAccountUseCase } from "@/application/use_cases/me/delete_account_use_case"
import { GetProfileUseCase } from "@/application/use_cases/me/get_profile_use_case"
import { RemoveProfilePictureUseCase } from "@/application/use_cases/me/remove_profile_picture_use_case"
import { UpdateUsernameUseCase } from "@/application/use_cases/me/update_username_use_case"
import { HttpActiveRoutineApi } from "@/infrastructure/adapters/http_active_routine_api"
import { HttpAuthApi } from "@/infrastructure/adapters/http_auth_api"
import { HttpExerciseApi } from "@/infrastructure/adapters/http_exercise_api"
import { HttpExerciseHistoryApi } from "@/infrastructure/adapters/http_exercise_history_api"
import { HttpRoutineApi } from "@/infrastructure/adapters/http_routine_api"
import { HttpSessionApi } from "@/infrastructure/adapters/http_session_api"
import { LocalWorkoutStorage } from "@/infrastructure/adapters/local_workout_storage"
import { HttpProfileApi } from "@/infrastructure/adapters/http_profile_api"
import { HttpUploadApi } from "@/infrastructure/adapters/http_upload_api"
import { LocalTokenStorage } from "@/infrastructure/adapters/local_token_storage"
import { ApiClient } from "@/infrastructure/http/api_client"

const tokenStorage = new LocalTokenStorage()
const apiClient = new ApiClient(
  import.meta.env.VITE_API_URL ?? "/api",
  tokenStorage
)
const authApi = new HttpAuthApi(apiClient)
const profileApi = new HttpProfileApi(apiClient)
const uploadApi = new HttpUploadApi(apiClient)
const exerciseApi = new HttpExerciseApi(apiClient)
const exerciseHistoryApi = new HttpExerciseHistoryApi(apiClient)
const sessionApi = new HttpSessionApi(apiClient)
const routineApi = new HttpRoutineApi(apiClient)
const activeRoutineApi = new HttpActiveRoutineApi(apiClient)
const workoutStorage = new LocalWorkoutStorage()

export const dependencies = {
  tokenStorage,
  workoutStorage,
  loginUseCase: new LoginUseCase(authApi, tokenStorage),
  registerUseCase: new RegisterUseCase(authApi, tokenStorage),
  logoutUseCase: new LogoutUseCase(authApi, tokenStorage),
  getProfileUseCase: new GetProfileUseCase(profileApi),
  updateUsernameUseCase: new UpdateUsernameUseCase(profileApi),
  changeProfilePictureUseCase: new ChangeProfilePictureUseCase(
    uploadApi,
    profileApi
  ),
  removeProfilePictureUseCase: new RemoveProfilePictureUseCase(profileApi),
  changePasswordUseCase: new ChangePasswordUseCase(profileApi, tokenStorage),
  deleteAccountUseCase: new DeleteAccountUseCase(
    profileApi,
    tokenStorage,
    workoutStorage
  ),
  listExercisesUseCase: new ListExercisesUseCase(exerciseApi),
  getExerciseUseCase: new GetExerciseUseCase(exerciseApi),
  listExerciseHistoryUseCase: new ListExerciseHistoryUseCase(
    exerciseHistoryApi
  ),
  logSetUseCase: new LogSetUseCase(exerciseHistoryApi),
  listSessionsUseCase: new ListSessionsUseCase(sessionApi),
  listFavoriteSessionsUseCase: new ListFavoriteSessionsUseCase(sessionApi),
  getSessionUseCase: new GetSessionUseCase(sessionApi),
  completeSessionUseCase: new CompleteSessionUseCase(
    sessionApi,
    workoutStorage
  ),
  listFavoriteSessionIdsUseCase: new ListFavoriteSessionIdsUseCase(sessionApi),
  setSessionFavoriteUseCase: new SetSessionFavoriteUseCase(sessionApi),
  createSessionUseCase: new CreateSessionUseCase(sessionApi),
  updateSessionUseCase: new UpdateSessionUseCase(sessionApi, workoutStorage),
  deleteSessionUseCase: new DeleteSessionUseCase(sessionApi, workoutStorage),
  listRoutinesUseCase: new ListRoutinesUseCase(routineApi),
  listFavoriteRoutinesUseCase: new ListFavoriteRoutinesUseCase(routineApi),
  listFavoriteRoutineIdsUseCase: new ListFavoriteRoutineIdsUseCase(routineApi),
  getRoutineUseCase: new GetRoutineUseCase(routineApi),
  setRoutineFavoriteUseCase: new SetRoutineFavoriteUseCase(routineApi),
  createRoutineUseCase: new CreateRoutineUseCase(routineApi),
  updateRoutineUseCase: new UpdateRoutineUseCase(routineApi),
  deleteRoutineUseCase: new DeleteRoutineUseCase(routineApi),
  getActiveRoutineUseCase: new GetActiveRoutineUseCase(activeRoutineApi),
  startActiveRoutineUseCase: new StartActiveRoutineUseCase(activeRoutineApi),
  stopActiveRoutineUseCase: new StopActiveRoutineUseCase(activeRoutineApi),
}
