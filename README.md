# Sijago — Versi 2 (React + Vite)

**Sistem Informasi, Jurnal, dan Agenda Guru Mengajar** berbasis web modern menggunakan React, Vite, dan Supabase.

## Fitur Utama
- **Dashboard & Agenda:** Ringkasan jadwal mengajar harian dan pengingat agenda guru.
- **Jurnal Mengajar:** Pencatatan materi, capaian pembelajaran, dan dokumentasi kegiatan kelas.
- **Kehadiran & Nilai:** Rekapitulasi presensi dan penilaian sumatif/formatif siswa.
- **Arsip & Dokumen:** Manajemen administrasi guru yang terintegrasi.

---

## Panduan Penggunaan bagi Pengguna / Sekolah Lain

Anda dapat menjalankan aplikasi ini secara mandiri (*self-hosted*) menggunakan akun Supabase dan Vercel milik sendiri.

### 1. Prasyarat
- **Node.js** versi 18 atau lebih baru.
- Akun gratis di [Supabase](https://supabase.com) (untuk database & autentikasi).
- Akun gratis di [Vercel](https://vercel.com) atau [Netlify](https://netlify.com) (untuk *hosting* online).

### 2. Instalasi Lokal
1. **Unduh atau Clone Repositori:**
   ```bash
   git clone https://github.com
   cd sijago
   ```
2. **Instal Pustaka (*Dependencies*):**
   ```bash
   npm install
   ```
3. **Konfigurasi Environment Variables:**
   Salin file `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
   Buka file `.env` dan isi dengan URL serta Anon Key dari proyek Supabase Anda:
   ```env
   VITE_SUPABASE_URL=https://supabase.co
   VITE_SUPABASE_ANON_KEY=kunci-anon-publik-anda
   ```

### 3. Persiapan Database Supabase
1. Buat proyek baru di dashboard [Supabase](https://supabase.com).
2. Buka menu **SQL Editor** > **New Query**.
3. Tempelkan skrip struktur tabel (dari file `supabase-schema.sql` jika tersedia) lalu klik **Run**.
4. Pastikan fitur **Row Level Security (RLS)** aktif pada setiap tabel agar data antar-pengguna tetap aman dan terpisah.

### 4. Menjalankan & Publikasi (*Deploy*)
- **Uji Coba Lokal:** Jalankan `npm run dev` lalu buka alamat `http://localhost:5173` di browser.
- **Deploy ke Vercel:**
  1. Unggah kode ini ke repositori GitHub Anda.
  2. Impor repositori ke [Vercel](https://vercel.com).
  3. Tambahkan variabel `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` pada menu **Settings > Environment Variables**.
  4. Klik **Deploy**.
