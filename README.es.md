# FitApp

[English](README.md) | Español

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Deploy](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml)
[![E2E Tests](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml)

Una plataforma de entrenamiento físico que conecta a deportistas y entrenadores mediante programas de entrenamiento estructurados, registro de sesiones y videos de referencia integrados. Está construida con Flutter y Firebase como un proyecto de código abierto estilo protocolo, en el que las personas contribuidoras ganan desde el fondo de ingresos.

**[Aplicación en vivo](https://fitapp.web.app)** | **[Contribuir](CONTRIBUTING.md)** | **[Modelo de código abierto](https://fitapp.web.app/open-source)**

---

## Capturas de pantalla

| Inicio | Programas | Entrenamientos |
|---------|----------|----------|
| ![Inicio](screenshots/01_landing.png) | ![Programas](screenshots/02_programs.png) | ![Entrenamientos](screenshots/03_workouts.png) |

| Detalle del entrenamiento + YouTube | Calendario | Vista del entrenador |
|--------------------------|----------|------------|
| ![Detalle del entrenamiento](screenshots/04_workout_expanded.png) | ![Calendario](screenshots/06_calendar.png) | ![Entrenador](screenshots/08_coach_athletes.png) |

## Funciones

**Para deportistas**
- Explorar y seguir programas de entrenamiento de varios días con ejercicios estructurados
- Registrar sesiones con seguimiento por serie (repeticiones, peso, notas)
- Vista de calendario de entrenamientos programados y completados
- Videos de referencia de YouTube integrados para la técnica de los ejercicios

**Para entrenadores**
- Ver los programas, entrenamientos e historial de sesiones de las personas deportistas conectadas
- Compartir programas de entrenamiento con deportistas mediante códigos de invitación
- Supervisar el progreso de cada deportista entre sesiones

**Plataforma**
- Multiplataforma: web, iOS y Android desde una sola base de código Flutter
- Sincronización en tiempo real mediante Firebase Firestore
- Autenticación con Google y con correo electrónico/contraseña
- Suscripciones con Stripe
- Herramientas MCP para flujos de entrenamiento asistidos por IA (Claude, ChatGPT, etc.)

## Inicio rápido

```bash
# Clone and install
git clone https://github.com/nick-transition/fitapp.git
cd fitapp
flutter pub get
npm install --prefix functions

# Start Firebase emulators and seed test data
firebase emulators:start &
node scripts/seed_emulator.js

# Run the app
flutter run -d chrome --dart-define=USE_EMULATORS=true
```

### Cuentas de prueba (solo emulador)

| Rol    | Correo                | Contraseña      |
|---------|----------------------|---------------|
| Deportista | testuser@gmail.com   | testpass123   |
| Entrenador   | coach@gmail.com      | coachpass123  |

## Arquitectura

```
fitapp/
├── lib/
│   ├── models/          # Exercise, Workout, Program, Session, CoachConnection
│   ├── screens/         # All app screens (home, detail, edit, calendar, coach)
│   ├── services/        # Firebase auth, Firestore, Stripe billing
│   ├── widgets/         # VideoLinkTile, WorkoutCard, SessionCard, etc.
│   └── utils/           # YouTube URL parsing, helpers
├── functions/           # Firebase Cloud Functions (TypeScript)
│   └── src/             # Stripe webhooks, MCP tools, OAuth
├── e2e/                 # Playwright e2e tests with video + screenshot capture
├── scripts/
│   ├── seed_emulator.js # Seed Firebase emulators with test data
│   └── run_e2e.sh       # One-command e2e: emulators + seed + build + Playwright
└── .github/workflows/
    ├── deploy.yml       # Auto-deploy to Firebase Hosting on merge to main
    ├── pr-check.yml     # Build + analyze on PRs
    └── e2e.yml          # Playwright e2e tests + screenshot artifacts on PRs
```

**Stack:** Flutter 3.41 · Firebase (Auth, Firestore, Hosting, Functions) · Stripe · Playwright · GitHub Actions

## Pruebas

```bash
# Run everything with one command (starts emulators, seeds, builds, runs Playwright)
./scripts/run_e2e.sh

# Or run Playwright tests individually (requires built web app + running emulators)
flutter build web --dart-define=USE_EMULATORS=true
npx playwright test e2e/ --reporter=list

# Firestore security-rules tests (starts its own emulator)
npm run test:rules
```

Las pruebas E2E graban un video de cada ejecución y capturan pantallas de cada pantalla principal. Los videos y las capturas se suben como artefactos de CI en cada PR.

## Contribuir

Las personas contribuidoras ganan desde el fondo de ingresos de FitApp: el 25 % de los ingresos por suscripciones se distribuye mensualmente según los puntos de contribución.

Algunos elementos del roadmap también tienen **recompensas** de monto fijo pagadas mediante un patrocinio único de [GitHub Sponsors](https://github.com/sponsors) al fusionar el PR, adicionales a los puntos del fondo de ingresos. Consulta [BOUNTIES.md](BOUNTIES.md).

Consulta [CONTRIBUTING.md](CONTRIBUTING.md) para conocer el modelo de puntuación de contribuciones, los estándares de uso de IA y las guías de código.

## Licencia

AGPL-3.0 — consulta [LICENSE](LICENSE).
