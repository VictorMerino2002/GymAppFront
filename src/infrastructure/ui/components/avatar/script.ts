export type AvatarData = {
  pictureUrl: string | null
  initial: string
}

export function avatarFor(profile: {
  username: string
  picture_url: string | null
}): AvatarData {
  return {
    pictureUrl: profile.picture_url,
    initial: profile.username.charAt(0).toUpperCase(),
  }
}
