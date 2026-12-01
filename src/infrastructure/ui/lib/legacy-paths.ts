const SEGMENTS: Record<string, string> = {
  entrenar: "train",
  ejercicios: "exercises",
  rutinas: "routines",
  sesiones: "sessions",
  usuarios: "users",
  perfil: "profile",
  nueva: "new",
  editar: "edit",
}

export const LEGACY_ROOTS = [
  "entrenar",
  "ejercicios",
  "rutinas",
  "sesiones",
  "usuarios",
  "perfil",
]

export function translateLegacyPath(pathname: string): string {
  return pathname
    .split("/")
    .map((segment) => SEGMENTS[segment] ?? segment)
    .join("/")
}
