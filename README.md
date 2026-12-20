# 🌷 Dreamly

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=soft&color=0:0B132B,100:1C3D5A&height=180&section=header&text=Dreamly&fontSize=65&fontColor=FFFFFF&animation=fadeIn&fontAlignY=55&desc=Sleep%20Better%2C%20Live%20Better%20%E2%9C%A8&descAlignY=78&descSize=17" width="100%" />

### ✨ Pantau kualitas tidurmu, jaga ritme istirahatmu.

Aplikasi web pemantau kualitas tidur untuk membantu mahasiswa Unida Raya mengetahui apakah waktu istirahat mereka sudah cukup atau belum.

[![GitHub](https://img.shields.io/badge/GITHUB-REPOSITORY-0B132B?style=for-the-badge&logo=github&logoColor=white)](https://github.com/ImtiyazKhaldaAkifah/Dreamly)
[![Live Demo](https://img.shields.io/badge/LIVE%20DEMO-VERCEL-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://dreamly-seven.vercel.app)
[![Status](https://img.shields.io/badge/STATUS-ACTIVE-1C3D5A?style=for-the-badge)](#)
[![Made with Love](https://img.shields.io/badge/MADE%20WITH-%E2%99%A5-243B55?style=for-the-badge)](#)

</div>

---

## 🎀 About The Project

**Dreamly** adalah aplikasi web pemantau kualitas tidur yang dirancang khusus untuk membantu mahasiswa **Unida Raya** memantau apakah durasi dan kualitas tidur mereka sudah cukup atau belum.

Aplikasi ini mengusung antarmuka bertema langit malam interaktif (*MovingSky*) dengan *splash screen*, sistem autentikasi pengguna (termasuk Google OAuth), dashboard pemantauan tidur, serta fitur **streak** dan **badge** sebagai gamifikasi agar pengguna lebih termotivasi menjaga pola tidur yang sehat dan konsisten. Dreamly juga menyediakan **tips tidur bersumber** yang dikelola melalui dashboard admin.

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Login & Google OAuth | Autentikasi pengguna menggunakan email/password dan Google OAuth via Supabase |
| 🏡 Dashboard Pengguna | Halaman utama untuk memantau kualitas & durasi tidur, streak, dan badge |
| 🔥 Streak & Badge | Gamifikasi untuk memotivasi pengguna menjaga rutinitas tidur sehat |
| 💡 Sleep Tips | Tips tidur edukatif lengkap dengan sumber artikel yang bisa dibuka |
| 👩🏻‍💻 Admin Dashboard | Antarmuka khusus admin untuk mengelola konten tips tidur |
| 🌌 Interactive Night Sky UI | Tampilan bertema langit malam interaktif (`MovingSky`) dan `SplashScreen` |
| 🎨 UI Design | Antarmuka bersih, modern, dan responsif dengan Tailwind CSS |

## 🛠️ Tech Stack

<div align="center">

![React](https://img.shields.io/badge/React-0B132B?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-1C3D5A?style=for-the-badge&logo=vite&logoColor=FFD62E)
![JavaScript](https://img.shields.io/badge/JavaScript-1C3D5A?style=for-the-badge&logo=javascript&logoColor=F7DF1E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-243B55?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![HTML5](https://img.shields.io/badge/HTML5-243B55?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1B4965?style=for-the-badge&logo=css3&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-0B132B?style=for-the-badge&logo=supabase&logoColor=3ECF8E)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-1C3D5A?style=for-the-badge&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-0B132B?style=for-the-badge&logo=eslint&logoColor=white)

</div>

## 📁 Project Structure

```bash
Dreamly/
├── .claude/
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── logo-dreamly.png
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── MovingSky.jsx
│   │   └── SplashScreen.jsx
│   ├── lib/
│   │   └── supabaseClient.js
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   └── Login.jsx
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── schema.sql
├── source_tips_migration.sql
└── README.md
