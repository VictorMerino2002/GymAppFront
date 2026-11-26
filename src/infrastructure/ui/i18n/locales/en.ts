import type { Translation } from "./es"

export const en: Translation = {
  nav: {
    main: "Main",
    home: "Home",
    training: "Train",
    exercises: "Exercises",
    exercise: "Exercise",
    routines: "Routines",
    social: "Social",
    profile: "Profile",
  },
  layout: {
    userSummary: "Level {{level}} · {{xp}} XP",
  },
  login: {
    headline: "Every set counts.",
    lead: "Log your workouts, earn XP, keep your weekly streak and compete with your friends.",
    highlights: {
      exercises: "6,500+ exercises",
      records: "Personal records",
      ranking: "Friends leaderboard",
    },
    tabsLabel: "Access",
    tabs: {
      login: "Log in",
      register: "Sign up",
    },
    modes: {
      login: {
        title: "Welcome back",
        subtitle: "Log in to keep your streak going.",
        cta: "Log in",
        pendingCta: "Logging in…",
        switchText: "Don't have an account?",
        switchCta: "Sign up",
      },
      register: {
        title: "Create your account",
        subtitle: "All you need is a username and a password.",
        cta: "Create account",
        pendingCta: "Creating account…",
        switchText: "Already have an account?",
        switchCta: "Log in",
      },
    },
    fields: {
      username: "Username",
      password: "Password",
    },
    hints: {
      username: "3 to 20 characters: letters, numbers, “_” and “.”",
      password: "At least 8 characters",
    },
  },
  validation: {
    usernameRequired: "Enter your username",
    passwordRequired: "Enter your password",
    usernameTooShort: "At least 3 characters",
    usernameTooLong: "At most 20 characters",
    usernameFormat:
      "Only letters, numbers, “_” and “.”, starting with a letter or number",
    passwordTooShort: "At least 8 characters",
    passwordTooLong: "At most 128 characters",
  },
  errors: {
    network: "Couldn't connect to the server.",
    invalidCredentials: "Wrong username or password.",
    usernameTaken: "That username is already taken.",
    invalidRegister: "Check your username and password.",
    invalidData: "Invalid data.",
    server: "The server isn't responding. Try again later.",
    unknown: "Something went wrong. Please try again.",
  },
  home: {
    greeting: "Hi, {{name}}",
    level: "Level {{level}}",
    progressLabel: "Progress to level {{level}}",
    xp: "{{current}} / {{next}} XP",
    statsLabel: "Stats",
    stats: {
      sessions: "Sessions",
      exercises: "Exercises",
      streak: "Streak",
    },
    streakValue: "{{count}} wk",
    loading: "Loading…",
    loadError: "Couldn't load your progress.",
    retry: "Retry",
  },
  profile: {
    theme: "Theme",
    language: "Language",
    logout: "Log out",
  },
  themes: {
    volt: "Volt",
    light: "Light",
    ocean: "Ocean",
  },
  placeholder: {
    text: "This screen is under construction.",
  },
}
