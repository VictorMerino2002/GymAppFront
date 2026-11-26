import type { TokenStorage } from "@/application/ports/token_storage"
import type { AuthTokens } from "@/domain/value_objects/auth_tokens"
import { ApiError } from "./api_error"

type Envelope<T> =
  { success: true; payload: T } | { success: false; message: string }

type RequestOptions = {
  body?: unknown
  auth?: boolean
}

export class ApiClient {
  readonly baseUrl: string
  readonly tokenStorage: TokenStorage
  private refreshing: Promise<boolean> | null = null

  constructor(baseUrl: string, tokenStorage: TokenStorage) {
    this.baseUrl = baseUrl
    this.tokenStorage = tokenStorage
  }

  async request<T>(
    method: string,
    path: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const auth = options.auth ?? true
    const response = await this.send(method, path, options.body, auth)

    if (response.status === 401 && auth && (await this.refreshTokens())) {
      return this.parse<T>(await this.send(method, path, options.body, auth))
    }

    return this.parse<T>(response)
  }

  private async send(
    method: string,
    path: string,
    body: unknown,
    auth: boolean
  ): Promise<Response> {
    const headers = new Headers()
    if (body !== undefined) {
      headers.set("Content-Type", "application/json")
    }
    const access = auth ? this.tokenStorage.get()?.access : undefined
    if (access) {
      headers.set("Authorization", `Bearer ${access}`)
    }

    try {
      return await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw new ApiError(0, "Network error")
    }
  }

  private async parse<T>(response: Response): Promise<T> {
    const envelope = (await response
      .json()
      .catch(() => null)) as Envelope<T> | null

    if (envelope?.success) {
      return envelope.payload
    }

    const message =
      envelope && !envelope.success ? envelope.message : response.statusText
    throw new ApiError(response.status, message)
  }

  private refreshTokens(): Promise<boolean> {
    this.refreshing ??= this.performRefresh().finally(() => {
      this.refreshing = null
    })
    return this.refreshing
  }

  private async performRefresh(): Promise<boolean> {
    const refresh = this.tokenStorage.get()?.refresh
    if (!refresh) {
      return false
    }

    try {
      const tokens = await this.request<AuthTokens>("POST", "/auth/refresh", {
        body: { refresh },
        auth: false,
      })
      this.tokenStorage.set(tokens)
      return true
    } catch {
      this.tokenStorage.clear()
      return false
    }
  }
}
