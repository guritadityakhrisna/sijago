// File: 02-versi-react-src/src/legacy/state.js
// State bersama aplikasi (pengganti variabel global) + fungsi pemilih data kelas aktif.

/*
 * CATATAN BELAJAR
 * ---------------
 * Di kode asli (satu file index.html) semua variabel yang nilainya berubah-ubah, misalnya
 * kelasList, activeKelasIdx, semesterAktif, adalah variabel GLOBAL yang dibaca & diubah dari mana saja.
 *
 * Pada ES Modules, nilai hasil `import` bersifat read-only (tidak boleh diberi nilai baru oleh file pengimpor).
 * Karena itu semua variabel yang berubah-ubah dikumpulkan dalam SATU objek bersama bernama `appState`:
 *
 *     import { appState } from './state.js';
 *     appState.semesterAktif = 'Genap';        // mengubah
 *     console.log(appState.kelasList);         // membaca
 *
 * Objek ini hanya berisi data; fungsi pemilih (currentKelas, currentStudents, ...) ada di bagian bawah file.
 * Di akhir file, tiap properti juga dipasang sebagai getter/setter di `window`, supaya kode inline lama
 * (mis. dari console browser) tetap bisa memakai window.semesterAktif seperti dulu.
 */
export const appState = {};

// Nilai awal variabel yang berubah-ubah (urutan sama dengan kode asli).
// ===== Kelas (mendukung hingga 3 kelas) =====
appState.kelasList = ["X TAV 1", "X TAV 2", "X TAV 3"];
appState.activeKelasIdx = 0;
// Data siswa disimpan terpisah per kelas
appState.studentsByKelas = {
  "X TAV 1": [],
  "X TAV 2": [],
  "X TAV 3": []
};
appState.bulanActive = ["Juli","Agustus","September"];
appState.tahunList = ["2026","2025"];
appState.mapelList = [
  {code:"BING", label:"Bahasa Inggris"},
  {code:"DEL", label:"Digital Elektronika"},
  {code:"PRG", label:"Pemrograman C++/Python"},
  {code:"IOT", label:"Sistem IoT"}
];
appState.waliKelasList = ["", "", ""];
appState.waliKelasNipList = ["", "", ""];
// ===== Jadwal Mengajar =====
appState.jadwalList = [];
// Data kehadiran aktual per kelas: key = "studentId|bulan|tahun|tanggal" -> status (H/I/S/A)
appState.attendanceByKelas = {
  "X TAV 1": {},
  "X TAV 2": {},
  "X TAV 3": {}
};
// ===== Nilai Sumatif =====
appState.MODUL_COUNT = 18;
appState.sumatifModulDari = 1;
appState.sumatifModulSampai = appState.MODUL_COUNT;
appState.semesterAktif = "Ganjil";
// ===== Nilai Formatif =====
appState.FORMATIF_COUNT = 17;
appState.formatifModulDari = 1;
appState.formatifModulSampai = appState.FORMATIF_COUNT;
appState.dashVoiceHasPlayedThisSession = false;
appState.dashVoiceGestureArmed = false;
appState.dashVoiceClipFailed = false;
// ==== Export PDF: Laporan Kehadiran & Nilai per Siswa ====
appState.lapSiswaExportCache = { rows: [], bulan: '', tahun: '', kelasLabel: '', semester: '' };
// ===== RPP/ Modul Ajar =====
appState.rppList = [];
// ===== Bahan Ajar =====
appState.bahanAjarList = [];
// ===== LKPD =====
appState.lkpdList = [];
// ===== Assesmen dan Refleksi =====
appState.asesmenList = [];
// ===== Sync Sintaks Pembelajaran ke Supabase =====
appState.sintaksLoadError = null;
// ===== CP-TP-ATP =====
appState.cptpatpList = [];
appState.cptpatpEditId = null;
// ===== Prota & Prosem (Program Tahunan & Program Semester) =====
appState.prosemConfigList = [];
appState.prosemJadwalList = [];
// ===== Link (Pembelajaran Mendalam) =====
appState.linkList = [];
appState.linkEditId = null;
// ===== Media Pembelajaran =====
appState.mediaList = [];
// ===== Rekap Nilai per Bulan & per Semester =====
// Nilai tersimpan per modul & semester (tanpa tanggal), jadi tiap modul dipetakan ke satu bulan.
// Default: modul pada rentang dibagi rata ke 6 bulan semester; bisa diubah lewat "Atur Modul per Bulan".
appState.nilaiBulanMap = {};
appState.absenModalState = {};
// ==================== JURNAL MENGAJAR (embedded app) ====================
appState.jwCounts = { sakit: 0, izin: 0, alpha: 0 };
appState.jwFotoDataURL = null;
appState.jwEditingIdx = null;
appState.jwJournals = [];
appState._jwToastTimer = null;

// Penyimpanan data per kelas (objek yang diisi dari Supabase / input pengguna).
export function currentKelas(){ return appState.kelasList[appState.activeKelasIdx]; }
export function currentStudents(){
  if(!appState.studentsByKelas[currentKelas()]) appState.studentsByKelas[currentKelas()] = [];
  return appState.studentsByKelas[currentKelas()];
}
export function currentAttendance(){
  if(!appState.attendanceByKelas[currentKelas()]) appState.attendanceByKelas[currentKelas()] = {};
  return appState.attendanceByKelas[currentKelas()];
}
export function attendanceKey(studentId, bulan, tahun, day){
  return `${studentId}|${bulan}|${tahun}|${day}`;
}
// "Ganjil" | "Genap" — konteks semester untuk seluruh menu Nilai
export const nilaiSumatifByKelas = {
  "X TAV 1": { Ganjil:{}, Genap:{} },
  "X TAV 2": { Ganjil:{}, Genap:{} },
  "X TAV 3": { Ganjil:{}, Genap:{} }
};
export function currentNilaiSumatif(){
  if(!nilaiSumatifByKelas[currentKelas()]) nilaiSumatifByKelas[currentKelas()] = { Ganjil:{}, Genap:{} };
  const rec = nilaiSumatifByKelas[currentKelas()];
  if(!rec[appState.semesterAktif]) rec[appState.semesterAktif] = {};
  return rec[appState.semesterAktif];
}
export function nilaiKey(studentId, modul){
  return `${studentId}|${modul}`;
}
export const nilaiFormatifByKelas = {
  "X TAV 1": { Ganjil:{}, Genap:{} },
  "X TAV 2": { Ganjil:{}, Genap:{} },
  "X TAV 3": { Ganjil:{}, Genap:{} }
};
export function currentNilaiFormatif(){
  if(!nilaiFormatifByKelas[currentKelas()]) nilaiFormatifByKelas[currentKelas()] = { Ganjil:{}, Genap:{} };
  const rec = nilaiFormatifByKelas[currentKelas()];
  if(!rec[appState.semesterAktif]) rec[appState.semesterAktif] = {};
  return rec[appState.semesterAktif];
}
// ===== PTS / PAS (Nilai Akhir) =====
export const ptsPasByKelas = {
  "X TAV 1": { Ganjil:{}, Genap:{} },
  "X TAV 2": { Ganjil:{}, Genap:{} },
  "X TAV 3": { Ganjil:{}, Genap:{} }
};
export function currentPtsPas(){
  if(!ptsPasByKelas[currentKelas()]) ptsPasByKelas[currentKelas()] = { Ganjil:{}, Genap:{} };
  const rec = ptsPasByKelas[currentKelas()];
  if(!rec[appState.semesterAktif]) rec[appState.semesterAktif] = {};
  return rec[appState.semesterAktif];
}

// Variabel state juga diekspos sebagai properti window (getter/setter) agar kode inline lama tetap valid.
const STATE_KEYS = [
  'kelasList', 'activeKelasIdx', 'studentsByKelas', 'bulanActive', 'tahunList', 'mapelList',
  'waliKelasList', 'waliKelasNipList', 'jadwalList', 'attendanceByKelas', 'MODUL_COUNT',
  'sumatifModulDari', 'sumatifModulSampai', 'semesterAktif', 'FORMATIF_COUNT',
  'formatifModulDari', 'formatifModulSampai', 'dashVoiceHasPlayedThisSession',
  'dashVoiceGestureArmed', 'dashVoiceClipFailed', 'lapSiswaExportCache', 'rppList',
  'bahanAjarList', 'lkpdList', 'asesmenList', 'sintaksLoadError', 'cptpatpList',
  'cptpatpEditId', 'prosemConfigList', 'prosemJadwalList', 'linkList', 'linkEditId',
  'mediaList', 'nilaiBulanMap', 'absenModalState', 'jwCounts', 'jwFotoDataURL', 'jwEditingIdx',
  'jwJournals', '_jwToastTimer'
];
STATE_KEYS.forEach(key => {
  Object.defineProperty(window, key, {
    get() { return appState[key]; },
    set(value) { appState[key] = value; },
    configurable: true
  });
});

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  currentKelas, currentStudents, currentAttendance, attendanceKey, currentNilaiSumatif,
  nilaiKey, currentNilaiFormatif, currentPtsPas
});

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  nilaiSumatifByKelas, nilaiFormatifByKelas, ptsPasByKelas
});
