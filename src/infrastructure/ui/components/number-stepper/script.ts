export type NumberStepperData = {
  id: string
  label: string
  value: string
  canDecrease: boolean
  canIncrease: boolean
  decreaseLabel: string
  increaseLabel: string
  decrease: () => void
  increase: () => void
}
