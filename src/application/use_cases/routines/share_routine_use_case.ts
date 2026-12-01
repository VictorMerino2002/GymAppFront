import type {
  ShareContent,
  ShareResult,
  Sharer,
} from "@/application/ports/sharer"

export class ShareRoutineUseCase {
  readonly sharer: Sharer

  constructor(sharer: Sharer) {
    this.sharer = sharer
  }

  execute(content: ShareContent): Promise<ShareResult> {
    return this.sharer.share(content)
  }
}
