# FitApp

[English](README.md) | Bahasa Indonesia

[![CI](https://github.com/nick-transition/fitapp/actions/workflows/ci.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Flutter](https://img.shields.io/badge/Flutter-3.x-02569B?logo=flutter)](https://flutter.dev)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com)

Aplikasi pelacakan kebugaran yang dibangun dengan **Flutter** dan **Firebase** — program latihan, pencatatan sesi, berbagi program dengan pelatih (coach), dan referensi latihan dari YouTube. Berjalan di Android, iOS, dan Web dari satu basis kode (codebase).

## Tangkapan Layar

| Dasbor | Program | Sesi |
|---|---|---|
| ![Dasbor](screenshots/dashboard.png) | ![Program](screenshots/programs.png) | ![Sesi](screenshots/session.png) |

## Fitur

### Untuk atlet
- **Program latihan** — buat program terstruktur dengan hari, latihan, set, repetisi, dan beban target
- **Pencatatan sesi** — catat beban/repetisi/RPE yang sebenarnya untuk setiap set; status set (selesai/gagal) dihitung secara otomatis
- **Katalog latihan** — katalog global yang dikurasi dengan tautan video YouTube untuk setiap gerakan, ditambah latihan kustom Anda sendiri
- **Progres** — riwayat sesi dan grafik kekuatan dari waktu ke waktu (`fl_chart`)

### Untuk pelatih
- **Berbagi program** — bagikan program kepada klien berdasarkan nama pengguna (username); klien menerima dan mulai melacaknya
- **Manajemen klien** — kelola daftar klien dan lihat program yang telah Anda tetapkan

## Teknologi yang Digunakan

| Lapisan | Pilihan |
|---|---|
| UI | Flutter (Material 3), `provider` untuk manajemen state, `go_router` untuk navigasi |
| Autentikasi | Firebase Auth (email/kata sandi) |
| Basis data | Cloud Firestore (aturan keamanan per pengguna di `firestore.rules`) |
| Penyimpanan | Firebase Storage (`storage.rules`) |
| Grafik | `fl_chart` |

## Mulai Cepat

### Prasyarat
- Flutter SDK 3.x (`flutter --version`)
- Proyek Firebase dengan **Authentication (Email/Password)**, **Cloud Firestore**, dan **Storage** yang telah diaktifkan

### 1. Klon dan pasang
```bash
git clone https://github.com/nick-transition/fitapp.git
cd fitapp
flutter pub get
```

### 2. Pengaturan Firebase
Berkas `lib/firebase_options.dart` **tidak** disertakan di repositori ini (berkas tersebut berisi kunci API per proyek). Buat berkas itu untuk proyek Anda sendiri:

```bash
# install the FlutterFire CLI once
dart pub global activate flutterfire_cli

# generate lib/firebase_options.dart for your Firebase project
flutterfire configure
```

Atau salin templatnya dan isi secara manual:
```bash
cp lib/firebase_options.dart.example lib/firebase_options.dart
```

Panduan lengkap, termasuk aturan keamanan Firestore/Storage dan konfigurasi platform: **[docs/firebase-setup.md](docs/firebase-setup.md)**.

> [!NOTE]
> Kunci API Firebase untuk aplikasi klien bukanlah rahasia dengan sendirinya — keamanan diberlakukan oleh aturan Firestore/Storage. Namun, kami tetap tidak menyertakan konfigurasi proyek di repositori agar setiap orang dapat menjalankan aplikasi ini dengan backend mereka sendiri.

### 3. Mengisi data contoh (seeding)
Akun pengujian dan data contoh dibuat dengan skrip seed (lihat [docs/firebase-setup.md](docs/firebase-setup.md#seed-sample-data)):
```bash
node scripts/seed_test_data.js
```

### 4. Menjalankan
```bash
flutter run              # connected device / emulator
flutter run -d chrome    # web
```

### Akun pengujian
Setelah seeding, Anda dapat masuk dengan:

| Peran | Email | Kata Sandi |
|---|---|---|
| Atlet | `athlete@test.com` | `test1234` |
| Pelatih | `coach@test.com` | `test1234` |

## Struktur Proyek

```
lib/
├── models/       # User, Program, Exercise, Session
├── services/     # Firebase Auth + Firestore access
├── providers/    # State management (Provider)
├── screens/      # auth, home, programs, session, exercises, coach
├── widgets/      # Reusable UI components
├── theme/        # App theming
└── utils/        # Helpers and constants
docs/             # Setup guides
scripts/          # Seed / maintenance scripts
```

## Model Data

- **Users** — profil, nama pengguna (username), daftar klien pelatih
- **Programs** — struktur hari/latihan/set yang tertanam di dalamnya
- **Sessions** — set yang sebenarnya telah dicatat, terhubung ke program + hari
- **Exercises** — katalog global (hanya-baca) + latihan kustom per pengguna
- **SharedPrograms** — penetapan program dari pelatih ke klien

## Bounty & Berkontribusi

Kontribusi sangat diterima — dan banyak di antaranya **berbayar**. Lihat:

- **[BOUNTIES.md](BOUNTIES.md)** — daftar issue berbayar (paid bounty issues) yang sedang terbuka dan cara mengklaimnya
- **[CONTRIBUTING.md](CONTRIBUTING.md)** — pengaturan pengembangan, konvensi commit, dan panduan PR
- **[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)**

## Lisensi

[MIT](LICENSE)
