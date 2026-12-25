# FitApp

[English](README.md) | Bahasa Indonesia

Aplikasi pelacakan kebugaran yang dibangun dengan Flutter dan Firebase, dirancang untuk pengguna maupun pelatih (coach). Lacak program latihan, catat sesi, pantau progres, dan bagikan program dengan pelatih Anda.

## Fitur

### Untuk Pengguna
- **Program Latihan** — Buat dan kelola program latihan terstruktur dengan hari, latihan, set, repetisi, dan beban
- **Pelacakan Sesi** — Catat setiap sesi latihan dengan beban, repetisi, RPE, dan catatan yang sebenarnya; status set dihitung secara otomatis
- **Katalog Latihan** — Jelajahi katalog latihan global yang dikurasi, lengkap dengan video referensi YouTube untuk setiap gerakan
- **Lacak Progres** — Lihat riwayat sesi dan lacak progres kekuatan Anda dari waktu ke waktu
- **Latihan Kustom** — Buat latihan Anda sendiri selain yang ada di katalog global

### Untuk Pelatih
- **Bagikan Program** — Bagikan program latihan kepada klien berdasarkan nama pengguna (username)
- **Tetapkan Program** — Klien dapat menerima program yang dibagikan dan mulai melacaknya
- **Kelola Klien** — Lihat dan kelola daftar klien Anda

## Teknologi yang Digunakan

- **Flutter** — Framework UI lintas platform (iOS, Android, Web, Desktop)
- **Firebase Auth** — Autentikasi email/kata sandi
- **Cloud Firestore** — Basis data NoSQL real-time untuk program, sesi, dan data pengguna
- **Firebase Storage** — Penyimpanan berkas untuk aset pengguna
- **Provider** — Manajemen state
- **GoRouter** — Navigasi deklaratif
- **fl_chart** — Visualisasi progres

## Memulai

### Prasyarat

- Flutter SDK (3.x atau yang lebih baru)
- Proyek Firebase dengan Auth, Firestore, dan Storage yang telah diaktifkan

### Pengaturan

1. Klon repositori ini
   ```bash
   git clone https://github.com/nick-transition/fitapp.git
   cd fitapp
   ```

2. Pasang dependensi
   ```bash
   flutter pub get
   ```

3. Konfigurasikan Firebase
   - Buat proyek di [Firebase Console](https://console.firebase.google.com/)
   - Aktifkan **Email/Password** di Authentication
   - Buat basis data **Cloud Firestore**
   - Aktifkan **Firebase Storage**
   - Jalankan `flutterfire configure` untuk membuat berkas `lib/firebase_options.dart` Anda, atau salin `lib/firebase_options.dart.example` ke `lib/firebase_options.dart` dan isi dengan konfigurasi proyek Anda sendiri (lihat [docs/firebase-setup.md](docs/firebase-setup.md) untuk panduan lengkapnya)

4. Deploy aturan keamanan Firestore
   ```bash
   firebase deploy --only firestore:rules,storage
   ```

5. Jalankan aplikasi
   ```bash
   flutter run
   ```

### Menjalankan di Web

```bash
flutter run -d chrome
```

### Membangun untuk Rilis

```bash
# Android
flutter build apk --release

# iOS
flutter build ios --release

# Web
flutter build web --release
```

## Struktur Proyek

```
lib/
├── models/          # Data models (User, Program, Exercise, Session)
├── services/        # Firebase services (Auth, Firestore)
├── providers/       # State management (Provider)
├── screens/         # UI screens
│   ├── auth/        # Login, register
│   ├── home/        # Dashboard
│   ├── programs/    # Program list, detail, editor
│   ├── session/     # Workout session tracking
│   ├── exercises/   # Exercise catalog
│   └── coach/       # Coach features
├── widgets/         # Reusable UI components
├── theme/           # App theming
└── utils/           # Helpers and constants
```

## Model Data

- **Users** — Profil, nama pengguna (username), daftar klien pelatih
- **Programs** — Program latihan dengan struktur hari/latihan/set yang tertanam di dalamnya
- **Sessions** — Sesi yang dicatat dengan set yang sebenarnya, yang terhubung ke program dan hari
- **Exercises** — Katalog global (hanya-baca) + latihan kustom per pengguna
- **SharedPrograms** — Program yang dibagikan dari pelatih ke klien

## Berkontribusi

Kontribusi sangat diterima! Lihat [CONTRIBUTING.md](CONTRIBUTING.md) untuk panduan memulai, dan [BOUNTIES.md](BOUNTIES.md) untuk daftar issue berbayar (paid bounty issues) yang sedang terbuka.

## Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE).
