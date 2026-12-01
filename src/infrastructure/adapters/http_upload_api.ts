import type { UploadApi } from "@/application/ports/upload_api"
import type { UploadRequest, UploadTicket } from "@/domain/value_objects/upload"
import type { ApiClient } from "@/infrastructure/http/api_client"
import { ApiError } from "@/infrastructure/http/api_error"

const FORWARDED_HEADERS = new Set(["content-type"])

export class HttpUploadApi implements UploadApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  createTicket(request: UploadRequest): Promise<UploadTicket> {
    return this.client.request<UploadTicket>("POST", "/uploads", {
      body: request,
    })
  }

  async upload(ticket: UploadTicket, file: Blob): Promise<void> {
    const headers = new Headers({ "Content-Type": file.type })
    for (const [name, value] of Object.entries(ticket.headers)) {
      if (FORWARDED_HEADERS.has(name.toLowerCase())) {
        headers.set(name, value)
      }
    }

    let response: Response
    try {
      response = await fetch(ticket.upload_url, {
        method: ticket.method,
        headers,
        body: file,
      })
    } catch {
      throw new ApiError(0, "Network error")
    }

    if (!response.ok) {
      throw new ApiError(response.status, response.statusText)
    }
  }
}
