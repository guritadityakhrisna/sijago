<!-- File: 02-versi-react-src/src/legacy/README.md -->
# src/legacy

Logika aplikasi dari **Versi 1** (modul JavaScript murni) yang dipakai ulang apa adanya sebagai fondasi.
Modul-modul ini membaca/menulis DOM secara langsung (`getElementById`, `innerHTML`) dan dimuat oleh
`App.jsx` setelah React selesai menggambar markup.

Rencana migrasi: halaman inti (Dashboard, Kehadiran, Nilai, Jurnal, Pengaturan) ditulis ulang sebagai komponen React
(state + hooks) di `src/pages`, lalu logikanya dihapus dari folder ini. Rumus dan fungsi ekspor murni dipindah ke `src/utils`.
