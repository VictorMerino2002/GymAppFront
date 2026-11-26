import type { AuthTokens } from "@/domain/value_objects/auth_tokens"

export interface TokenStorage {
  get(): AuthTokens | null
  set(tokens: AuthTokens): void
  clear(): void
  subscribe(listener: () => void): () => void
}
