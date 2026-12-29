// File: 02-versi-react-src/src/legacy/jurnal.js
// Jurnal Mengajar (modul jw*): form, arsip, konfigurasi, PDF.

import { appState, attendanceKey } from './state.js';
import { dowFull } from './utils.js';
import { sb } from './supabase.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  jwInit, showJurnalTab, jwChangeCount, jwUpdateTotal, jwAutoFillAbsensi, jwAutoFillFromJadwal,
  jwLoadFoto, jwRemoveFoto, jwLoadConfig, jwCfgLogoChange, jwCfgLogoRemove, jwSaveConfig,
  jwShowToast, jwCollectFormData, jwSimpanJurnal, jwDownloadJurnal, jwResetForm,
  jwSendPDFtoKodular, jwRenderArchive, jwEditJournal, jwDeleteJournal, jwDownloadSinglePDF,
  jwDownloadAllPDF, jwGeneratePDF
});

export const jwConfig = { nama: '', nip: '', sekolah: '', alamat: '', telp: '', instansi1: '', instansi2: '', kota: '', logo: '' };

try { appState.jwJournals = JSON.parse(localStorage.getItem('gm_journals') || '[]'); } catch(e) { appState.jwJournals = []; }

export function jwInit(){
  var now = new Date();
  var tglEl = document.getElementById('jwTanggal');
  if (tglEl) tglEl.value = now.toISOString().split('T')[0];
  jwLoadConfig();
  jwUpdateTotal();
  jwAutoFillAbsensi();
  var elDari = document.getElementById('sumatifModulDari');
  var elSampai = document.getElementById('sumatifModulSampai');
  if (elDari) elDari.value = appState.sumatifModulDari;
  if (elSampai) elSampai.value = appState.sumatifModulSampai;
  var elFDari = document.getElementById('formatifModulDari');
  var elFSampai = document.getElementById('formatifModulSampai');
  if (elFDari) elFDari.value = appState.formatifModulDari;
  if (elFSampai) elFSampai.value = appState.formatifModulSampai;
}

export function showJurnalTab(tab){
  var names = { buat:'Buat', arsip:'Arsip', config:'Config' };
  document.querySelectorAll('.jurnal-app .jw-page').forEach(function(p){ p.classList.remove('active'); });
  document.querySelectorAll('.jurnal-app .jw-tab').forEach(function(b){ b.classList.remove('active'); });
  document.getElementById('jwPage' + names[tab]).classList.add('active');
  document.getElementById('jwTabBtn' + names[tab]).classList.add('active');
  if (tab === 'arsip') jwRenderArchive();
}

export function jwChangeCount(type, delta){
  appState.jwCounts[type] = Math.max(0, appState.jwCounts[type] + delta);
  var names = { sakit:'Sakit', izin:'Izin', alpha:'Alpha' };
  document.getElementById('jwVal' + names[type]).textContent = appState.jwCounts[type];
  jwUpdateTotal();
}

export function jwUpdateTotal(){
  var total = appState.jwCounts.sakit + appState.jwCounts.izin + appState.jwCounts.alpha;
  document.getElementById('jwValTotal').textContent = String(total).padStart(2, '0');
}

export const _jwBulanNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

export const _jwStatusLabel = { S: 'Sakit', I: 'Izin', A: 'Alpha' };

// Menarik rekap Sakit/Izin/Alpha & daftar siswa tidak hadir dari data
// "Kehadiran Siswa" (attendanceByKelas) sesuai Kelas & Tanggal yang dipilih di Jurnal.
export function jwAutoFillAbsensi(){
  if (typeof appState.jwCounts === 'undefined') return; // belum siap saat init awal
  jwAutoFillFromJadwal();
  var kelasEl = document.getElementById('jwKelas');
  var tglEl = document.getElementById('jwTanggal');
  if (!kelasEl || !tglEl) return;
  var kelas = kelasEl.value;
  var tglVal = tglEl.value;

  var counts = { sakit: 0, izin: 0, alpha: 0 };
  var absenLines = [];

  if (kelas && tglVal && typeof appState.attendanceByKelas !== 'undefined' && typeof appState.studentsByKelas !== 'undefined') {
    var dt = new Date(tglVal + 'T00:00:00');
    var bulanNama = _jwBulanNames[dt.getMonth()];
    var tahun = dt.getFullYear();
    var day = dt.getDate();
    var att = appState.attendanceByKelas[kelas] || {};
    var siswaKelas = appState.studentsByKelas[kelas] || [];

    siswaKelas.forEach(function(s){
      var status = att[attendanceKey(s.id, bulanNama, tahun, day)];
      if (status === 'S') { counts.sakit++; absenLines.push(s.name + ' - Sakit'); }
      else if (status === 'I') { counts.izin++; absenLines.push(s.name + ' - Izin'); }
      else if (status === 'A') { counts.alpha++; absenLines.push(s.name + ' - Alpha'); }
    });
  }

  appState.jwCounts.sakit = counts.sakit;
  appState.jwCounts.izin = counts.izin;
  appState.jwCounts.alpha = counts.alpha;
  document.getElementById('jwValSakit').textContent = counts.sakit;
  document.getElementById('jwValIzin').textContent = counts.izin;
  document.getElementById('jwValAlpha').textContent = counts.alpha;
  jwUpdateTotal();

  var siswaAbsenField = document.getElementById('jwSiswaAbsen');
  if (siswaAbsenField) siswaAbsenField.value = absenLines.join('\n');
}

// Mengisi otomatis Kelas (jika masih kosong), Jam Pelajaran & Mapel
// pada form Jurnal berdasarkan data "Jadwal Mengajar" yang sudah ada,
// dicocokkan lewat Hari (didapat dari Tanggal) dan Kelas yang dipilih.
export function jwAutoFillFromJadwal(){
  var tglEl = document.getElementById('jwTanggal');
  var kelasEl = document.getElementById('jwKelas');
  var mapelEl = document.getElementById('jwMapel');
  var jamEl = document.getElementById('jwJam');
  if (!tglEl || !kelasEl || !tglEl.value || typeof appState.jadwalList === 'undefined') return;

  var dt = new Date(tglEl.value + 'T00:00:00');
  var hariIni = dowFull[dt.getDay()];
  var sesiHariIni = appState.jadwalList.filter(function(j){ return j.hari === hariIni; });

  // Jika Kelas belum dipilih dan hanya ada 1 kelas yang punya jadwal hari itu, pilih otomatis
  if (!kelasEl.value) {
    var kelasUnik = sesiHariIni.map(function(j){ return j.kelas; })
      .filter(function(k, idx, arr){ return arr.indexOf(k) === idx; });
    if (kelasUnik.length === 1) kelasEl.value = kelasUnik[0];
  }

  var kelas = kelasEl.value;
  if (!kelas) return;

  var sesiKelas = sesiHariIni.filter(function(j){ return j.kelas === kelas; })
    .sort(function(a,b){ return String(a.jam).localeCompare(String(b.jam)); });
  if (sesiKelas.length === 0) return; // tidak ada jadwal cocok hari itu, biarkan isian manual

  if (jamEl) {
    var jamUnik = sesiKelas.map(function(j){ return j.jam; })
      .filter(function(v, idx, arr){ return arr.indexOf(v) === idx; });
    jamEl.value = jamUnik.join(', ');
  }
  if (mapelEl) {
    var mapelLabel = function(code){
      var list = (typeof appState.mapelList !== 'undefined') ? appState.mapelList : [];
      var m = list.find(function(x){ return x.code === code; });
      return m ? m.label : code;
    };
    var mapelUnik = sesiKelas.map(function(j){ return mapelLabel(j.mapel); })
      .filter(function(v, idx, arr){ return arr.indexOf(v) === idx; });
    mapelEl.value = mapelUnik.join(', ');
  }
}

export function jwLoadFoto(e){
  var file = e.target.files[0];
  if (!file) return;
  var img = new Image();
  var url = URL.createObjectURL(file);
  img.onload = function(){
    var MAX = 800;
    var w = img.width, h = img.height;
    if (w > MAX) { h = Math.round(h * MAX / w); w = MAX; }
    var canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
    appState.jwFotoDataURL = canvas.toDataURL('image/jpeg', 0.7);
    URL.revokeObjectURL(url);
    var prev = document.getElementById('jwFotoPreview');
    prev.src = appState.jwFotoDataURL;
    prev.style.display = 'block';
    document.getElementById('jwFotoPlaceholder').style.display = 'none';
    document.getElementById('jwFotoRemove').style.display = 'flex';
    document.getElementById('jwFotoArea').style.cursor = 'default';
  };
  img.src = url;
}

export function jwRemoveFoto(e){
  if (e && e.stopPropagation) e.stopPropagation();
  appState.jwFotoDataURL = null;
  var prev = document.getElementById('jwFotoPreview');
  prev.style.display = 'none';
  prev.src = '';
  document.getElementById('jwFotoPlaceholder').style.display = 'flex';
  document.getElementById('jwFotoRemove').style.display = 'none';
  document.getElementById('jwFotoArea').style.cursor = 'pointer';
  document.getElementById('jwFotoInput').value = '';
}

export function jwLoadConfig(){
  document.getElementById('jwCfgNama').value      = jwConfig.nama      || '';
  document.getElementById('jwCfgNip').value       = jwConfig.nip       || '';
  document.getElementById('jwCfgInstansi1').value = jwConfig.instansi1 || '';
  document.getElementById('jwCfgInstansi2').value = jwConfig.instansi2 || '';
  document.getElementById('jwCfgSekolah').value   = jwConfig.sekolah   || '';
  document.getElementById('jwCfgAlamat').value    = jwConfig.alamat    || '';
  document.getElementById('jwCfgTelp').value      = jwConfig.telp      || '';
  document.getElementById('jwCfgKota').value      = jwConfig.kota      || '';
  if (jwConfig.logo) {
    document.getElementById('jwCfgLogoPreview').src = jwConfig.logo;
    document.getElementById('jwCfgLogoPreviewWrap').style.display = 'flex';
  }
  if (jwConfig.nama && !document.getElementById('jwNama').value) {
    document.getElementById('jwNama').value = jwConfig.nama;
  }
}

export function jwCfgLogoChange(e){
  var file = e.target.files[0];
  if(!file) return;
  if(file.size > 2 * 1024 * 1024){ alert('Ukuran logo maksimal 2MB.'); e.target.value=''; return; }
  var reader = new FileReader();
  reader.onload = function(ev){
    jwConfig.logo = ev.target.result;
    document.getElementById('jwCfgLogoPreview').src = jwConfig.logo;
    document.getElementById('jwCfgLogoPreviewWrap').style.display = 'flex';
  };
  reader.readAsDataURL(file);
}

export function jwCfgLogoRemove(){
  jwConfig.logo = '';
  document.getElementById('jwCfgLogoInput').value = '';
  document.getElementById('jwCfgLogoPreviewWrap').style.display = 'none';
}

export async function jwSaveConfig(){
  jwConfig.nama      = document.getElementById('jwCfgNama').value;
  jwConfig.nip       = document.getElementById('jwCfgNip').value;
  jwConfig.instansi1 = document.getElementById('jwCfgInstansi1').value;
  jwConfig.instansi2 = document.getElementById('jwCfgInstansi2').value;
  jwConfig.sekolah   = document.getElementById('jwCfgSekolah').value;
  jwConfig.alamat    = document.getElementById('jwCfgAlamat').value;
  jwConfig.telp      = document.getElementById('jwCfgTelp').value;
  jwConfig.kota      = document.getElementById('jwCfgKota').value;

  const { error } = await sb.from('jurnal_config').upsert({
    id: 1,
    nama: jwConfig.nama, nip: jwConfig.nip, sekolah: jwConfig.sekolah, alamat: jwConfig.alamat, telp: jwConfig.telp,
    instansi1: jwConfig.instansi1, instansi2: jwConfig.instansi2, kota: jwConfig.kota, logo: jwConfig.logo
  }, { onConflict: 'id' });
  if(error){ console.error('Gagal simpan konfigurasi jurnal:', error); jwShowToast('⚠ Gagal menyimpan konfigurasi ke server.', 'error'); return; }

  var namaField = document.getElementById('jwNama');
  if (namaField && jwConfig.nama) namaField.value = jwConfig.nama;
  jwShowToast('✅ Konfigurasi jurnal disimpan!');
}

export function jwShowToast(msg, type){
  var t = document.getElementById('jwToast');
  t.textContent = msg;
  t.className = 'jw-toast show' + (type ? ' ' + type : '');
  if (appState._jwToastTimer) clearTimeout(appState._jwToastTimer);
  appState._jwToastTimer = setTimeout(function(){ t.classList.remove('show'); }, 3000);
}

export function jwCollectFormData(){
  var nama       = document.getElementById('jwNama').value.trim();
  var mapel      = document.getElementById('jwMapel').value.trim();
  var kelas      = document.getElementById('jwKelas').value.trim();
  var jam        = document.getElementById('jwJam').value.trim();
  var pk         = document.getElementById('jwPk').value.trim();
  var smt        = document.getElementById('jwSmt').value;
  var tanggal    = document.getElementById('jwTanggal').value;
  var cp         = document.getElementById('jwCp').value.trim();
  var tp         = document.getElementById('jwTp').value.trim();
  var konten     = document.getElementById('jwKonten').value.trim();
  var kompetensi = document.getElementById('jwKompetensi').value.trim();
  var siswaAbsen = document.getElementById('jwSiswaAbsen').value.trim();
  var catatan    = document.getElementById('jwCatatan').value.trim();
  var isEditing  = (appState.jwEditingIdx !== null && appState.jwJournals[appState.jwEditingIdx]);
  var total      = appState.jwCounts.sakit + appState.jwCounts.izin + appState.jwCounts.alpha;

  return {
    id: isEditing ? appState.jwJournals[appState.jwEditingIdx].id : Date.now(),
    nama: nama, mapel: mapel, kelas: kelas, jam: jam, pk: pk, smt: smt,
    tanggal: tanggal, cp: cp, tp: tp, konten: konten, kompetensi: kompetensi,
    siswaAbsen: siswaAbsen, catatan: catatan, foto: appState.jwFotoDataURL,
    sakit: appState.jwCounts.sakit, izin: appState.jwCounts.izin, alpha: appState.jwCounts.alpha,
    total: total
  };
}

export async function jwSimpanJurnal(){
  var data = jwCollectFormData();

  if (!data.nama || !data.mapel || !data.tanggal) {
    jwShowToast('⚠ Nama, Mapel, dan Tanggal wajib diisi!', 'error');
    return;
  }

  var isEditing = (appState.jwEditingIdx !== null && appState.jwJournals[appState.jwEditingIdx]);

  if (isEditing) {
    var dbId = appState.jwJournals[appState.jwEditingIdx].dbId;
    var { error } = await sb.from('jurnal').update({
      nama: data.nama, mapel: data.mapel, kelas: data.kelas, jam: data.jam, pk: data.pk, smt: data.smt,
      tanggal: data.tanggal, cp: data.cp, tp: data.tp, konten: data.konten, kompetensi: data.kompetensi,
      siswa_absen: data.siswaAbsen, catatan: data.catatan, foto: data.foto,
      sakit: data.sakit, izin: data.izin, alpha: data.alpha, total: data.total
    }).eq('id', dbId);
    if(error){ jwShowToast('⚠ Gagal update ke database: ' + error.message, 'error'); return; }
    data.dbId = dbId;
    appState.jwJournals[appState.jwEditingIdx] = data;
  } else {
    var { data: inserted, error } = await sb.from('jurnal').insert({
      local_id: data.id, nama: data.nama, mapel: data.mapel, kelas: data.kelas, jam: data.jam, pk: data.pk, smt: data.smt,
      tanggal: data.tanggal, cp: data.cp, tp: data.tp, konten: data.konten, kompetensi: data.kompetensi,
      siswa_absen: data.siswaAbsen, catatan: data.catatan, foto: data.foto,
      sakit: data.sakit, izin: data.izin, alpha: data.alpha, total: data.total
    }).select().single();
    if(error){ jwShowToast('⚠ Gagal simpan ke database: ' + error.message, 'error'); return; }
    data.dbId = inserted.id;
    appState.jwJournals.unshift(data);
  }

  try { localStorage.setItem('gm_journals', JSON.stringify(appState.jwJournals)); } catch(e) {}

  jwShowToast(isEditing ? '✅ Jurnal diperbarui!' : '✅ Jurnal tersimpan!');
  jwResetForm();
}

export function jwDownloadJurnal(){
  var data = jwCollectFormData();

  if (!data.nama || !data.mapel || !data.tanggal) {
    jwShowToast('⚠ Nama, Mapel, dan Tanggal wajib diisi!', 'error');
    return;
  }

  document.getElementById('jwPdfLoading').classList.add('show');
  setTimeout(function(){
    try { jwGeneratePDF(data); jwShowToast('📄 PDF sedang diunduh...'); }
    catch(err) { console.error(err); jwShowToast('⚠ Gagal buat PDF', 'error'); }
    document.getElementById('jwPdfLoading').classList.remove('show');
  }, 50);
}

export function jwResetForm(){
  ['jwNama','jwMapel','jwKelas','jwJam','jwPk','jwCp','jwTp','jwKonten','jwKompetensi','jwSiswaAbsen','jwCatatan'].forEach(function(id){
    var el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('jwSmt').value = '1 (Ganjil)';
  document.getElementById('jwTanggal').value = new Date().toISOString().split('T')[0];
  appState.jwCounts = { sakit: 0, izin: 0, alpha: 0 };
  var names = { sakit:'Sakit', izin:'Izin', alpha:'Alpha' };
  ['sakit','izin','alpha'].forEach(function(t){ document.getElementById('jwVal'+names[t]).textContent = '0'; });
  jwUpdateTotal();
  jwRemoveFoto(null);
  if (jwConfig.nama) document.getElementById('jwNama').value = jwConfig.nama;
  document.getElementById('jwPk').value = 'Teknik Audio Video';
  appState.jwEditingIdx = null;
  var btn = document.querySelector('.jw-save-btn');
  if (btn) btn.innerHTML = '💾 Simpan';
}

export function jwSendPDFtoKodular(filename, base64pdf){
  var safeFilename = filename.replace(/[|]/g, '_');
  if (typeof window.AppInventor !== 'undefined') {
    var payload = 'PDF_DOWNLOAD|' + safeFilename + '|' + base64pdf;
    window.AppInventor.setWebViewString(payload);
    return;
  }
  try {
    var byteChars = atob(base64pdf);
    var byteNums  = new Uint8Array(byteChars.length);
    for (var i = 0; i < byteChars.length; i++) { byteNums[i] = byteChars.charCodeAt(i); }
    var blob = new Blob([byteNums], { type: 'application/pdf' });
    gmSaveBlob(blob, safeFilename);
  } catch(e) {
    jwShowToast('⚠ Tidak bisa simpan PDF.', 'error');
  }
}

export function jwRenderArchive(){
  var container = document.getElementById('jwArchiveList');
  appState.jwJournals.sort(function(a, b){ return (b.tanggal||'').localeCompare(a.tanggal||''); });
  if (appState.jwJournals.length === 0) {
    container.innerHTML = '<div class="jw-empty"><div class="ico">📋</div><h3>Belum ada jurnal</h3><p>Buat jurnal baru dari tab "Buat Jurnal"</p></div>';
    return;
  }
  var dayNames = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  container.innerHTML = appState.jwJournals.map(function(j, idx){
    var dateObj    = new Date(j.tanggal + 'T00:00:00');
    var dayLabel   = dayNames[dateObj.getDay()];
    var totalAbsen = (j.sakit||0) + (j.izin||0) + (j.alpha||0);
    var fotoHTML   = j.foto ? '<img class="jc-img" src="'+j.foto+'" alt="Foto" loading="lazy"/>' : '';
    return '<div class="jw-journal-card">' +
      '<div class="jc-header"><div class="jc-tags">' +
      '<span class="jw-tag mapel">'+(j.mapel||'MAPEL')+'</span>' +
      '<span class="jw-tag date">'+j.tanggal+' — '+dayLabel.toUpperCase()+'</span>' +
      '</div><div class="jc-actions">' +
      '<button class="jw-icon-btn" onclick="jwDownloadSinglePDF('+idx+')" title="Download PDF">📄</button>' +
      '<button class="jw-icon-btn" onclick="jwEditJournal('+idx+')" title="Edit">✏️</button>' +
      '<button class="jw-icon-btn" onclick="jwDeleteJournal('+idx+')" title="Hapus">🗑</button>' +
      '</div></div>' +
      fotoHTML +
      '<div class="jc-mapel">'+(j.mapel||'-')+'</div>' +
      '<div class="jc-materi">'+(j.konten||j.cp||j.mapel||'-')+'</div>' +
      '<div class="jc-meta">' +
        '<div class="jc-meta-item"><label>Jam Ke</label><span>'+(j.jam||'-')+'</span></div>' +
        '<div class="jc-meta-item"><label>Smt</label><span>'+(j.smt?j.smt.split(' ')[0]:'-')+'</span></div>' +
        '<div class="jc-meta-item"><label>Catatan</label><span>'+(j.catatan?j.catatan.substring(0,25)+(j.catatan.length>25?'...':''):'-')+'</span></div>' +
        '<div class="jc-meta-item"><label>Absen</label><span>'+totalAbsen+'</span></div>' +
      '</div></div>';
  }).join('');
}

export function jwEditJournal(idx){
  var j = appState.jwJournals[idx];
  if (!j) return;
  appState.jwEditingIdx = idx;

  document.getElementById('jwNama').value       = j.nama || '';
  document.getElementById('jwMapel').value      = j.mapel || '';
  document.getElementById('jwKelas').value      = j.kelas || '';
  document.getElementById('jwJam').value        = j.jam || '';
  document.getElementById('jwPk').value         = j.pk || '';
  document.getElementById('jwSmt').value        = j.smt || '1 (Ganjil)';
  document.getElementById('jwTanggal').value    = j.tanggal || '';
  document.getElementById('jwCp').value         = j.cp || '';
  document.getElementById('jwTp').value         = j.tp || '';
  document.getElementById('jwKonten').value     = j.konten || '';
  document.getElementById('jwKompetensi').value = j.kompetensi || '';
  document.getElementById('jwSiswaAbsen').value = j.siswaAbsen || '';
  document.getElementById('jwCatatan').value    = j.catatan || '';

  appState.jwCounts = { sakit: j.sakit || 0, izin: j.izin || 0, alpha: j.alpha || 0 };
  document.getElementById('jwValSakit').textContent = appState.jwCounts.sakit;
  document.getElementById('jwValIzin').textContent  = appState.jwCounts.izin;
  document.getElementById('jwValAlpha').textContent = appState.jwCounts.alpha;
  jwUpdateTotal();

  appState.jwFotoDataURL = j.foto || null;
  var prev = document.getElementById('jwFotoPreview');
  if (appState.jwFotoDataURL) {
    prev.src = appState.jwFotoDataURL;
    prev.style.display = 'block';
    document.getElementById('jwFotoPlaceholder').style.display = 'none';
    document.getElementById('jwFotoRemove').style.display = 'flex';
    document.getElementById('jwFotoArea').style.cursor = 'default';
  } else {
    jwRemoveFoto(null);
  }

  var btn = document.querySelector('.jw-save-btn');
  if (btn) btn.innerHTML = '✏️ Update Jurnal';

  showJurnalTab('buat');
  jwShowToast('✏️ Mode edit jurnal aktif');
}

export async function jwDeleteJournal(idx){
  if (!confirm('Hapus jurnal ini?')) return;
  var dbId = appState.jwJournals[idx] && appState.jwJournals[idx].dbId;
  if(dbId){
    var { error } = await sb.from('jurnal').delete().eq('id', dbId);
    if(error){ jwShowToast('⚠ Gagal hapus dari database: ' + error.message, 'error'); return; }
  }
  appState.jwJournals.splice(idx, 1);
  try { localStorage.setItem('gm_journals', JSON.stringify(appState.jwJournals)); } catch(e) {}
  jwRenderArchive();
  jwShowToast('🗑 Jurnal dihapus');
}

export function jwDownloadSinglePDF(idx){
  document.getElementById('jwPdfLoading').classList.add('show');
  setTimeout(function(){
    try { jwGeneratePDF(appState.jwJournals[idx]); }
    catch(e) { console.error(e); jwShowToast('⚠ Gagal buat PDF', 'error'); }
    document.getElementById('jwPdfLoading').classList.remove('show');
  }, 50);
}

export function jwDownloadAllPDF(){
  if (appState.jwJournals.length === 0) { jwShowToast('⚠ Tidak ada jurnal', 'error'); return; }
  var i = 0;
  function next(){
    if (i >= appState.jwJournals.length) { jwShowToast('✅ Semua PDF selesai!'); return; }
    document.getElementById('jwPdfLoading').classList.add('show');
    setTimeout(function(){
      try { jwGeneratePDF(appState.jwJournals[i]); } catch(e) {}
      document.getElementById('jwPdfLoading').classList.remove('show');
      i++;
      setTimeout(next, 600);
    }, 50);
  }
  next();
  jwShowToast('📥 Mengunduh ' + appState.jwJournals.length + ' PDF...');
}

// ─── PDF GENERATOR (Jurnal Mengajar) ───────────────────────────────────────
export function jwGeneratePDF(data){
  if (!window.jspdf) { jwShowToast('⚠ Library PDF belum siap, coba lagi', 'error'); return; }
  var jsPDF = window.jspdf.jsPDF;
  var doc   = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  var W = 210, H = 297;
  var mL = 14, mR = 14, CW = W - mL - mR;
  var y  = 11;
  var FS = 8, LH = 5, RH = 7.5;

  var cAcc  = [0,160,200], cAdk = [0,100,140], cDark = [30,50,70];
  var cMid  = [80,115,140], cAlt = [236,248,253], cLine = [190,225,238], cWht = [255,255,255];

  var sekolah   = jwConfig.sekolah   || 'SEKOLAH MENENGAH KEJURUAN NEGERI 3 SURABAYA';
  var alamat    = jwConfig.alamat    || 'Jalan Jend. A Yani Nomor 319';
  var telp      = jwConfig.telp      || '(031) 8412886, (031) 8417394, Fax. 8416686';
  var instansi1 = jwConfig.instansi1 || 'PEMERINTAH PROVINSI JAWA TIMUR';
  var instansi2 = jwConfig.instansi2 || 'DINAS PENDIDIKAN';
  var kota      = jwConfig.kota      || 'S U R A B A Y A  (60234)';
  var logo      = jwConfig.logo      || '';

  function setF(s,sz) { doc.setFont('helvetica',s); doc.setFontSize(sz||FS); }
  function setC() { doc.setTextColor.apply(doc,arguments); }
  function setD() { doc.setDrawColor.apply(doc,arguments); }
  function setFill() { doc.setFillColor.apply(doc,arguments); }
  function imgFormat(dataUrl) {
    if (dataUrl.indexOf('image/jpeg') !== -1 || dataUrl.indexOf('image/jpg') !== -1) return 'JPEG';
    if (dataUrl.indexOf('image/webp') !== -1) return 'WEBP';
    return 'PNG';
  }

  function secBar(title) {
    setFill.apply(null,cAcc); doc.roundedRect(mL,y,CW,7,0.8,0.8,'F');
    setF('bold',8.5); setC.apply(null,cWht);
    doc.text(title,mL+3.5,y+4.8); y+=9.5;
  }
  function row2col(items, shade) {
    if (shade) { setFill.apply(null,cAlt); doc.rect(mL,y,CW,RH,'F'); }
    items.forEach(function(it) {
      setF('bold',FS); setC.apply(null,cAdk); doc.text(it.label,it.lx,y+5);
      setF('normal',FS); setC.apply(null,cDark); doc.text(': '+(it.value||'-'),it.vx,y+5);
    });
    setD.apply(null,cLine); doc.setLineWidth(0.15);
    doc.line(mL,y+RH,mL+CW,y+RH); y+=RH;
  }
  function contentBlock(l1,v1,l2,v2) {
    var half=CW/2, maxW=half-6;
    setF('normal',FS);
    var s1=doc.splitTextToSize(v1||'-',maxW).slice(0,2);
    var s2=doc.splitTextToSize(v2||'-',maxW).slice(0,2);
    var rows=Math.max(s1.length,s2.length);
    var yL=y+5, yR=y+6.8, yV=y+12;
    var bH=13+rows*LH;
    setF('bold',FS); setC.apply(null,cAdk);
    doc.text(l1,mL+2,yL); doc.text(l2,mL+half+2,yL);
    setD.apply(null,cLine); doc.setLineWidth(0.2);
    doc.line(mL,yR,mL+half-2,yR); doc.line(mL+half,yR,mL+CW,yR);
    setF('normal',FS); setC.apply(null,cDark);
    for(var i=0;i<rows;i++) {
      if(s1[i]) doc.text(s1[i],mL+2,yV+i*LH);
      if(s2[i]) doc.text(s2[i],mL+half+2,yV+i*LH);
    }
    setD.apply(null,cLine); doc.setLineWidth(0.2);
    doc.line(mL,y+bH,mL+CW,y+bH); y+=bH+2;
  }

  // HEADER (Kop Surat resmi)
  var cBlack = [15,15,15];
  var logoSize = 20;
  var hasLogo = false;
  if (logo) {
    try { doc.addImage(logo, imgFormat(logo), mL, y, logoSize, logoSize); hasLogo = true; } catch(e) {}
  }
  var textCX = W/2;
  var hy = y + 3;
  if (instansi1) {
    setF('bold',10.5); setC.apply(null,cBlack);
    doc.text(instansi1.toUpperCase(), textCX, hy, {align:'center'}); hy += 4.6;
  }
  if (instansi2) {
    setF('bold',10.5); setC.apply(null,cBlack);
    doc.text(instansi2.toUpperCase(), textCX, hy, {align:'center'}); hy += 4.6;
  }
  setF('bold',13); setC.apply(null,cBlack);
  doc.text(sekolah.toUpperCase(), textCX, hy, {align:'center'}); hy += 5.5;
  setF('normal',8); setC.apply(null,cBlack);
  var alamatLine = alamat + (telp ? (' Telp. '+telp) : '');
  doc.text(alamatLine, textCX, hy, {align:'center'}); hy += 4;
  if (kota) {
    doc.text(kota, textCX, hy, {align:'center'}); hy += 4;
  }
  y = Math.max(hy, hasLogo ? y + logoSize : hy) + 2;
  setD.apply(null,cBlack); doc.setLineWidth(0.9);
  doc.line(mL,y,mL+CW,y); y += 1.3;
  doc.setLineWidth(0.3);
  doc.line(mL,y,mL+CW,y); y += 5;
  setF('bold',9.5); setC.apply(null,cAdk);
  doc.text('JURNAL HARIAN GURU — PELAKSANAAN PEMBELAJARAN',W/2,y,{align:'center'}); y+=6;

  // A. DATA GURU
  secBar('A.  DATA GURU & PELAKSANAAN');
  var dateObj  = new Date(data.tanggal+'T00:00:00');
  var dayNames = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  var hari     = dayNames[dateObj.getDay()];
  var half     = CW/2;
  var lx1=mL+2,vx1=mL+30,lx2=mL+half+2,vx2=mL+half+30;
  row2col([{label:'Nama Guru',value:data.nama,lx:lx1,vx:vx1},{label:'Mapel',value:data.mapel,lx:lx2,vx:vx2}],false);
  row2col([{label:'Kelas',value:data.kelas,lx:lx1,vx:vx1},{label:'Jam Ke',value:data.jam,lx:lx2,vx:vx2}],true);
  row2col([{label:'Prog. Keahlian',value:data.pk,lx:lx1,vx:vx1},{label:'Semester',value:data.smt,lx:lx2,vx:vx2}],false);
  row2col([{label:'Tanggal',value:data.tanggal,lx:lx1,vx:vx1},{label:'Hari',value:hari,lx:lx2,vx:vx2}],true);
  y+=3;

  // B. PELAKSANAAN
  secBar('B.  PELAKSANAAN PEMBELAJARAN');
  contentBlock('Capaian Pembelajaran (CP)',data.cp,'Tujuan Pembelajaran (TP)',data.tp);
  contentBlock('Konten Materi',data.konten,'Kompetensi',data.kompetensi);
  y+=2;

  // C. CATATAN & ABSENSI
  secBar('C.  CATATAN PEMBELAJARAN & ABSENSI');
  var noteW=CW*0.57, absW=CW-noteW-4, absPad=2.5, absH=28, yAnchor=y;
  setF('bold',FS); setC.apply(null,cAdk); doc.text('Catatan:',mL+2,y+LH);
  setF('normal',FS); setC.apply(null,cDark);
  var catRaw=doc.splitTextToSize(data.catatan||'Tidak ada catatan.',noteW-4);
  var catLines=catRaw.slice(0,3);
  catLines.forEach(function(ln,i){ doc.text(ln,mL+2,y+LH*2+i*LH); });
  var yCatEnd=yAnchor+LH+LH*catLines.length+3;
  if (data.siswaAbsen) {
    setF('normal',7.5); setC.apply(null,cMid);
    var sLines=doc.splitTextToSize('Tidak hadir: '+data.siswaAbsen,noteW-4);
    sLines.forEach(function(ln,i){ doc.text(ln,mL+2,yCatEnd+i*LH); });
    yCatEnd+=sLines.length*LH;
  }
  var totalAbsen=parseInt(data.sakit||0)+parseInt(data.izin||0)+parseInt(data.alpha||0);
  var ax=mL+noteW+4, ay=yAnchor-1;
  setFill.apply(null,cAlt); doc.roundedRect(ax,ay,absW,absH,1.2,1.2,'F');
  setD.apply(null,cAcc); doc.setLineWidth(0.35); doc.roundedRect(ax,ay,absW,absH,1.2,1.2,'S');
  setF('bold',8); setC.apply(null,cAdk);
  doc.text('ABSENSI',ax+absW/2,ay+5.5,{align:'center'});
  setD.apply(null,cLine); doc.setLineWidth(0.2);
  doc.line(ax+absPad,ay+7,ax+absW-absPad,ay+7);
  var absCols=[['Sakit',data.sakit||0,[240,100,60]],['Izin',data.izin||0,[0,170,130]],['Alpha',data.alpha||0,[215,50,70]]];
  var aColW=absW/3;
  absCols.forEach(function(item,i) {
    var cx=ax+i*aColW+aColW/2;
    setF('bold',16); setC.apply(null,item[2]);
    doc.text(String(item[1]),cx,ay+18,{align:'center'});
    setF('normal',7); setC.apply(null,cMid);
    doc.text(item[0],cx,ay+22.5,{align:'center'});
  });
  setF('bold',7.5); setC.apply(null,cDark);
  doc.text('Total: '+totalAbsen+' siswa',ax+absW/2,ay+absH-2,{align:'center'});
  y=Math.max(yCatEnd,yAnchor+absH)+3;

  // D. FOTO
  var TTD_H=32;
  if (data.foto) {
    secBar('D.  FOTO KEGIATAN');
    var spaceLeft = H - TTD_H - 8 - y;
    var fotoSize = Math.max(20, Math.min(spaceLeft, CW, 70));
    var fotoX = mL + (CW - fotoSize) / 2;
    try {
      doc.addImage(data.foto, 'JPEG', fotoX, y, fotoSize, fotoSize, undefined, 'MEDIUM');
      y += fotoSize + 2;
    } catch(e) {
      setF('italic',7.5); setC.apply(null,cMid);
      doc.text('[Foto tidak dapat dimuat]', mL+2, y+LH); y += LH+2;
    }
  }

  // TANDA TANGAN
  y+=4;
  setD.apply(null,cAcc); doc.setLineWidth(0.3);
  doc.line(mL,y,mL+CW,y);
  setF('normal',7); setC.apply(null,cMid);
  doc.text('Jurnal Harian Guru — Pelaksanaan Pembelajaran',mL,y+4.5);
  var mn2=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var d2=new Date(data.tanggal+'T00:00:00');
  var tglTtd=d2.getDate()+' '+mn2[d2.getMonth()]+' '+d2.getFullYear();
  var kotaStr=jwConfig.sekolah?jwConfig.sekolah.split(' ')[0]:'Sekolah';
  setF('normal',7.5); setC.apply(null,cDark);
  doc.text(kotaStr+', '+tglTtd,mL+CW,y+4.5,{align:'right'});
  setF('normal',7.5); setC.apply(null,cMid);
  doc.text('Guru Mata Pelajaran,',mL+CW,y+9,{align:'right'});
  setF('bold',8.5); setC.apply(null,cDark);
  var namaGuru=data.nama||jwConfig.nama||'Nama Guru';
  doc.text(namaGuru,mL+CW,y+28,{align:'right'});
  doc.setLineWidth(0.3); setD.apply(null,cDark);
  var nw=doc.getTextWidth(namaGuru);
  doc.line(mL+CW-nw-2,y+29,mL+CW,y+29);
  if(jwConfig.nip){
    setF('normal',7.5); setC.apply(null,cMid);
    doc.text('NIP. '+jwConfig.nip,mL+CW,y+33.5,{align:'right'});
  }

  // ── SIMPAN PDF ──
  var safeName  = (data.nama||'guru').replace(/[^a-zA-Z0-9]/g,'_');
  var filename  = 'Jurnal_'+safeName+'_'+data.tanggal+'.pdf';
  var base64Pdf = doc.output('datauristring').split(',')[1];

  jwSendPDFtoKodular(filename, base64Pdf);
}

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  jwConfig, _jwBulanNames, _jwStatusLabel
});
