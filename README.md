<!-- File: 02-versi-react-src/README.md -->
# Sijago — Versi 2 (React + Vite)

Versi React dari aplikasi Sijago. Fungsi dan tampilan **sama persis** dengan Versi 1 / file asli.
Migrasi ke gaya React (state + hooks) dilakukan **bertahap**, halaman demi halaman.

## Menjalankan

Butuh **Node.js 18+**.

```bash
cd 02-versi-react-src
cp .env.example .env        # lalu isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY
npm install
npm run dev                 # buka http://localhost:5173
```

Nilai untuk `.env` sama dengan `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `01-versi-html-js/js/supabase.js`
(atau ambil dari dashboard Supabase → Project Settings → API). File `.env` tidak ikut ke Git.

Perintah lain:

```bash
npm run build      # hasil produksi di folder dist/
npm run preview    # mencoba hasil build secara lokal
```

## Struktur folder

```
02-versi-react-src/
├── index.html              # Pintu masuk Vite (hanya <div id="root">)
├── package.json            # Dependensi: react, react-dom, @supabase/supabase-js, jspdf, xlsx, vite
├── vite.config.js
├── .env.example            # Template variabel environment
├── public/
│   ├── viewport.js         # Skrip klasik pengatur viewport HP (harus jalan sebelum render)
│   └── assets/             # Logo & foto CV
└── src/
    ├── main.jsx            # Titik masuk React
    ├── App.jsx             # Merakit layout + memuat logika aplikasi
    ├── index.css           # Seluruh CSS (sama dengan Versi 1)
    ├── components/         # Sidebar, Topbar, LoginScreen, ModalSiswa, ModalAbsenHarian, ModalMetakognitif, ...
    ├── pages/              # 24 halaman menu (Dashboard.jsx, Kehadiran.jsx, Sumatif.jsx, Jurnal.jsx, ...)
    ├── lib/
    │   ├── supabaseClient.js   # Klien Supabase (membaca .env)
    │   └── globals.js          # Memasang jsPDF & XLSX (npm) ke window untuk logika lama
    ├── legacy/             # Logika dari Versi 1 yang belum dimigrasi (lihat tabel status)
    └── utils/              # Fungsi bantu murni (rumus nilai, ekspor PDF/Excel) — diisi saat migrasi
```

## Status migrasi

| Tahap | Isi | Status |
|---|---|---|
| 1. Fondasi | Proyek Vite + React berjalan penuh; seluruh markup menjadi komponen JSX; logika Versi 1 dipakai ulang di `src/legacy` | ✅ selesai |
| 2. Dashboard | Ditulis ulang dengan state & hooks | ⏳ berikutnya |
| 3. Kehadiran | idem | ⏳ |
| 4. Nilai (Sumatif/Formatif/Nilai Akhir) | idem + `utils/rumusNilai.js` | ⏳ |
| 5. Jurnal | idem | ⏳ |
| 6. Pengaturan | idem + komponen `Modal` yang dapat dipakai ulang | ⏳ |

### Cara kerja tahap 1 (penting dipahami)
React menggambar markup (`App.jsx` → `components/` + `pages/`) **sekali**. Setelah itu `App.jsx` memuat
`src/legacy/app.js` lewat `import()` di dalam `useEffect`. Modul lama masih mengambil elemen lewat `getElementById`
dan menulis ke DOM — itu sebabnya harus dimuat **sesudah** React selesai menggambar. Komponen-komponen ini sengaja
dibuat tanpa state agar React tidak menimpa perubahan DOM yang dilakukan logika lama.
Pada tahap berikutnya, satu halaman dipindahkan menjadi komponen dengan state sungguhan dan modul lama
untuk halaman itu dihapus dari `src/legacy`.

### Perubahan dari Versi 1
- Pustaka **jsPDF** dan **SheetJS (xlsx)** dipasang lewat npm dengan versi yang sama seperti CDN di Versi 1
  (`jspdf 2.5.1`, `xlsx 0.18.5`) agar file PDF/Excel yang dihasilkan identik.
- Koneksi Supabase memakai `@supabase/supabase-js` dan variabel environment (`.env`), bukan konstanta di kode.
- Gambar tertanam ada di `public/assets/`; `viewport.js` di `public/`.
- Pustaka `pdf.js` (pratinjau PDF di galeri Profil) masih dimuat dari CDN saat dibutuhkan.

## Verifikasi
Build produksi dibandingkan dengan file asli (`index.html` tunggal) di Chromium *headless* memakai Supabase tiruan
berisi data contoh (waktu & angka acak dibekukan):

- 24 halaman menu → **0 piksel berbeda**; tampilan HP landscape → 0 piksel berbeda
  (HP portrait: selisih ±188 piksel hanya pada penghalusan gambar logo, teks dan tata letak identik).
- Skenario interaksi (klik absensi, ganti semester, edit nilai, tambah jadwal/siswa, sintaks, link, CP-TP-ATP,
  unggah RPP, galeri profil, arsip, laporan) → state dan tampilan identik.
- 12 file ekspor (PDF, Excel, backup JSON) → **identik byte demi byte**.
