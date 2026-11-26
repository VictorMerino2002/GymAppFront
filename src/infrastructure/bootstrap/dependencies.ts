import { LoginUseCase } from "@/application/use_cases/auth/login_use_case"
import { LogoutUseCase } from "@/application/use_cases/auth/logout_use_case"
import { RegisterUseCase } from "@/application/use_cases/auth/register_use_case"
import { ListExerciseHistoryUseCase } from "@/application/use_cases/exercise_history/list_exercise_history_use_case"
import { LogSetUseCase } from "@/application/use_cases/exercise_history/log_set_use_case"
import { GetExerciseUseCase } from "@/application/use_cases/exercises/get_exercise_use_case"
import { ListExercisesUseCase } from "@/application/use_cases/exercises/list_exercises_use_case"
import { GetProfileUseCase } from "@/application/use_cases/me/get_profile_use_case"
import { HttpAuthApi } from "@/infrastructure/adapters/http_auth_api"
import { HttpExerciseApi } from "@/infrastructure/adapters/http_exercise_api"
import { HttpExerciseHistoryApi } from "@/infrastructure/adapters/http_exercise_history_api"
import { HttpProfileApi } from "@/infrastructure/adapters/http_profile_api"
import { LocalTokenStorage } from "@/infrastructure/adapters/local_token_storage"
import { ApiClient } from "@/infrastructure/http/api_client"

const tokenStorage = new LocalTokenStorage()
const apiClient = new ApiClient(
  import.meta.env.VITE_API_URL ?? "/api",
  tokenStorage
)
const authApi = new HttpAuthApi(apiClient)
const profileApi = new HttpProfileApi(apiClient)
const exerciseApi = new HttpExerciseApi(apiClient)
const exerciseHistoryApi = new HttpExerciseHistoryApi(apiClient)

export const dependencies = {
  tokenStorage,
  loginUseCase: new LoginUseCase(authApi, tokenStorage),
  registerUseCase: new RegisterUseCase(authApi, tokenStorage),
  logoutUseCase: new LogoutUseCase(authApi, tokenStorage),
  getProfileUseCase: new GetProfileUseCase(profileApi),
  listExercisesUseCase: new ListExercisesUseCase(exerciseApi),
  getExerciseUseCase: new GetExerciseUseCase(exerciseApi),
  listExerciseHistoryUseCase: new ListExerciseHistoryUseCase(
    exerciseHistoryApi
  ),
  logSetUseCase: new LogSetUseCase(exerciseHistoryApi),
}
