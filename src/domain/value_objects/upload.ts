export const PROFILE_PICTURE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const

export const PROFILE_PICTURE_MAX_BYTES = 5 * 1024 * 1024

export type MediaKind = "exercise_image" | "exercise_video" | "profile_picture"

export type UploadRequest = {
  kind: MediaKind
  content_type: string
  size_bytes: number
}

export type UploadTicket = {
  key: string
  method: string
  upload_url: string
  headers: Record<string, string>
  file_url: string
  expires_in_secs: number
}

export type PictureError = "pictureType" | "pictureTooLarge"

export function validateProfilePicture(file: {
  type: string
  size: number
}): PictureError | null {
  if (!PROFILE_PICTURE_TYPES.some((type) => type === file.type)) {
    return "pictureType"
  }
  if (file.size === 0 || file.size > PROFILE_PICTURE_MAX_BYTES) {
    return "pictureTooLarge"
  }
  return null
}
