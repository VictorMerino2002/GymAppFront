import { LoginUseCase } from "@/application/use_cases/auth/login_use_case"
import { LogoutUseCase } from "@/application/use_cases/auth/logout_use_case"
import { RegisterUseCase } from "@/application/use_cases/auth/register_use_case"
import { GetProfileUseCase } from "@/application/use_cases/me/get_profile_use_case"
import { HttpAuthApi } from "@/infrastructure/adapters/http_auth_api"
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

export const dependencies = {
  tokenStorage,
  loginUseCase: new LoginUseCase(authApi, tokenStorage),
  registerUseCase: new RegisterUseCase(authApi, tokenStorage),
  logoutUseCase: new LogoutUseCase(authApi, tokenStorage),
  getProfileUseCase: new GetProfileUseCase(profileApi),
}
