# FitApp

[English](README.md) | Bahasa Indonesia

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Deploy](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml)
[![E2E Tests](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml)

Platform pelatihan kebugaran yang menghubungkan atlet dan pelatih melalui program latihan terstruktur, pelacakan sesi, dan referensi video sebaris. Dibangun dengan Flutter dan Firebase sebagai proyek sumber terbuka bergaya protokol, di mana kontributor mendapatkan penghasilan dari kumpulan pendapatan.

**[Aplikasi Langsung](https://fitapp.web.app)** | **[Berkontribusi](CONTRIBUTING.md)** | **[Model Sumber Terbuka](https://fitapp.web.app/open-source)**

---

## Tangkapan Layar

| Beranda | Program | Latihan |
|---------|----------|----------|
| ![Beranda](screenshots/01_landing.png) | ![Program](screenshots/02_programs.png) | ![Latihan](screenshots/03_workouts.png) |

| Detail Latihan + YouTube | Kalender | Tampilan Pelatih |
|--------------------------|----------|------------|
| ![Detail Latihan](screenshots/04_workout_expanded.png) | ![Kalender](screenshots/06_calendar.png) | ![Pelatih](screenshots/08_coach_athletes.png) |

## Fitur

**Untuk Atlet**
- Jelajahi dan ikuti program latihan multi-hari dengan latihan terstruktur
- Catat sesi dengan pelacakan per set (repetisi, beban, catatan)
- Tampilan kalender untuk latihan yang terjadwal dan telah selesai
- Video referensi YouTube sebaris untuk bentuk latihan

**Untuk Pelatih**
- Lihat program, latihan, dan riwayat sesi atlet yang terhubung
- Bagikan program latihan kepada atlet melalui kode undangan
- Pantau kemajuan atlet lintas sesi

**Platform**
- Lintas platform: web, iOS, Android dari satu basis kode Flutter
- Sinkronisasi waktu nyata melalui Firebase Firestore
- Autentikasi Google dan email/kata sandi
- Langganan bertenaga Stripe
- Alat MCP untuk alur kerja pelatihan berbantuan AI (Claude, ChatGPT, dll.)

## Mulai Cepat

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

### Akun uji (emulator saja)

| Peran    | Email                | Kata Sandi      |
|---------|----------------------|---------------|
| Atlet | testuser@gmail.com   | testpass123   |
| Pelatih   | coach@gmail.com      | coachpass123  |

## Arsitektur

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

## Pengujian

```bash
# Run everything with one command (starts emulators, seeds, builds, runs Playwright)
./scripts/run_e2e.sh

# Or run Playwright tests individually (requires built web app + running emulators)
flutter build web --dart-define=USE_EMULATORS=true
npx playwright test e2e/ --reporter=list

# Firestore security-rules tests (starts its own emulator)
npm run test:rules
```

Tes E2E merekam video setiap sesi pengujian dan menangkap tangkapan layar setiap layar utama. Video dan tangkapan layar diunggah sebagai artefak CI pada setiap PR.

## Berkontribusi

Kontributor mendapatkan penghasilan dari kumpulan pendapatan FitApp, 25% dari pendapatan langganan didistribusikan setiap bulan berdasarkan poin kontribusi.

Item peta jalan terpilih juga memiliki **imbalan** nominal tetap yang dibayarkan melalui sponsor satu kali [GitHub Sponsors](https://github.com/sponsors) pada saat PR digabungkan, bersifat tambahan terhadap poin kumpulan pendapatan. Lihat [BOUNTIES.md](BOUNTIES.md).

Lihat [CONTRIBUTING.md](CONTRIBUTING.md) untuk model penilaian kontributor, standar penggunaan AI, dan panduan kode.

## Lisensi

AGPL-3.0 — lihat [LICENSE](LICENSE).
