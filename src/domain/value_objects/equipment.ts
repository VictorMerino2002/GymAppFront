export const EQUIPMENT = [
  "body_weight",
  "dumbbell",
  "barbell",
  "ez_bar",
  "trap_bar",
  "kettlebell",
  "weight_plate",
  "cable",
  "machine",
  "smith_machine",
  "sled",
  "cardio_machine",
  "band",
  "suspension_trainer",
  "stability_ball",
  "medicine_ball",
  "bosu_ball",
  "foam_roller",
  "massage_ball",
  "ab_wheel",
  "rope",
  "landmine",
  "sandbag",
  "macebell",
  "tire",
  "sledgehammer",
  "bench",
  "pull_up_bar",
] as const

export type Equipment = (typeof EQUIPMENT)[number]

export function isEquipment(
  value: string | null | undefined
): value is Equipment {
  return EQUIPMENT.some((equipment) => equipment === value)
}
