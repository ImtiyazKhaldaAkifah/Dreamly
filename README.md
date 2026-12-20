# 🌷 Dreamly

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=soft&color=0:0B132B,100:1C3D5A&height=180&section=header&text=Dreamly&fontSize=65&fontColor=FFFFFF&animation=fadeIn&fontAlignY=55&desc=Turning%20ideas%20into%20reality%20%E2%9C%A8&descAlignY=78&descSize=17" width="100%" />

### ✨ A little space for big dreams.

A modern web application built with creativity, simplicity, and thoughtful design.

[![GitHub](https://img.shields.io/badge/GITHUB-REPOSITORY-0B132B?style=for-the-badge&logo=github&logoColor=white)](https://github.com/ImtiyazKhaldaAkifah/Dreamly)
[![Status](https://img.shields.io/badge/STATUS-IN%20DEVELOPMENT-1C3D5A?style=for-the-badge)](#)
[![Made with Love](https://img.shields.io/badge/MADE%20WITH-%E2%99%A5-243B55?style=for-the-badge)](#)

</div>

---

## 🎀 About The Project

**Dreamly** is a web development project focused on creating a clean, intuitive, and user-friendly digital experience.

Built with attention to interface design and functionality, Dreamly aims to bring ideas to life through a simple yet engaging web experience.

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Login | User login interface |
| 🏡 Dashboard | Main application dashboard |
| 👩🏻‍💻 Admin Dashboard | Dedicated administrator interface |
| 🎨 UI Design | Clean and modern user interface |

## 🛠️ Tech Stack

<div align="center">

![React](https://img.shields.io/badge/React-0B132B?style=for-the-badge&logo=react&logoColor=61DAFB)
![JavaScript](https://img.shields.io/badge/JavaScript-1C3D5A?style=for-the-badge&logo=javascript&logoColor=F7DF1E)
![HTML5](https://img.shields.io/badge/HTML5-243B55?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1B4965?style=for-the-badge&logo=css3&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-0B132B?style=for-the-badge&logo=eslint&logoColor=white)

</div>

## 📁 Project Structure

```bash
Dreamly/
├── .claude/
├── public/
├── src/
├── AdminDashboard.jsx
├── App.jsx
├── Dashboard.jsx
├── Login.jsx
├── index.html
├── package.json
├── package-lock.json
├── eslint.config.js
└── README.md
```

## 🚀 Getting Started

**1. Clone the repository**

```bash
git clone https://github.com/ImtiyazKhaldaAkifah/Dreamly.git
```

**2. Navigate to the project**

```bash
cd Dreamly
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

## 🔐 Admin Login

Halaman login admin tersedia di `/admin`. Buat akun terlebih dahulu melalui halaman pengguna, lalu ubah role akun tersebut menjadi `admin` melalui Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin'
where email = 'email-admin@example.com';
```

Login admin hanya menerima akun yang role-nya sudah `admin`; pendaftaran akun tidak tersedia dari halaman tersebut. Jangan memberi role admin melalui form publik.

## Menambahkan tips dengan sumber

Masuk ke `/admin`, pilih **Kelola tips**, lalu isi kategori, judul, ringkasan tips, nama sumber, dan URL artikel. Tulis ringkasan dengan kata-kata sendiri, cantumkan sumber yang bisa dibuka, dan pastikan isi tips sesuai kategorinya. Prioritaskan panduan kesehatan tepercaya; tips Dreamly bersifat edukatif dan bukan diagnosis.

Untuk memperbarui lima tips awal yang sudah ada dan menambahkan kolom URL sumber ke database lama, jalankan isi [source_tips_migration.sql](./source_tips_migration.sql) sekali di **Supabase SQL Editor**. Instalasi baru mendapatkan tips bersumber ini dari `schema.sql`.

## 🔑 Login Google dengan Supabase

Aktifkan Google OAuth di Supabase:

1. Buka Supabase Dashboard, lalu masuk ke **Authentication > Providers > Google**.
2. Masukkan Google Client ID dan Client Secret dari Google Cloud Console.
3. Salin **Callback URL** dari bagian Google di Supabase, lalu tambahkan sebagai Authorized redirect URI di Google Cloud Console.
4. Di Supabase, buka **Authentication > URL Configuration**.
5. Untuk development lokal, set **Site URL** ke `http://localhost:5173` dan tambahkan `http://localhost:5173/**` ke **Redirect URLs**. Pastikan aplikasi dibuka dari `http://localhost:5173`, bukan port lain.
6. Tambahkan URL produksi aplikasi ke **Redirect URLs**, misalnya:
   - `https://domain-produksimu/`

Jangan isi callback Google dengan URL localhost. **Authorized redirect URI** di Google Cloud harus tetap memakai Callback URL Supabase dari konfigurasi provider Google.

Setelah provider aktif, tombol **Lanjut dengan Google** pada halaman pengguna akan membuka login Google dan membuat profil lewat trigger `handle_new_user` di `schema.sql`.

## 🌙 Development Journey

Dreamly is a work in progress. This project continues to evolve through creativity, experimentation, and continuous improvement.

Every little detail matters. Every idea has the potential to become something meaningful.

---

<div align="center">

### 🌌 Dream big. Build beautifully.

**Made with ♡ by Imtiyaz Khalda Akifah**

[GitHub Profile](https://github.com/ImtiyazKhaldaAkifah)

<sub>© 2026 Dreamly. All rights reserved.</sub>

</div>
