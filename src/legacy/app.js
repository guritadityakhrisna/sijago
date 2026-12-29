// File: 02-versi-react-src/src/legacy/app.js
// Titik masuk aplikasi: inisialisasi, pemuatan data awal, lalu menjalankan fitur tambahan (semester, arsip, profil, tema).
//
// URUTAN KERJA FILE INI
// 1) import semua modul (urutan import = urutan modul dievaluasi, sama seperti urutan skrip di file asli)
// 2) render awal halaman
// 3) memuat data dari Supabase secara paralel
// 4) menjalankan fitur tambahan lewat fungsi initXxx() setelah semuanya siap

import { currentStudents } from './state.js';
import { safe } from './utils.js';
import './navigasi.js';
import {
  loadAsesmenFromSupabase, loadAttendanceFromSupabase, loadBahanAjarFromSupabase,
  loadJadwalFromSupabase, loadJurnalFromSupabase, loadJwConfigFromSupabase,
  loadLkpdFromSupabase, loadMasterFromSupabase, loadNilaiAkhirFromSupabase,
  loadNilaiFormatifFromSupabase, loadNilaiSumatifFromSupabase, loadPerencanaanAll,
  loadRppFromSupabase, loadStudentsFromSupabase
} from './supabase.js';
import './auth.js';
import {
  applyKelasWali, populateFilterSelects, populateKelasSelects, renderMasterAll
} from './pengaturan.js';
import { renderTable } from './kehadiran.js';
import './laporan.js';
import './nilai.js';
import { renderDashboard, startWelcomeVoice } from './dashboard.js';
import './jadwal.js';
import { renderAsesmen, renderBahanAjar, renderLkpd, renderRpp } from './dokumen.js';
import './sintaks.js';
import { hydratePlanFromCache } from './perencanaan.js';
import './referensi.js';
import './backup.js';
import { jwInit } from './jurnal.js';
import './prakerin.js';
import { initSemester } from './semester.js';
import { initArsip } from './arsip.js';
import { initProfil } from './profil.js';
import { initSidebar, initTemaHalaman, initTeksBerjalan } from './tema.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  gmRefreshOpenPage, gmLoadDoc
});

// Kompatibilitas mundur: kode lain memakai `students` sebagai daftar siswa kelas aktif
Object.defineProperty(window, 'students', { get: currentStudents });

// ===== Render awal (memakai data bawaan; data asli menyusul dari Supabase di bawah) =====
populateKelasSelects();
populateFilterSelects();
applyKelasWali();
renderTable();

// Suara sambutan: jalan di latar belakang segera setelah aplikasi tampil
if(document.getElementById('appRoot').style.display !== 'none') startWelcomeVoice();

// Data perencanaan dimuat paralel & mandiri agar tidak ikut gagal bila loader lain error
hydratePlanFromCache();

export const perencanaanReady = loadPerencanaanAll();

// ===== Muat semua data sekaligus (paralel) supaya semua menu langsung siap saat dibuka =====
window.__docLoaded = {};

export function gmRefreshOpenPage(){
  try{
    const vis = id => { const e = document.getElementById(id); return e && e.style.display !== 'none'; };
    if(vis('pageRpp') && typeof renderRpp === 'function') renderRpp();
    if(vis('pageBahanAjar') && typeof renderBahanAjar === 'function') renderBahanAjar();
    if(vis('pageLkpd') && typeof renderLkpd === 'function') renderLkpd();
    if(vis('pageAsesmen') && typeof renderAsesmen === 'function') renderAsesmen();
  }catch(e){ console.error(e); }
}

export function gmLoadDoc(key, fn){
  return Promise.resolve().then(fn).catch(e => console.error('Gagal memuat ' + key, e)).then(() => {
    window.__docLoaded[key] = true; gmRefreshOpenPage();
  });
}

// Daftar dokumen tidak bergantung data lain: langsung dimuat bersamaan, tanpa antre
export const docsReady = Promise.allSettled([
  gmLoadDoc('rpp', loadRppFromSupabase),
  gmLoadDoc('bahanajar', loadBahanAjarFromSupabase),
  gmLoadDoc('lkpd', loadLkpdFromSupabase),
  gmLoadDoc('asesmen', loadAsesmenFromSupabase)
]);

loadMasterFromSupabase().then(() => {
  populateKelasSelects();
  applyKelasWali();
  populateFilterSelects();
  renderTable();
  const masterTabVisible = document.getElementById('pengTabMaster') && document.getElementById('pengTabMaster').style.display !== 'none';
  if(masterTabVisible) renderMasterAll();
}).catch(e => console.error(e)).then(() => Promise.allSettled([
  safe(loadStudentsFromSupabase).then(() => safe(loadAttendanceFromSupabase)),
  safe(loadJurnalFromSupabase),
  safe(loadNilaiSumatifFromSupabase),
  safe(loadNilaiFormatifFromSupabase),
  safe(loadNilaiAkhirFromSupabase),
  safe(loadJadwalFromSupabase),
  safe(loadJwConfigFromSupabase),
  perencanaanReady,
  docsReady
])).then(() => {
  jwInit();
  renderDashboard();
  gmRefreshOpenPage();
});

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  perencanaanReady, docsReady
});

// ===== Fitur tambahan dijalankan terakhir (urutan sama seperti skrip aslinya) =====
initSemester();
initArsip();
initProfil();
initSidebar();
initTemaHalaman();
initTeksBerjalan();
