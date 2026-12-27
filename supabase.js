// File: 01-versi-html-js/js/supabase.js
// Koneksi Supabase dan seluruh fungsi baca/tulis database (load*, sync*, helper dokumen).

import {
  appState, attendanceKey, currentKelas, nilaiFormatifByKelas, nilaiKey,
  nilaiSumatifByKelas, ptsPasByKelas
} from './state.js';
import { normalizeKelasName, okToastSafe } from './utils.js';
import { applySintaksRows } from './sintaks.js';
import { PLAN_CACHE_KEYS, planCacheRead, planCacheWrite } from './perencanaan.js';
import { jwConfig } from './jurnal.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  loadStudentsFromSupabase, loadMasterFromSupabase, saveMasterToSupabase,
  renameKelasDiSupabase, loadJadwalFromSupabase, loadAttendanceFromSupabase,
  loadNilaiSumatifFromSupabase, syncNilaiToSupabase, loadNilaiFormatifFromSupabase,
  loadNilaiAkhirFromSupabase, gmSelectDocMeta, gmDocTable, gmEnsureDataUrl, gmHydrateDataUrls,
  gmWithDoc, loadRppFromSupabase, loadBahanAjarFromSupabase, loadLkpdFromSupabase,
  loadAsesmenFromSupabase, loadSintaksFromSupabase, loadCptpatpFromSupabase,
  loadProsemConfigFromSupabase, loadProsemJadwalFromSupabase, loadPerencanaanAll,
  loadLinkFromSupabase, mediaRowToItem, loadMediaFromSupabase, loadJwConfigFromSupabase,
  loadJurnalFromSupabase
});

// ===== Koneksi Supabase =====
export const SUPABASE_URL = 'https://ayvcgsceazrracgrlbbm.supabase.co';

export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF5dmNnc2NlYXpycmFjZ3JsYmJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5ODY4NDAsImV4cCI6MjEwMDU2Mjg0MH0.Xiy78K0KIqyauH38NLPuQK4SYgj3WUAMQQkRMha_ef4';

export const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function loadStudentsFromSupabase(){
  const { data, error } = await sb.from('students').select('*');
  if(error){ console.error('Gagal ambil data siswa:', error); return; }
  appState.kelasList.forEach(k => { appState.studentsByKelas[k] = []; });

  // Peta: nama kelas ternormalisasi -> nama kelas asli di kelasList
  const kelasLookup = {};
  appState.kelasList.forEach(k => { kelasLookup[normalizeKelasName(k)] = k; });

  const unmatched = {};
  data.forEach(row => {
    const normalized = normalizeKelasName(row.kelas);
    const targetKelas = kelasLookup[normalized];
    if(targetKelas){
      appState.studentsByKelas[targetKelas].push({ id: row.nis, name: row.nama, mapel: row.mapel, gender: row.gender });
    } else {
      // Kelas di data siswa tidak cocok dengan kelasList manapun (mis. typo,
      // atau kelas sudah di-rename tapi data siswa lama belum diupdate).
      // Simpan agar tetap terlihat & tercatat, tidak langsung hilang diam-diam.
      if(!appState.studentsByKelas[row.kelas]) appState.studentsByKelas[row.kelas] = [];
      appState.studentsByKelas[row.kelas].push({ id: row.nis, name: row.nama, mapel: row.mapel, gender: row.gender });
      unmatched[row.kelas] = (unmatched[row.kelas] || 0) + 1;
    }
  });

  if(Object.keys(unmatched).length){
    console.warn(
      'Ditemukan siswa dengan nilai kelas yang TIDAK cocok dengan kelasList aktif ' +
      '(' + appState.kelasList.join(', ') + '). Siswa ini disimpan di bawah nama kelas aslinya ' +
      'dan TIDAK akan muncul di tab kelas yang sedang aktif sampai nilai kolom "kelas" ' +
      'pada tabel students diperbaiki di Supabase, atau kelasnya dipilih ulang di sini:',
      unmatched
    );
  }
}

// ===== Ambil & simpan Data Master (Bulan Aktif, Tahun, Mapel, Kelas & Wali Kelas) ke Supabase =====
export async function loadMasterFromSupabase(){
  const { data, error } = await sb.from('pengaturan_master').select('*').eq('id', 1).maybeSingle();
  if(error){ console.error('Gagal ambil data master:', error); return; }
  if(data){
    // Catatan: gunakan Array.isArray SAJA (tanpa cek .length) supaya list yang
    // sengaja dikosongkan oleh pengguna (mis. semua mapel dihapus) tetap dihormati,
    // bukan malah "jatuh kembali" ke nilai default bawaan.
    if(Array.isArray(data.bulan_aktif)) appState.bulanActive = data.bulan_aktif;
    if(Array.isArray(data.tahun_list)) appState.tahunList = data.tahun_list;
    if(Array.isArray(data.mapel_list)) appState.mapelList = data.mapel_list;
    if(Array.isArray(data.kelas_list) && data.kelas_list.length === 3) appState.kelasList = data.kelas_list;
    if(Array.isArray(data.wali_kelas_list) && data.wali_kelas_list.length === 3) appState.waliKelasList = data.wali_kelas_list;
    if(Array.isArray(data.wali_kelas_nip_list) && data.wali_kelas_nip_list.length === 3) appState.waliKelasNipList = data.wali_kelas_nip_list;
  }
}

export async function saveMasterToSupabase(){
  const { error } = await sb.from('pengaturan_master').upsert({
    id: 1, bulan_aktif: appState.bulanActive, tahun_list: appState.tahunList, mapel_list: appState.mapelList,
    kelas_list: appState.kelasList, wali_kelas_list: appState.waliKelasList, wali_kelas_nip_list: appState.waliKelasNipList
  }, { onConflict: 'id' });
  if(error){ console.error('Gagal simpan data master:', error); alert('Gagal menyimpan Data Master ke server.'); return false; }
  return true;
}

// ===== Ganti nama kelas di semua tabel Supabase yang menyimpan kolom 'kelas' =====
export const TABEL_BERKAITAN_KELAS = ['students', 'attendance', 'nilai_sumatif', 'nilai_formatif', 'nilai_akhir', 'jurnal', 'rpp_dokumen', 'lkpd_dokumen', 'asesmen_dokumen', 'media_dokumen', 'jadwal'];

export async function renameKelasDiSupabase(namaLama, namaBaru){
  if(namaLama === namaBaru) return true;
  for(const tabel of TABEL_BERKAITAN_KELAS){
    const { error } = await sb.from(tabel).update({ kelas: namaBaru }).eq('kelas', namaLama);
    if(error){ console.error(`Gagal ganti nama kelas di tabel ${tabel}:`, error); alert(`Gagal memindahkan data di tabel "${tabel}" saat ganti nama kelas.`); return false; }
  }
  return true;
}

// ===== Ambil data Jadwal Mengajar dari Supabase =====
export async function loadJadwalFromSupabase(){
  const { data, error } = await sb.from('jadwal').select('*');
  if(error){ console.error('Gagal ambil data Jadwal Mengajar:', error); return; }
  appState.jadwalList = data.map(row => ({
    id: row.local_id,
    dbId: row.id,
    hari: row.hari,
    jam: row.jam,
    kelas: row.kelas,
    mapel: row.mapel,
    ruang: row.ruang
  }));
}

// ===== Ambil data kehadiran dari Supabase =====
export async function loadAttendanceFromSupabase(){
  const { data, error } = await sb.from('attendance').select('*');
  if(error){ console.error('Gagal ambil data kehadiran:', error); return; }
  appState.kelasList.forEach(k => { appState.attendanceByKelas[k] = {}; });
  data.forEach(row => {
    if(!appState.attendanceByKelas[row.kelas]) appState.attendanceByKelas[row.kelas] = {};
    const key = attendanceKey(row.student_id, row.bulan, row.tahun, row.hari);
    appState.attendanceByKelas[row.kelas][key] = row.status;
  });
}

// ===== Ambil & sinkron Nilai Sumatif/Formatif ke Supabase =====
export async function loadNilaiSumatifFromSupabase(){
  const { data, error } = await sb.from('nilai_sumatif').select('*');
  if(error){ console.error('Gagal ambil nilai sumatif:', error); return; }
  appState.kelasList.forEach(k => { if(!nilaiSumatifByKelas[k]) nilaiSumatifByKelas[k] = { Ganjil:{}, Genap:{} }; });
  data.forEach(row => {
    if(!nilaiSumatifByKelas[row.kelas]) nilaiSumatifByKelas[row.kelas] = { Ganjil:{}, Genap:{} };
    if(!nilaiSumatifByKelas[row.kelas][row.semester]) nilaiSumatifByKelas[row.kelas][row.semester] = {};
    nilaiSumatifByKelas[row.kelas][row.semester][nilaiKey(row.student_id, row.modul)] = row.nilai;
  });
}

export async function syncNilaiToSupabase(table, studentId, modul, value){
  const kelas = currentKelas();
  if(value === null){
    await sb.from(table).delete().eq('student_id', studentId).eq('kelas', kelas).eq('semester', appState.semesterAktif).eq('modul', modul);
  } else {
    await sb.from(table).upsert({
      student_id: studentId, kelas: kelas, semester: appState.semesterAktif, modul: modul, nilai: value
    }, { onConflict: 'student_id,kelas,semester,modul' });
  }
}

export async function loadNilaiFormatifFromSupabase(){
  const { data, error } = await sb.from('nilai_formatif').select('*');
  if(error){ console.error('Gagal ambil nilai formatif:', error); return; }
  appState.kelasList.forEach(k => { if(!nilaiFormatifByKelas[k]) nilaiFormatifByKelas[k] = { Ganjil:{}, Genap:{} }; });
  data.forEach(row => {
    if(!nilaiFormatifByKelas[row.kelas]) nilaiFormatifByKelas[row.kelas] = { Ganjil:{}, Genap:{} };
    if(!nilaiFormatifByKelas[row.kelas][row.semester]) nilaiFormatifByKelas[row.kelas][row.semester] = {};
    nilaiFormatifByKelas[row.kelas][row.semester][nilaiKey(row.student_id, row.modul)] = row.nilai;
  });
}

export async function loadNilaiAkhirFromSupabase(){
  const { data, error } = await sb.from('nilai_akhir').select('*');
  if(error){ console.error('Gagal ambil nilai akhir:', error); return; }
  appState.kelasList.forEach(k => { if(!ptsPasByKelas[k]) ptsPasByKelas[k] = { Ganjil:{}, Genap:{} }; });
  data.forEach(row => {
    if(!ptsPasByKelas[row.kelas]) ptsPasByKelas[row.kelas] = { Ganjil:{}, Genap:{} };
    if(!ptsPasByKelas[row.kelas][row.semester]) ptsPasByKelas[row.kelas][row.semester] = {};
    const rec = ptsPasByKelas[row.kelas][row.semester];
    if(!rec[row.student_id]) rec[row.student_id] = {};
    rec[row.student_id][row.jenis] = row.nilai;
  });
}

// ===== Dokumen: daftar tampil cepat (metadata), isi file dimuat belakangan / saat diperlukan =====
export const GM_DOC_META = 'id,local_id,judul,mapel,kelas,jenis,filename,filetype,size,tanggal';

export async function gmSelectDocMeta(table){
  let res = await sb.from(table).select(GM_DOC_META).order('tanggal', { ascending: false });
  if(res.error) res = await sb.from(table).select('*').order('tanggal', { ascending: false });
  return res;
}

export function gmDocTable(doc){
  if(appState.rppList.includes(doc)) return 'rpp_dokumen';
  if(appState.bahanAjarList.includes(doc)) return 'bahanajar_dokumen';
  if(appState.lkpdList.includes(doc)) return 'lkpd_dokumen';
  if(appState.asesmenList.includes(doc)) return 'asesmen_dokumen';
  return null;
}

export const gmUrlInflight = new Map();

export function gmEnsureDataUrl(doc){
  if(doc.dataUrl) return Promise.resolve(doc);
  const table = gmDocTable(doc);
  if(!table || !doc.dbId) return Promise.reject(new Error('dokumen tidak ditemukan'));
  if(gmUrlInflight.has(doc.dbId)) return gmUrlInflight.get(doc.dbId);
  const p = sb.from(table).select('data_url').eq('id', doc.dbId).single().then(({ data, error }) => {
    gmUrlInflight.delete(doc.dbId);
    if(error || !data) throw (error || new Error('kosong'));
    doc.dataUrl = data.data_url; return doc;
  }, e => { gmUrlInflight.delete(doc.dbId); throw e; });
  gmUrlInflight.set(doc.dbId, p);
  return p;
}

export function gmHydrateDataUrls(table, list){
  // di latar belakang, satu per satu, agar tombol Lihat/Unduh sudah siap sebelum diklik
  setTimeout(async () => {
    for(const doc of list.slice()){
      if(doc.dataUrl) continue;
      try{ await gmEnsureDataUrl(doc); }catch(e){ /* akan dicoba lagi saat diklik */ }
    }
  }, 300);
}

export function gmWithDoc(doc, fn, openWin){
  // doc: dokumen; fn(doc) dijalankan setelah isi file tersedia
  if(doc.dataUrl){ fn(doc); return; }
  try{ okToastSafe('Memuat dokumen\u2026'); }catch(e){}
  gmEnsureDataUrl(doc).then(fn).catch(e => { console.error(e); if(openWin){ try{ openWin.close(); }catch(_){} } alert('Gagal memuat dokumen dari server. Periksa koneksi lalu coba lagi.'); });
}

// ===== Ambil data RPP/Modul Ajar dari Supabase =====
export async function loadRppFromSupabase(){
  const { data, error } = await gmSelectDocMeta('rpp_dokumen');
  if(error){ console.error('Gagal ambil data RPP/Modul Ajar:', error); return; }
  appState.rppList = data.map(row => ({
    id: row.local_id,
    dbId: row.id,
    judul: row.judul,
    mapel: row.mapel,
    kelas: row.kelas,
    jenis: row.jenis,
    filename: row.filename,
    filetype: row.filetype,
    size: row.size,
    dataUrl: row.data_url || null,
    tanggal: row.tanggal
  }));
  gmHydrateDataUrls('rpp_dokumen', appState.rppList);
}

// ===== Ambil data Bahan Ajar dari Supabase =====
export async function loadBahanAjarFromSupabase(){
  const { data, error } = await gmSelectDocMeta('bahanajar_dokumen');
  if(error){ console.error('Gagal ambil data Bahan Ajar:', error); return; }
  appState.bahanAjarList = data.map(row => ({
    id: row.local_id,
    dbId: row.id,
    judul: row.judul,
    mapel: row.mapel,
    kelas: row.kelas,
    jenis: row.jenis,
    filename: row.filename,
    filetype: row.filetype,
    size: row.size,
    dataUrl: row.data_url || null,
    tanggal: row.tanggal
  }));
  gmHydrateDataUrls('bahanajar_dokumen', appState.bahanAjarList);
}

// ===== Ambil data LKPD dari Supabase =====
export async function loadLkpdFromSupabase(){
  const { data, error } = await gmSelectDocMeta('lkpd_dokumen');
  if(error){ console.error('Gagal ambil data LKPD:', error); return; }
  appState.lkpdList = data.map(row => ({
    id: row.local_id,
    dbId: row.id,
    judul: row.judul,
    mapel: row.mapel,
    kelas: row.kelas,
    jenis: row.jenis,
    filename: row.filename,
    filetype: row.filetype,
    size: row.size,
    dataUrl: row.data_url || null,
    tanggal: row.tanggal
  }));
  gmHydrateDataUrls('lkpd_dokumen', appState.lkpdList);
}

// ===== Ambil data Asesmen dari Supabase =====
export async function loadAsesmenFromSupabase(){
  const { data, error } = await gmSelectDocMeta('asesmen_dokumen');
  if(error){ console.error('Gagal ambil data Asesmen:', error); return; }
  appState.asesmenList = data.map(row => ({
    id: row.local_id,
    dbId: row.id,
    judul: row.judul,
    mapel: row.mapel,
    kelas: row.kelas,
    jenis: row.jenis,
    filename: row.filename,
    filetype: row.filetype,
    size: row.size,
    dataUrl: row.data_url || null,
    tanggal: row.tanggal
  }));
  gmHydrateDataUrls('asesmen_dokumen', appState.asesmenList);
}

export async function loadSintaksFromSupabase(){
  appState.sintaksLoadError = null;
  let waktuData = null, statusData = null;
  try {
    const r1 = await sb.from('sintaks_waktu').select('*');
    if(r1.error){ console.error('Gagal ambil data sintaks_waktu:', r1.error); appState.sintaksLoadError = r1.error.message || 'Gagal memuat data sintaks_waktu'; }
    else waktuData = r1.data || [];
    const r2 = await sb.from('sintaks_status').select('*');
    if(r2.error){ console.error('Gagal ambil data sintaks_status:', r2.error); appState.sintaksLoadError = appState.sintaksLoadError || (r2.error.message || 'Gagal memuat data sintaks_status'); }
    else statusData = r2.data || [];
  } catch(e){
    console.error('Gagal ambil data Sintaks:', e);
    appState.sintaksLoadError = e.message || 'Gagal memuat data sintaks';
  }
  // Hanya timpa state & cache untuk tabel yang berhasil diambil; yang gagal tetap memakai cache/state lama
  if(waktuData){ planCacheWrite(PLAN_CACHE_KEYS.sintaksWaktu, waktuData); }
  if(statusData){ planCacheWrite(PLAN_CACHE_KEYS.sintaksStatus, statusData); }
  if(waktuData || statusData) applySintaksRows(waktuData, statusData);
}

export async function loadCptpatpFromSupabase(){
  try {
    let res = await sb.from('cptpatp').select('*').order('tanggal', { ascending: true });
    // Bila kolom 'tanggal' bermasalah, coba lagi tanpa pengurutan
    if(res.error){
      console.warn('Ambil CP-TP-ATP dengan order gagal, coba tanpa order:', res.error);
      res = await sb.from('cptpatp').select('*');
    }
    if(res.error) throw res.error;
    appState.cptpatpList = res.data || [];
    planCacheWrite(PLAN_CACHE_KEYS.cptpatp, appState.cptpatpList);
  } catch(error){
    // Jangan kosongkan data yang sudah ada: pakai cache bila state masih kosong
    console.error('Gagal ambil data CP-TP-ATP:', error);
    if(!appState.cptpatpList.length){ const c = planCacheRead(PLAN_CACHE_KEYS.cptpatp); if(c) appState.cptpatpList = c; }
  }
}

export async function loadProsemConfigFromSupabase(){
  try {
    const { data, error } = await sb.from('prosem_config').select('*');
    if(error) throw error;
    appState.prosemConfigList = data || [];
    planCacheWrite(PLAN_CACHE_KEYS.prosemConfig, appState.prosemConfigList);
  } catch(error){
    console.error('Gagal ambil data kalender Prosem:', error);
    if(!appState.prosemConfigList.length){ const c = planCacheRead(PLAN_CACHE_KEYS.prosemConfig); if(c) appState.prosemConfigList = c; }
  }
}

export async function loadProsemJadwalFromSupabase(){
  try {
    const { data, error } = await sb.from('prosem_jadwal').select('*');
    if(error) throw error;
    appState.prosemJadwalList = data || [];
    planCacheWrite(PLAN_CACHE_KEYS.prosemJadwal, appState.prosemJadwalList);
  } catch(error){
    console.error('Gagal ambil data jadwal Prosem:', error);
    if(!appState.prosemJadwalList.length){ const c = planCacheRead(PLAN_CACHE_KEYS.prosemJadwal); if(c) appState.prosemJadwalList = c; }
  }
}

// Muat ulang semua data perencanaan (CP-TP-ATP, Prota, Prosem) secara paralel.
// Prota memakai data CP-TP-ATP + kalender/jadwal Prosem, jadi semuanya ikut dimuat.
export function loadPerencanaanAll(){
  return Promise.allSettled([
    loadCptpatpFromSupabase(),
    loadProsemConfigFromSupabase(),
    loadProsemJadwalFromSupabase(),
    loadMediaFromSupabase(),
    loadSintaksFromSupabase(),
    loadLinkFromSupabase()
  ]);
}

export async function loadLinkFromSupabase(){
  try {
    let res = await sb.from('links').select('*').order('created_at', { ascending: false });
    if(res.error){
      console.warn('Ambil Link dengan order gagal, coba tanpa order:', res.error);
      res = await sb.from('links').select('*');
    }
    if(res.error) throw res.error;
    appState.linkList = res.data || [];
    planCacheWrite(PLAN_CACHE_KEYS.link, appState.linkList);
  } catch(error){
    console.error('Gagal ambil data Link:', error);
    if(!appState.linkList.length){ const c = planCacheRead(PLAN_CACHE_KEYS.link); if(c) appState.linkList = c; }
  }
}

// ===== Ambil data Media dari Supabase =====
export function mediaRowToItem(row){
  return {
    id: row.local_id,
    dbId: row.id,
    judul: row.judul,
    mapel: row.mapel,
    kelas: row.kelas,
    jenis: row.jenis,
    filename: row.filename,
    filetype: row.filetype,
    size: row.size,
    dataUrl: row.data_url,
    tanggal: row.tanggal
  };
}

export async function loadMediaFromSupabase(){
  try {
    let res = await sb.from('media_dokumen').select('*').order('tanggal', { ascending: false });
    if(res.error){
      console.warn('Ambil Media dengan order gagal, coba tanpa order:', res.error);
      res = await sb.from('media_dokumen').select('*');
    }
    if(res.error) throw res.error;
    appState.mediaList = (res.data || []).map(mediaRowToItem);
    // Cache: file (data URL) bisa besar; bila kuota penuh, simpan tanpa isi file
    const full = planCacheWrite(PLAN_CACHE_KEYS.media, appState.mediaList);
    if(!full) planCacheWrite(PLAN_CACHE_KEYS.media, appState.mediaList.map(m => Object.assign({}, m, { dataUrl: null })));
  } catch(error){
    console.error('Gagal ambil data Media:', error);
    if(!appState.mediaList.length){ const c = planCacheRead(PLAN_CACHE_KEYS.media); if(c) appState.mediaList = c; }
  }
}

// ===== Ambil Konfigurasi Jurnal (Profil) dari Supabase =====
export async function loadJwConfigFromSupabase(){
  const { data, error } = await sb.from('jurnal_config').select('*').eq('id', 1).maybeSingle();
  if(error){ console.error('Gagal ambil konfigurasi jurnal:', error); return; }
  if(data){
    jwConfig.nama = data.nama || '';
    jwConfig.nip = data.nip || '';
    jwConfig.sekolah = data.sekolah || '';
    jwConfig.alamat = data.alamat || '';
    jwConfig.telp = data.telp || '';
    jwConfig.instansi1 = data.instansi1 || '';
    jwConfig.instansi2 = data.instansi2 || '';
    jwConfig.kota = data.kota || '';
    jwConfig.logo = data.logo || '';
    if(data.modul_dari && data.modul_sampai){
      appState.sumatifModulDari = data.modul_dari;
      appState.sumatifModulSampai = data.modul_sampai;
      appState.MODUL_COUNT = data.modul_sampai;
      var elDari0 = document.getElementById('sumatifModulDari');
      var elSampai0 = document.getElementById('sumatifModulSampai');
      if (elDari0) elDari0.value = appState.sumatifModulDari;
      if (elSampai0) elSampai0.value = appState.sumatifModulSampai;
    }
  }
}

// ===== Ambil data jurnal dari Supabase =====
export async function loadJurnalFromSupabase(){
  const { data, error } = await sb.from('jurnal').select('*').order('tanggal', { ascending: false });
  if(error){ console.error('Gagal ambil data jurnal:', error); return; }
  appState.jwJournals = data.map(row => ({
    id: row.local_id, dbId: row.id, nama: row.nama, mapel: row.mapel, kelas: row.kelas,
    jam: row.jam, pk: row.pk, smt: row.smt, tanggal: row.tanggal, cp: row.cp, tp: row.tp,
    konten: row.konten, kompetensi: row.kompetensi, siswaAbsen: row.siswa_absen,
    catatan: row.catatan, foto: row.foto,
    sakit: row.sakit, izin: row.izin, alpha: row.alpha, total: row.total
  }));
}

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  SUPABASE_URL, SUPABASE_ANON_KEY, sb, TABEL_BERKAITAN_KELAS, GM_DOC_META, gmUrlInflight
});
