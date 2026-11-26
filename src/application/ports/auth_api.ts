import type { Credentials } from "@/domain/entities/credentials"
import type { AuthTokens } from "@/domain/value_objects/auth_tokens"

export interface AuthApi {
  login(credentials: Credentials): Promise<AuthTokens>
  register(credentials: Credentials): Promise<AuthTokens>
  logout(): Promise<void>
}
