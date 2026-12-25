# Pustaka Latihan

Sumber data: `app/src/lib/exercises.ts`

## Bagaimana pustaka dikelola

Pustaka ini dikelola secara terpusat — hanya admin yang dapat menambah, mengubah, atau menghapus latihan. Admin adalah pengguna yang token ID-nya memiliki custom claim `admin: true`. Aturan keamanan Firestore (`firestore.rules`) menolak penulisan ke koleksi `exercises` dari pengguna lain, dan antarmuka menyembunyikan kontrol pengelolaan pustaka bagi non-admin.

Untuk menjadikan diri Anda admin, jalankan skrip pemberian hak admin terhadap proyek Firebase Anda:

```bash
cd app
FIREBASE_SERVICE_ACCOUNT=./service-account.json npm run set-admin -- you@example.com
```

Custom claim tersebut akan berlaku pada penyegaran token berikutnya, jadi keluar lalu masuk kembali setelah menjalankannya.

## Pengisian awal (seeding)

Pustaka bawaan berisi lebih dari 100 latihan yang mencakup kelompok otot utama (dada, punggung, kaki, bahu, lengan, core, dan kardio). Latihan-latihan ini diisikan (seed) ke Firestore saat pertama kali dijalankan dengan:

```bash
cd app
FIREBASE_SERVICE_ACCOUNT=./service-account.json npm run seed-exercises
```

Proses seeding bersifat idempoten — menjalankannya lagi akan menggabungkan katalog bawaan ke dalam koleksi yang sudah ada tanpa membuat duplikat. Latihan yang Anda tambahkan sendiri di aplikasi tidak akan terpengaruh.

## Menambah latihan

Sebagai admin, gunakan tombol **+ Add** di layar Exercises untuk membuat latihan baru. Setiap latihan memiliki:

- **Name** — nama tampilan (mis. “Barbell Back Squat”)
- **Muscle group** — digunakan untuk pengelompokan dan penyaringan
- **YouTube URL** — opsional; ditampilkan sebagai thumbnail video di kartu latihan

## Mengedit dan menghapus

Admin dapat mengedit nama, kelompok otot, atau URL YouTube dari latihan mana pun, atau menghapusnya sepenuhnya. Perubahan langsung berlaku untuk semua pengguna karena pustaka dibagikan secara global.

> Catatan: menghapus latihan tidak mengubah sesi latihan yang sudah tercatat — sesi tersebut menyimpan salinan nama latihan pada saat sesi dibuat.
