import type {
  PasswordChange,
  Profile,
  ProfileChanges,
} from "@/domain/entities/profile"
import type { AuthTokens } from "@/domain/value_objects/auth_tokens"

export interface ProfileApi {
  getProfile(): Promise<Profile>
  updateProfile(changes: ProfileChanges): Promise<Profile>
  changePassword(change: PasswordChange): Promise<AuthTokens>
  deleteAccount(password: string): Promise<void>
}
