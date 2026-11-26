import type { TokenStorage } from "@/application/ports/token_storage"
import type { AuthTokens } from "@/domain/value_objects/auth_tokens"

const STORAGE_KEY = "gym.auth"

function isAuthTokens(value: unknown): value is AuthTokens {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as AuthTokens).access === "string" &&
    typeof (value as AuthTokens).refresh === "string"
  )
}

function readTokens(): AuthTokens | null {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "null"
    )
    return isAuthTokens(parsed) ? parsed : null
  } catch {
    return null
  }
}

export class LocalTokenStorage implements TokenStorage {
  private tokens: AuthTokens | null = readTokens()
  private readonly listeners = new Set<() => void>()

  constructor() {
    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) {
        this.tokens = readTokens()
        this.notify()
      }
    })
  }

  get = (): AuthTokens | null => this.tokens

  set = (tokens: AuthTokens): void => {
    this.tokens = tokens
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
    this.notify()
  }

  clear = (): void => {
    if (this.tokens === null) {
      return
    }
    this.tokens = null
    localStorage.removeItem(STORAGE_KEY)
    this.notify()
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener())
  }
}
