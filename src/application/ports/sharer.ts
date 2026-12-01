export type ShareContent = {
  title: string
  text: string
  url: string
}

export type ShareResult = "shared" | "copied" | "cancelled"

export interface Sharer {
  share(content: ShareContent): Promise<ShareResult>
}
