# FitApp

[English](README.md) | Bahasa Indonesia

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Deploy](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml)
[![E2E Tests](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml)

Platform pelatihan kebugaran yang menghubungkan atlet dan pelatih melalui program latihan terstruktur, pelacakan sesi, dan referensi video yang tertanam langsung. Dibangun dengan Flutter dan Firebase sebagai proyek sumber terbuka bergaya protokol, di mana kontributor mendapatkan penghasilan dari kumpulan pendapatan (revenue pool).

**[Aplikasi Langsung](https://fitapp.web.app)** | **[Berkontribusi](CONTRIBUTING.md)** | **[Model Sumber Terbuka](https://fitapp.web.app/open-source)**

---

## Tangkapan Layar

| Beranda | Program | Latihan |
|---------|----------|----------|
| ![Beranda](screenshots/01_landing.png) | ![Program](screenshots/02_programs.png) | ![Latihan](screenshots/03_workouts.png) |

| Detail Latihan + YouTube | Kalender | Tampilan Pelatih |
|--------------------------|----------|------------------|
| ![Detail Latihan](screenshots/04_workout_expanded.png) | ![Kalender](screenshots/06_calendar.png) | ![Pelatih](screenshots/08_coach_athletes.png) |

## Fitur

**Untuk Atlet**
- Jelajahi dan ikuti program latihan multi-hari dengan latihan yang terstruktur
- Catat sesi dengan pelacakan per set (repetisi, beban, catatan)
- Tampilan kalender untuk latihan yang terjadwal dan yang telah selesai
- Video referensi YouTube yang tertanam langsung untuk teknik gerakan latihan

**Untuk Pelatih**
- Lihat program, latihan, dan riwayat sesi atlet yang terhubung
- Bagikan program latihan kepada atlet melalui kode undangan
- Pantau progres atlet dari sesi ke sesi

**Platform**
- Lintas platform: web, iOS, dan Android dari satu basis kode (codebase) Flutter
- Sinkronisasi real-time melalui Firebase Firestore
- Autentikasi Google dan email/kata sandi
- Langganan yang didukung oleh Stripe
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

### Akun pengujian (hanya emulator)

| Peran | Email | Kata Sandi |
|-------|-------|------------|
| Atlet | testuser@gmail.com | testpass123 |
| Pelatih | coach@gmail.com | coachpass123 |

## Arsitektur

```
fitapp/
├── lib/
│   ├── models/          # Exercise, Workout, Program, Session, CoachConnection
│   ├── services/        # Firebase Auth, Firestore, Stripe
│   ├── providers/       # State management (Provider)
│   ├── screens/         # UI screens (auth, home, programs, workouts, coach)
│   ├── widgets/         # Reusable components
│   └── theme/           # Material 3 theming
├── functions/           # Firebase Cloud Functions (Stripe, MCP server)
├── e2e/                 # Playwright end-to-end tests
├── firestore.rules      # Security rules
└── firebase.json        # Firebase config
```

## Teknologi yang Digunakan

- **Frontend**: Flutter (Dart), Provider, GoRouter
- **Backend**: Firebase (Auth, Firestore, Cloud Functions, Hosting)
- **Pembayaran**: Stripe
- **Pengujian**: Playwright (E2E), Flutter test (unit/widget)
- **CI/CD**: GitHub Actions → Firebase Hosting

## Berkontribusi

Lihat [CONTRIBUTING.md](CONTRIBUTING.md) untuk panduan pengembangan, [BOUNTIES.md](BOUNTIES.md) untuk issue berbayar (paid issues), dan [CHANGELOG.md](CHANGELOG.md) untuk riwayat rilis.

### Program Bounty

Kontributor mendapatkan penghasilan melalui kumpulan pendapatan (revenue pool). Issue dengan label `bounty` memiliki imbalan dalam dolar yang tercantum — kirimkan PR yang diterima untuk mengklaimnya. Lihat [BOUNTIES.md](BOUNTIES.md) untuk detailnya.

## Lisensi

Proyek ini dilisensikan di bawah [GNU Affero General Public License v3.0](LICENSE).

---

Dibangun dengan [Flutter](https://flutter.dev) dan [Firebase](https://firebase.google.com).
