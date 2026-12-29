// File: 02-versi-react-src/src/legacy/backup.js
// Backup & Tahun Ajaran Baru: unduh JSON/Excel dan reset data.

import { triggerFileDownload } from './utils.js';
import { sb } from './supabase.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  getAllBackupTables, setBackupStatus, fetchAllBackupData, downloadBackupJson,
  downloadBackupExcel, renderBackupDomainList, toggleAllBackupDomains, checkBackupResetEnable,
  resetSelectedBackupDomains
});

// ===== Backup & Tahun Ajaran Baru =====
// Domain data per-tahun-ajaran yang bisa di-backup & direset.
// "Data Master" (pengaturan_master) dan "Konfigurasi Jurnal" (jurnal_config)
// sengaja TIDAK dimasukkan ke daftar reset karena itu pengaturan struktural
// aplikasi (bulan/tahun/mapel/kelas, identitas & kop surat) — bukan data
// tahun ajaran, dan aplikasi akan rusak kalau ikut dihapus.
export const BACKUP_DOMAINS = [
  { key:'students',           tables:['students'],           label:'Data Siswa' },
  { key:'attendance',         tables:['attendance'],         label:'Kehadiran / Absensi' },
  { key:'nilai_sumatif',      tables:['nilai_sumatif'],      label:'Nilai Sumatif' },
  { key:'nilai_formatif',     tables:['nilai_formatif'],     label:'Nilai Formatif' },
  { key:'nilai_akhir',        tables:['nilai_akhir'],        label:'Nilai Akhir / PTS-PAS' },
  { key:'jurnal',             tables:['jurnal'],             label:'Jurnal Mengajar' },
  { key:'rpp_dokumen',        tables:['rpp_dokumen'],        label:'RPP / Modul Ajar' },
  { key:'bahanajar_dokumen',  tables:['bahanajar_dokumen'],  label:'Bahan Ajar' },
  { key:'lkpd_dokumen',       tables:['lkpd_dokumen'],       label:'LKPD' },
  { key:'asesmen_dokumen',    tables:['asesmen_dokumen'],    label:'Assesmen &amp; Refleksi' },
  { key:'media_dokumen',      tables:['media_dokumen'],      label:'Media Pembelajaran' },
  { key:'jadwal',             tables:['jadwal'],             label:'Jadwal Mengajar' },
  { key:'sintaks',            tables:['sintaks_waktu','sintaks_status'], label:'Sintaks Pembelajaran' },
  { key:'cptpatp',            tables:['cptpatp'],            label:'CP-TP-ATP' },
  { key:'prosem',             tables:['prosem_config','prosem_jadwal'], label:'Prota &amp; Prosem' },
  { key:'links',              tables:['links'],              label:'Link' }
];

// Tabel pengaturan yang ikut di-backup (untuk arsip) tapi TIDAK bisa direset dari sini.
export const BACKUP_SETTINGS_TABLES = ['pengaturan_master', 'jurnal_config'];

// Kolom yang dipakai untuk filter "hapus semua baris" tiap tabel (kolom yang
// dipastikan ada & selalu terisi berdasarkan cara tabel ini dipakai di aplikasi).
export const TABLE_DELETE_FILTER_COL = {
  students: 'nis', attendance: 'student_id', nilai_sumatif: 'student_id',
  nilai_formatif: 'student_id', nilai_akhir: 'student_id', jurnal: 'id',
  rpp_dokumen: 'id', bahanajar_dokumen: 'id', lkpd_dokumen: 'id',
  asesmen_dokumen: 'id', media_dokumen: 'id', jadwal: 'id',
  sintaks_waktu: 'model_nama', sintaks_status: 'model_nama',
  cptpatp: 'id', links: 'id', prosem_config: 'id', prosem_jadwal: 'id'
};

// Kolom berisi file/base64 besar — dikecualikan dari Excel (tetap ada di JSON).
export const BACKUP_HEAVY_COLUMNS = ['data_url', 'foto', 'logo'];

export function getAllBackupTables(){
  const set = new Set();
  BACKUP_DOMAINS.forEach(d => d.tables.forEach(t => set.add(t)));
  BACKUP_SETTINGS_TABLES.forEach(t => set.add(t));
  return Array.from(set);
}

export function setBackupStatus(msg, isError){
  const el = document.getElementById('backupStatusMsg');
  if(!el) return;
  el.style.color = isError ? '#dc2626' : 'var(--green)';
  el.textContent = msg;
}

export async function fetchAllBackupData(){
  const tables = getAllBackupTables();
  const result = {};
  for(const table of tables){
    const { data, error } = await sb.from(table).select('*');
    result[table] = error ? { error: error.message } : data;
  }
  return result;
}

export async function downloadBackupJson(){
  const btn = document.getElementById('btnBackupJson');
  btn.disabled = true;
  setBackupStatus('Mengambil semua data dari server...');
  try{
    const data = await fetchAllBackupData();
    const backupObj = {
      meta: {
        aplikasi: 'Si Jago - guritmengajar',
        diekspor_pada: new Date().toISOString(),
        catatan: 'Backup lengkap seluruh data (termasuk file/foto terlampir). Simpan file ini sebagai arsip tahun ajaran.'
      },
      data
    };
    const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: 'application/json' });
    const filename = 'backup-sijago-' + new Date().toISOString().slice(0,10) + '.json';
    triggerFileDownload(blob, filename);
    setBackupStatus('✓ Backup JSON berhasil diunduh: ' + filename);
  }catch(err){
    console.error(err);
    setBackupStatus('⚠ Gagal mengunduh backup JSON: ' + (err.message || err), true);
  }finally{
    btn.disabled = false;
  }
}

export async function downloadBackupExcel(){
  const btn = document.getElementById('btnBackupExcel');
  btn.disabled = true;
  setBackupStatus('Menyiapkan file Excel...');
  try{
    if(typeof XLSX === 'undefined'){ throw new Error('Modul Excel belum siap, coba lagi sebentar.'); }
    const tables = getAllBackupTables();
    const wb = XLSX.utils.book_new();
    for(const table of tables){
      const { data, error } = await sb.from(table).select('*');
      const sheetName = table.length > 31 ? table.slice(0,31) : table;
      if(error){
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Error: ' + error.message]]), sheetName);
        continue;
      }
      if(!data || !data.length){
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tidak ada data']]), sheetName);
        continue;
      }
      const cleaned = data.map(row => {
        const copy = { ...row };
        BACKUP_HEAVY_COLUMNS.forEach(col => { if(copy[col]) copy[col] = '[FILE tersimpan — lihat backup JSON]'; });
        return copy;
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cleaned), sheetName);
    }
    XLSX.writeFile(wb, 'backup-sijago-' + new Date().toISOString().slice(0,10) + '.xlsx');
    setBackupStatus('✓ Backup Excel berhasil diunduh.');
  }catch(err){
    console.error(err);
    setBackupStatus('⚠ Gagal membuat backup Excel: ' + (err.message || err), true);
  }finally{
    btn.disabled = false;
  }
}

export function renderBackupDomainList(){
  const wrap = document.getElementById('backupDomainList');
  if(!wrap) return;
  wrap.innerHTML = BACKUP_DOMAINS.map(d => `
    <label style="display:flex;align-items:center;gap:8px;padding:9px 12px;border:1px solid var(--line);border-radius:8px;cursor:pointer;background:var(--panel);">
      <input type="checkbox" class="backupDomainChk" value="${d.key}" onchange="checkBackupResetEnable()">
      <span style="font-size:13px;">${d.label}</span>
    </label>
  `).join('');
  document.getElementById('backupSelectAllChk').checked = false;
  document.getElementById('backupConfirmInput').value = '';
  checkBackupResetEnable();
}

export function toggleAllBackupDomains(checked){
  document.querySelectorAll('.backupDomainChk').forEach(el => { el.checked = checked; });
  checkBackupResetEnable();
}

export function checkBackupResetEnable(){
  const anyChecked = document.querySelectorAll('.backupDomainChk:checked').length > 0;
  const confirmEl = document.getElementById('backupConfirmInput');
  const confirmVal = confirmEl ? confirmEl.value.trim().toUpperCase() : '';
  const btn = document.getElementById('btnResetBackupData');
  if(btn) btn.disabled = !(anyChecked && confirmVal === 'HAPUS');
}

export async function resetSelectedBackupDomains(){
  const checked = Array.from(document.querySelectorAll('.backupDomainChk:checked')).map(el => el.value);
  if(!checked.length) return;
  const domainsMap = {}; BACKUP_DOMAINS.forEach(d => { domainsMap[d.key] = d; });
  const namaTerpilih = checked.map(k => domainsMap[k].label.replace(/&amp;/g,'&')).join(', ');
  const sure = confirm(
    'Anda akan MENGHAPUS PERMANEN data berikut dari server:\n\n' + namaTerpilih +
    '\n\nTindakan ini TIDAK BISA dibatalkan. Pastikan Anda sudah mengunduh backup.\n\nLanjutkan?'
  );
  if(!sure) return;

  const btn = document.getElementById('btnResetBackupData');
  btn.disabled = true;
  const originalText = btn.textContent;
  btn.textContent = 'Menghapus...';
  const errors = [];
  for(const key of checked){
    const domain = domainsMap[key];
    for(const table of domain.tables){
      const filterCol = TABLE_DELETE_FILTER_COL[table] || 'id';
      const { error } = await sb.from(table).delete().not(filterCol, 'is', null);
      if(error) errors.push(table + ': ' + error.message);
    }
  }
  if(errors.length){
    alert('Sebagian data gagal dihapus:\n\n' + errors.join('\n') + '\n\nData lain yang berhasil dihapus tetap terhapus. Coba lagi untuk yang gagal.');
    btn.textContent = originalText;
    checkBackupResetEnable();
  } else {
    alert('✓ Data terpilih berhasil dihapus. Halaman akan dimuat ulang.');
    window.location.reload();
  }
}

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  BACKUP_DOMAINS, BACKUP_SETTINGS_TABLES, TABLE_DELETE_FILTER_COL, BACKUP_HEAVY_COLUMNS
});
