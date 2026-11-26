import type { Profile } from "@/domain/entities/profile"

export interface ProfileApi {
  getProfile(): Promise<Profile>
}
