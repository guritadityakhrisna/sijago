<!-- File: README.md -->
# Sijago — Sistem Informasi Jurnal & Agenda Guru Online

Aplikasi manajemen pembelajaran untuk guru (kehadiran, nilai, jurnal mengajar, perencanaan CP-TP-ATP / Prota / Prosem,
dokumen RPP/LKPD/Bahan Ajar, laporan PDF/Excel, arsip tahun pelajaran, dan lainnya) dengan database **Supabase**.

Repositori ini memecah satu file `index.html` besar menjadi proyek modular untuk **keperluan belajar**.
Fungsi dan tampilan aplikasi **tidak diubah** — hanya cara kodenya disusun.

| Versi | Folder | Teknologi | Status |
|---|---|---|---|
| 1 | `01-versi-html-js/` | HTML + CSS + JavaScript murni (ES Modules, tanpa framework) | ✅ Tersedia |
| 2 | `02-versi-react-src/` | React + Vite | ⏳ Tahap berikutnya (menunggu konfirmasi Versi 1) |

---

## Struktur repositori

```
sijago-app/
├── README.md
├── .gitignore
│
├── 01-versi-html-js/
│   ├── index.html                 # Struktur HTML (markup semua halaman + modal)
│   ├── css/
│   │   └── style.css              # Seluruh CSS (urutan sama dengan file asli)
│   ├── assets/
│   │   ├── logo-stigabaya.png     # Gambar yang dulu tertanam (base64) di index.html
│   │   └── cv-gurit-aditya-khrisna.jpg
│   └── js/
│       ├── viewport.js            # Skrip KLASIK di <head> (atur viewport HP) — bukan modul
│       ├── app.js                 # Titik masuk: inisialisasi, muat data awal, jalankan fitur tambahan
│       ├── state.js               # State bersama (appState) + fungsi pemilih data kelas aktif
│       ├── supabase.js            # Koneksi Supabase + semua fungsi baca/tulis database
│       ├── utils.js               # Fungsi bantu: format, hari sekolah, unduh file, predikat, tanda tangan PDF
│       ├── navigasi.js            # Navigasi menu: showPage, switchTo, tab pengaturan
│       ├── auth.js                # Login & akun
│       ├── dashboard.js           # Halaman Dashboard
│       ├── kehadiran.js           # Halaman Kehadiran (+ rekap S/I/A, absen harian, ekspor)
│       ├── nilai.js               # Menu Nilai: Sumatif, Formatif, PTS/PAS, Nilai Akhir, rekap
│       ├── jurnal.js              # Jurnal Mengajar
│       ├── pengaturan.js          # Pengaturan: data master, siswa, kelas & wali
│       ├── laporan.js             # Halaman Laporan
│       ├── jadwal.js              # Jadwal Mengajar
│       ├── dokumen.js             # RPP, Bahan Ajar, LKPD, Asesmen, Media, slideshow
│       ├── sintaks.js             # Sintaks Pembelajaran + Mindmap
│       ├── perencanaan.js         # CP-TP-ATP, Prota, Prosem
│       ├── referensi.js           # Pembelajaran Mendalam, Konsep Penilaian, Sistem Berfikir, Link
│       ├── backup.js              # Backup & Tahun Ajaran Baru
│       ├── prakerin.js            # Menu Magang/Prakerin
│       ├── semester.js            # Pemilih semester Ganjil/Genap
│       ├── arsip.js               # Arsip Tahun Pelajaran + Laporan PDF Absensi & Nilai
│       ├── profil.js              # Galeri Sertifikat & Poster (halaman Profil)
│       └── tema.js                # Warna sidebar per menu, tema aksen per halaman, teks berjalan
│
└── 02-versi-react-src/            # (tahap berikutnya)
```

> **Mengapa file JS lebih banyak dari enam yang diminta?**
> Aplikasi aslinya memuat jauh lebih banyak fitur daripada Dashboard, Kehadiran, Nilai, dan Jurnal
> (RPP/LKPD, Prota/Prosem, Sintaks, Arsip, Profil, dll). Agar tidak ada fitur yang hilang, semuanya dipecah
> ke modul sendiri. Enam file yang diminta (`app.js`, `supabase.js`, `dashboard.js`, `kehadiran.js`, `nilai.js`,
> `jurnal.js`) tetap ada dengan peran yang sama.

---

## Cara menjalankan Versi 1 (HTML + JS murni)

Versi ini memakai **ES Modules** (`<script type="module">`). Browser **memblokir modul bila halaman dibuka langsung
dari file** (`file://...`), jadi aplikasi harus disajikan lewat web server lokal. Pilih salah satu:

```bash
# Opsi 1 — Python (sudah ada di banyak komputer)
cd 01-versi-html-js
python3 -m http.server 8000
# lalu buka http://localhost:8000

# Opsi 2 — Node.js
npx serve 01-versi-html-js
```

**Opsi 3 — VS Code:** pasang ekstensi *Live Server*, klik kanan `01-versi-html-js/index.html` → *Open with Live Server*.

Butuh koneksi internet saat dijalankan karena memuat pustaka dari CDN: **jsPDF**, **SheetJS (xlsx)**,
**supabase-js**, dan font Google (di `index.html`).

### Koneksi database (Supabase)
URL dan *anon key* ada di bagian atas `js/supabase.js` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) — nilainya sama dengan
file asli. *Anon key* memang dirancang boleh terlihat di sisi klien, **tetapi keamanan datanya bergantung pada
Row Level Security (RLS) di Supabase Anda**. Jika repositori ini akan dipublikasikan, pertimbangkan memakai project
Supabase lain / mengganti key, dan pastikan RLS sudah benar.

Tabel yang dipakai aplikasi: `pengaturan_master`, `students`, `attendance`, `jadwal`, `nilai_sumatif`, `nilai_formatif`,
`nilai_akhir`, `jurnal`, `jurnal_config`, `cptpatp`, `prosem_config`, `prosem_jadwal`, `rpp_dokumen`,
`bahanajar_dokumen`, `lkpd_dokumen`, `asesmen_dokumen`, `media_dokumen`, `sintaks_waktu`, `sintaks_status`, `links`,
`galeri`.

Dua tabel **opsional** (fitur Arsip Tahun Pelajaran dan galeri Sertifikat/Poster). Tanpa tabel ini aplikasi tetap
berjalan dan menyimpan sementara di browser. Jalankan sekali di *Supabase → SQL Editor*:

```sql
-- Arsip Tahun Pelajaran
create table if not exists public.arsip_tahun_pelajaran (
  id text primary key, ta integer not null, ta_label text not null,
  saved_at timestamptz not null default now(),
  kelas_count integer default 0, siswa_count integer default 0, absen_count integer default 0,
  nilai_count integer default 0, size_bytes integer default 0,
  kelas_info jsonb default '[]'::jsonb, data jsonb not null
);
alter table public.arsip_tahun_pelajaran enable row level security;
drop policy if exists "arsip_all" on public.arsip_tahun_pelajaran;
create policy "arsip_all" on public.arsip_tahun_pelajaran for all to anon, authenticated using (true) with check (true);

-- Galeri Sertifikat & Poster
create table if not exists public.profil_galeri (
  id bigint generated always as identity primary key, local_id bigint,
  jenis text not null check (jenis in ('sertifikat','poster')),
  judul text not null, filename text, filetype text, size integer default 0,
  data_url text not null, tanggal date default current_date, created_at timestamptz default now()
);
create index if not exists profil_galeri_jenis_idx on public.profil_galeri (jenis, id desc);
alter table public.profil_galeri enable row level security;
drop policy if exists "profil_galeri_all" on public.profil_galeri;
create policy "profil_galeri_all" on public.profil_galeri for all to anon, authenticated using (true) with check (true);

notify pgrst, 'reload schema';
```

---

## Catatan struktur proyek (Versi 1)

Beberapa keputusan teknis agar kode asli bisa dipecah menjadi modul **tanpa mengubah perilaku**:

1. **State bersama → `appState` (`js/state.js`).**
   Di kode asli, variabel seperti `kelasList`, `activeKelasIdx`, `semesterAktif` adalah variabel global yang diubah dari
   mana saja. Pada ES Modules, hasil `import` tidak boleh diberi nilai baru oleh pengimpor, sehingga variabel yang
   berubah-ubah dikumpulkan dalam satu objek: `appState.semesterAktif = 'Genap'`. Variabel yang tidak pernah diganti
   (konstanta, fungsi) diekspor dan diimpor biasa.

2. **Jembatan ke `window`.**
   HTML masih memakai atribut inline seperti `onclick="showPage('kehadiran')"`. Atribut ini mencari fungsi di
   `window`, bukan di modul. Karena itu tiap modul menempelkan fungsinya ke `window` lewat
   `Object.assign(window, { ... })`, dan `state.js` memasang properti `appState` sebagai getter/setter di `window`.
   (Pada versi React nanti, atribut inline ini digantikan oleh *event handler* JSX sehingga jembatan tidak diperlukan.)

3. **Urutan eksekusi dipertahankan.**
   Kode asli berupa beberapa `<script>` yang berjalan berurutan. Sekarang urutan itu ditentukan oleh urutan `import`
   di `app.js`. Skrip tambahan yang dulunya berupa IIFE di akhir halaman (semester, arsip, profil, tema) diubah menjadi
   fungsi `initSemester()`, `initArsip()`, `initProfil()`, `initSidebar()` dst., yang dipanggil di bagian akhir `app.js`
   persis setelah inisialisasi inti, seperti urutan aslinya.

4. **`viewport.js` tetap skrip klasik.**
   Skrip ini mengatur `<meta viewport>` untuk HP dan harus berjalan *sebelum* halaman digambar. Modul selalu
   ditunda (deferred), sehingga file ini dimuat sebagai `<script src>` biasa di `<head>`.

5. **CSS digabung dengan urutan yang sama.**
   Blok `<style>` yang tadinya tersebar di `<head>` dan `<body>` digabung menjadi `css/style.css` dalam urutan
   kemunculannya (urutan menentukan prioritas CSS). Setiap bagian diberi komentar asalnya.

6. **Gambar base64 → file.**
   Logo dan foto CV yang tertanam di HTML dipindah ke `assets/`.

### Saran urutan membaca kode (untuk belajar)
`index.html` → `js/app.js` → `js/state.js` → `js/supabase.js` → `js/navigasi.js` → `js/kehadiran.js` →
`js/nilai.js` → `js/dashboard.js` → sisanya sesuai minat.

---

## Verifikasi hasil pemecahan

Versi modular dibandingkan dengan file asli (`index.html` tunggal) di Chromium *headless* memakai Supabase tiruan
berisi data contoh (3 kelas, 36 siswa, absensi, nilai, jadwal), waktu dan angka acak dibekukan:

- **Tampilan:** 24 halaman menu, tampilan HP portrait & landscape → **0 piksel berbeda**.
- **Fungsi:** 36 langkah interaksi (klik absensi, ganti semester, edit nilai, tambah jadwal, tambah/hapus siswa,
  sintaks, link, CP-TP-ATP, unggah RPP, galeri profil, arsip, laporan) → **state & tampilan identik**.
- **Ekspor:** 12 file (PDF Kehadiran/Rekap/Sumatif/Formatif/Nilai Akhir/Laporan, Excel, backup JSON)
  → **identik byte demi byte**.
- Tidak ada error JavaScript saat dimuat maupun saat interaksi (selain yang sama persis terjadi pada file asli).

Catatan: pengujian memakai database tiruan, bukan Supabase Anda yang sebenarnya; sebaiknya tetap dicoba satu kali dengan
data asli Anda.

---

## Rencana Versi 2 (React + Vite)
Akan dibuat pada tahap berikutnya di `02-versi-react-src/` (komponen `Sidebar`, `Modal`, `Tabel`, halaman
`Dashboard`, `Kehadiran`, `Nilai`, `Jurnal`, `Pengaturan`, `lib/supabaseClient.js`, `utils/` rumus nilai & ekspor PDF/Excel,
`.env.example` untuk variabel Supabase).
