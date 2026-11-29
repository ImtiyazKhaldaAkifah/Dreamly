🌙 Dreamly
Sistem Informasi Pencatatan Kualitas Tidur dan Analisis Kendala Begadang Mahasiswa Berbasis Web
Dreamly membantu mahasiswa mencatat waktu tidur, mengenali kebiasaan begadang, dan memahami faktor penyebabnya melalui skor tidur, lencana pencapaian, grafik, serta tips solutif. Antarmuka bertema Midnight Dreamy (indigo malam, aksen kuning bulan, kartu pastel).
> Proyek mata kuliah Pemrograman Web Fullstack
> **Penyusun:** Imtiyaz Khalda Akifah (452024618088)
> **Dosen pengampu:** Al-Ustadz Moch. Nasheh Annafi, S.Kom., M.Kom.
> Program Studi Teknik Informatika, Fakultas Sains dan Teknologi, Universitas Darussalam Gontor
---
✨ Fitur
Mahasiswa
Catat waktu tidur dan bangun (mendukung tidur yang melewati tengah malam)
Pilih mood harian dengan emoji
Tag penyebab begadang: Tugas/Laprak, Game, Sosial Media, Overthinking, Lainnya
Catatan kendala pribadi
Durasi dan Sleep Score otomatis
Lencana: Pemula, Streak 3, Tidur Cukup (dengan bar progres)
Grafik penyebab begadang, insight, dan tips solutif
Riwayat catatan (hanya milik sendiri)
Admin
Analitik agregat tingkat kampus (tanpa membuka catatan individual)
Kelola tips kesehatan (tambah dan hapus)
Verifikasi pengguna
🧰 Teknologi
Bagian	Teknologi
Frontend	React 19, Vite, Tailwind CSS 3, Framer Motion, Lucide React
Backend & Database	Supabase (PostgreSQL)
Autentikasi	Supabase Auth (email + password; Google OAuth2 disiapkan)
Keamanan	RBAC (Mahasiswa & Admin) + Row Level Security (RLS)
CI/CD	GitHub Actions → Vercel (direncanakan)
📁 Struktur Proyek
```
dreamly-app/
├── public/                  # logo, favicon
├── src/
│   ├── components/          # SplashScreen, MovingSky
│   ├── lib/
│   │   ├── supabaseClient.js
│   │   └── sleep.js         # logika durasi, skor, streak, lencana
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx        # dashboard Mahasiswa
│   │   └── AdminDashboard.jsx   # dashboard Admin
│   ├── App.jsx              # sesi + routing berdasarkan role
│   └── main.jsx
├── supabase/
│   └── schema.sql           # tabel, RLS, trigger, fungsi agregat
├── .env                     # TIDAK di-commit
└── package.json
```
🚀 Menjalankan di Komputer Lokal
1. Prasyarat
Node.js (versi LTS)
Akun Supabase dan satu project
2. Instal dependensi
```bash
cd dreamly-app
npm install
```
3. Konfigurasi environment
Buat file `.env` di folder `dreamly-app`:
```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxx
```
Ambil nilainya dari Supabase → Project Settings → API. Gunakan Publishable key, bukan Secret key. Pastikan `.env` ada di `.gitignore`.
4. Siapkan database
Buka Supabase → SQL Editor → New query, paste seluruh isi `supabase/schema.sql`, lalu klik Run. Ini membuat tabel `profiles`, `sleep_logs`, `tips`, kebijakan RLS, trigger profil otomatis, dan fungsi analitik agregat. Jalankan sebelum mendaftar akun pertama.
Untuk pengujian, matikan Confirm email di Authentication → Sign In / Providers → Email.
5. Jalankan aplikasi
```bash
npm run dev
```
Buka `http://localhost:5173`.
6. Membuat akun Admin
Role Admin tidak bisa dipilih dari aplikasi. Daftar dulu sebagai mahasiswa, lalu jalankan di SQL Editor:
```sql
update public.profiles set role = 'admin' where email = 'email-kamu@example.com';
```
Logout lalu login kembali.
Perintah lain
```bash
npm run build     # build produksi
npm run preview   # pratinjau hasil build
npm run lint      # pemeriksaan ESLint
```
🧮 Logika Sleep Score
Penilaian berbasis aturan if-else dengan target tidur dewasa 7–9 jam (mengacu pada Kemenkes RI).
Durasi tidur	Skor	Label
7 – 9 jam	100	Optimal
6 – <7 atau >9 – 10 jam	80	Cukup
5 – <6 jam	60	Kurang
4 – <5 jam	40	Sangat kurang
di luar rentang di atas	20	Sangat kurang
Durasi dihitung dengan memperhitungkan waktu bangun di hari berikutnya (contoh: 23:00 → 06:00 = 7 jam).
Skor adalah indikator aplikasi untuk evaluasi kebiasaan, bukan diagnosis medis.
🏅 Lencana
Lencana	Syarat
Pemula	Mencatat tidur pertama kali
Streak 3	Mencatat tiga hari berturut-turut
Tidur Cukup	Lima malam dengan durasi 7–9 jam
🔐 RBAC dan Privasi
Akses	Mahasiswa	Admin
Kelola catatan tidur pribadi	✅	❌
Lihat skor, lencana, grafik, insight pribadi	✅	❌
Lihat tips kesehatan	✅	✅
Kelola tips kesehatan	❌	✅
Verifikasi pengguna	❌	✅
Lihat analitik agregat kampus	❌	✅
Baca catatan atau skor individual mahasiswa	❌	❌
Keamanan diterapkan di database melalui Row Level Security, bukan hanya dengan menyembunyikan menu:
`sleep_logs` hanya bisa dibaca dan diubah oleh pemiliknya.
Role disimpan di tabel `profiles` dan selalu bernilai `mahasiswa` saat pendaftaran. Hanya admin yang sah yang dapat mengubah data profil.
Analitik kampus diambil lewat fungsi database (`campus_summary`, `campus_tag_stats`) yang hanya mengembalikan data agregat dan hanya bisa dipakai admin.
Kunci rahasia (Secret key) tidak boleh ada di kode frontend maupun repositori.
🗺️ Status Pengembangan
[x] Skema database, RLS, dan fungsi agregat
[x] Login email + password
[x] Dashboard Mahasiswa (catat tidur, skor, lencana, grafik, tips, riwayat)
[x] Dashboard Admin (analitik agregat, verifikasi, kelola tips)
[ ] Login Google OAuth2 (kode siap; aktifkan `GOOGLE_ENABLED` di `Login.jsx` setelah provider Google dikonfigurasi di Supabase)
[ ] Pengujian otomatis (Vitest)
[ ] CI/CD GitHub Actions → Vercel
🔄 Rencana CI/CD
Setiap push atau pull request akan memicu GitHub Actions untuk menjalankan linting → testing → build. Jika seluruh tahap lolos, aplikasi dideploy otomatis ke Vercel. Token dan variabel sensitif disimpan di GitHub Secrets dan Environment Variables Vercel.
📄 Lisensi
Proyek ini dibuat untuk keperluan akademik.
