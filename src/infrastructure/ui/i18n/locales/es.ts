export const es = {
  nav: {
    main: "Principal",
    home: "Inicio",
    training: "Entrenar",
    exercises: "Ejercicios",
    exercise: "Ejercicio",
    routines: "Rutinas",
    social: "Social",
    profile: "Perfil",
  },
  layout: {
    userSummary: "Nivel {{level}} · {{xp}} XP",
  },
  login: {
    headline: "Cada serie suma.",
    lead: "Registra tus entrenos, gana XP, mantén la racha semanal y compite con tus amigos.",
    highlights: {
      exercises: "+6.500 ejercicios",
      records: "Récords personales",
      ranking: "Ranking con amigos",
    },
    tabsLabel: "Acceso",
    tabs: {
      login: "Iniciar sesión",
      register: "Crear cuenta",
    },
    modes: {
      login: {
        title: "Bienvenido de nuevo",
        subtitle: "Entra para seguir con tu racha.",
        cta: "Entrar",
        pendingCta: "Entrando…",
        switchText: "¿No tienes cuenta?",
        switchCta: "Regístrate",
      },
      register: {
        title: "Crea tu cuenta",
        subtitle: "Solo necesitas un nombre de usuario y una contraseña.",
        cta: "Crear cuenta",
        pendingCta: "Creando cuenta…",
        switchText: "¿Ya tienes cuenta?",
        switchCta: "Inicia sesión",
      },
    },
    fields: {
      username: "Nombre de usuario",
      password: "Contraseña",
    },
    hints: {
      username: "De 3 a 20 caracteres: letras, números, «_» y «.»",
      password: "Mínimo 8 caracteres",
    },
  },
  validation: {
    usernameRequired: "Introduce tu nombre de usuario",
    passwordRequired: "Introduce tu contraseña",
    usernameTooShort: "Mínimo 3 caracteres",
    usernameTooLong: "Máximo 20 caracteres",
    usernameFormat:
      "Solo letras, números, «_» y «.», empezando por letra o número",
    passwordTooShort: "Mínimo 8 caracteres",
    passwordTooLong: "Máximo 128 caracteres",
  },
  errors: {
    network: "No se pudo conectar con el servidor.",
    invalidCredentials: "Usuario o contraseña incorrectos.",
    usernameTaken: "Ese nombre de usuario ya está en uso.",
    invalidRegister: "Revisa el nombre de usuario y la contraseña.",
    invalidData: "Datos no válidos.",
    server: "El servidor no responde. Inténtalo más tarde.",
    unknown: "Algo ha ido mal. Inténtalo de nuevo.",
  },
  home: {
    greeting: "Hola, {{name}}",
    level: "Nivel {{level}}",
    progressLabel: "Progreso al nivel {{level}}",
    xp: "{{current}} / {{next}} XP",
    statsLabel: "Estadísticas",
    stats: {
      sessions: "Sesiones",
      exercises: "Ejercicios",
      streak: "Racha",
    },
    streakValue: "{{count}} sem",
    loading: "Cargando…",
    loadError: "No se pudo cargar tu progreso.",
    retry: "Reintentar",
  },
  profile: {
    theme: "Tema",
    language: "Idioma",
    logout: "Cerrar sesión",
  },
  themes: {
    volt: "Volt",
    light: "Claro",
    ocean: "Océano",
  },
  placeholder: {
    text: "Esta pantalla está en construcción.",
  },
}

export type Translation = typeof es
