# Gym Web

Frontend de la aplicación Gym: una SPA instalable como PWA para explorar ejercicios, gestionar sesiones y rutinas, entrenar registrando series, seguir el progreso y relacionarse con amigos.

## Stack

- React 19, TypeScript 6, Vite 8
- Tailwind CSS 4, shadcn (estilo `base-nova`) sobre `@base-ui/react`, iconos `lucide-react`
- TanStack Query para el estado del servidor
- React Router 8 con rutas cargadas de forma diferida
- React Hook Form + Zod para formularios
- i18next con detección de idioma (español e inglés)

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo contra la API desplegada (`.env.development`) |
| `npm run dev:local` | Servidor de desarrollo contra la API local (`.env.api-local`) |
| `npm run build` | Comprobación de tipos y build de producción en `dist/` |
| `npm run preview` | Sirve el build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier (con ordenación de clases de Tailwind) |
| `npm run typecheck` | `tsc --noEmit` |

## Configuración

| Variable | Descripción |
| --- | --- |
| `VITE_API_URL` | URL base de la API |

En modo `api-local`, `VITE_API_URL=/api` y Vite redirige `/api/*` a `http://localhost:8080` quitando el prefijo.

## Arquitectura

```
src/
├── domain/
│   ├── entities/          Exercise, Session, Routine, Profile, Workout,
│   │                      ExerciseHistory, Social, borradores de formularios…
│   └── value_objects/     Muscle, Equipment, ExerciseCategory, DifficultyLevel,
│                          AuthTokens, Page, Upload…
├── application/
│   ├── ports/             Interfaces de API, TokenStorage, WorkoutStorage,
│   │                      RestNotifier, Sharer
│   └── use_cases/         Un caso de uso por acción, agrupados por módulo
└── infrastructure/
    ├── adapters/          Implementaciones HTTP, localStorage, notificaciones
    │                      y Web Share del navegador
    ├── bootstrap/         dependencies.ts: instancia adaptadores y casos de uso
    ├── http/              Cliente HTTP, errores y query strings
    └── ui/
        ├── components/    Componentes reutilizables
        ├── pages/         Una carpeta por página
        ├── hooks/         Hooks de datos (React Query) y utilidades
        ├── i18n/          Configuración y traducciones (es, en)
        ├── lib/           Formato, PWA, utilidades
        ├── router.tsx
        └── main.tsx
```

La UI nunca llama a la API directamente: usa casos de uso de `application`, que dependen de puertos implementados en `infrastructure/adapters`.

### Componentes

Cada componente y página vive en su propia carpeta con tres archivos:

```
favorite-button/
├── component.tsx     Vista (JSX)
├── script.ts         Tipos y lógica
└── style.module.css  Estilos con @apply de Tailwind
```

Los componentes base de shadcn están en `infrastructure/ui/components/ui/`. Para añadir uno:

```bash
npx shadcn@latest add <componente>
```

## Rutas

| Ruta | Página |
| --- | --- |
| `/login` | Acceso y registro |
| `/` | Inicio |
| `/train` | Entrenar: siguiente sesión de la rutina activa |
| `/train/:sessionId` | Entreno en curso (pantalla completa) |
| `/exercises`, `/exercises/:exerciseId` | Catálogo y detalle de ejercicio |
| `/sessions/new`, `/sessions/:sessionId`, `/sessions/:sessionId/edit` | Sesiones |
| `/routines`, `/routines/new`, `/routines/:routineId`, `/routines/:routineId/edit` | Rutinas |
| `/social` | Feed, amigos y clasificación |
| `/users/:userId` | Perfil público |
| `/profile` | Perfil propio, progreso y ajustes |

`RequireAuth` protege las rutas privadas y `PublicOnly` redirige fuera del login si ya hay sesión.

## PWA

`public/` contiene `manifest.webmanifest`, `sw.js` e iconos. Durante el entreno se usan notificaciones para avisar del fin del descanso y el progreso del entreno se guarda en local.

## Despliegue

```bash
./deploy.sh [stage] [region]
```

Por defecto `dev` y `eu-west-1`. El script:

1. Lee `HttpApiUrl` del stack `gym-api-<stage>` si no se define `VITE_API_URL`.
2. Despliega la infraestructura (bucket S3 privado, CloudFront con OAC y función de reescritura SPA).
3. Compila y sube `dist/`: los assets con hash con caché inmutable y `index.html`, `sw.js` y `manifest.webmanifest` sin caché.
4. Invalida esos archivos en CloudFront.

Variables opcionales:

| Variable | Descripción |
| --- | --- |
| `VITE_API_URL` | URL de la API |
| `WEB_DOMAIN` | Dominio personalizado |
| `WEB_CERTIFICATE_ARN` | Certificado ACM en `us-east-1` para `WEB_DOMAIN` |

La URL resultante debe estar en los orígenes CORS de la API para ese stage.
