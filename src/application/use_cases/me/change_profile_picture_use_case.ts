import type { ProfileApi } from "@/application/ports/profile_api"
import type { UploadApi } from "@/application/ports/upload_api"
import type { Profile } from "@/domain/entities/profile"

export class ChangeProfilePictureUseCase {
  readonly uploadApi: UploadApi
  readonly profileApi: ProfileApi

  constructor(uploadApi: UploadApi, profileApi: ProfileApi) {
    this.uploadApi = uploadApi
    this.profileApi = profileApi
  }

  async execute(file: File): Promise<Profile> {
    const ticket = await this.uploadApi.createTicket({
      kind: "profile_picture",
      content_type: file.type,
      size_bytes: file.size,
    })
    await this.uploadApi.upload(ticket, file)
    return this.profileApi.updateProfile({ picture_url: ticket.file_url })
  }
}
