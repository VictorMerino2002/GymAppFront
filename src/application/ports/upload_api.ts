import type { UploadRequest, UploadTicket } from "@/domain/value_objects/upload"

export interface UploadApi {
  createTicket(request: UploadRequest): Promise<UploadTicket>
  upload(ticket: UploadTicket, file: Blob): Promise<void>
}
