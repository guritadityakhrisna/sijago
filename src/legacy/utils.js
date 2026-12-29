// File: 02-versi-react-src/src/legacy/utils.js
// Fungsi bantu umum: format, tanggal/hari sekolah, unduh file, predikat nilai, tanda tangan PDF.

import { appState } from './state.js';
import { jwConfig } from './jurnal.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  normalizeKelasName, mapelLabelFor, currentBulanName, getSchoolDays, getEffectiveSchoolDays,
  genderLabel, initials, pearsonR, okToastSafe, downloadDataUrl, fileIconFor, fmtSize,
  extractJudulNumber, hariKey, jamSekarang, normNama, fmtTglSingkat, drawTtdWaliKelas,
  predikatFor, triggerFileDownload
});

// ===== Unduh file yang tahan blokir & bisa diulang =====
(function(){
  function cleanName(n){ return String(n||'unduhan').replace(/[\\/:*?"<>|]+/g,'_'); }
  function toast(name, url, long){
    try{
      var old = document.getElementById('gmDlToast'); if(old) old.remove();
      var t = document.createElement('div'); t.id = 'gmDlToast';
      t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#0B1220;color:#fff;padding:10px 14px;border-radius:10px;font:500 13px Inter,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:92vw;display:flex;gap:10px;align-items:center;flex-wrap:wrap;';
      var span = document.createElement('span'); span.textContent = (long ? 'Unduhan ' : 'Mengunduh ') + name + (long ? ' diblokir browser? ' : '\u2026 ');
      var a = document.createElement('a'); a.href = url; a.download = name; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = long ? 'Klik di sini untuk mengunduh' : 'Belum mulai? Klik di sini'; a.style.cssText = 'color:#7DD3FC;text-decoration:underline;cursor:pointer;';
      var x = document.createElement('span'); x.textContent = '\u2715'; x.style.cssText = 'cursor:pointer;opacity:.7;';
      t.appendChild(span); t.appendChild(a); t.appendChild(x);
      var close = function(){ if(t.parentNode) t.remove(); };
      x.onclick = close; setTimeout(close, long ? 60000 : 12000);
      document.body.appendChild(t);
    }catch(e){}
  }
  var dlCount = 0;
  var MIMES = { '.pdf':'application/pdf', '.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.xls':'application/vnd.ms-excel', '.json':'application/json', '.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation' };
  function pickerSave(blob, name){
    var m = name.match(/\.[A-Za-z0-9]+$/), ext = m ? m[0].toLowerCase() : '';
    var opts = { suggestedName: name };
    if(MIMES[ext]){ var acc = {}; acc[MIMES[ext]] = [ext]; opts.types = [{ description: ext.slice(1).toUpperCase(), accept: acc }]; }
    return window.showSaveFilePicker(opts).then(function(h){ return h.createWritable(); })
      .then(function(w){ return w.write(blob).then(function(){ return w.close(); }); });
  }
  function okToast(msg){
    try{
      var old = document.getElementById('gmDlToast'); if(old) old.remove();
      var t = document.createElement('div'); t.id = 'gmDlToast'; t.textContent = '\u2713 ' + msg;
      t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#0B1220;color:#fff;padding:10px 14px;border-radius:10px;font:500 13px Inter,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:92vw;';
      document.body.appendChild(t); setTimeout(function(){ if(t.parentNode) t.remove(); }, 4000);
    }catch(e){}
  }
  function anchorSave(blob, filename, long){
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ if(a.parentNode) a.parentNode.removeChild(a); }, 1000);
    setTimeout(function(){ try{ URL.revokeObjectURL(url); }catch(e){} }, 300000);
    toast(filename, url, long);
  }
  // blob -> unduhan. Aman dipanggil berulang kali (tiap panggilan memakai URL & elemen baru).
  window.gmSaveBlob = function(blob, filename){
    filename = cleanName(filename);
    try{
      // Kodular / App Inventor WebView: kirim ke aplikasi
      if(window.AppInventor && typeof window.AppInventor.setWebViewString === 'function'){
        var fr = new FileReader();
        fr.onload = function(){
          var b64 = String(fr.result).split(',')[1] || '';
          window.AppInventor.setWebViewString('PDF_DOWNLOAD|' + filename.replace(/[|]/g,'_') + '|' + b64);
        };
        fr.readAsDataURL(blob);
        return;
      }
      dlCount++;
      // Chrome memblokir unduhan otomatis ke-2 dst dari satu halaman. Untuk unduhan ke-2 dst
      // pakai dialog "Simpan sebagai" (File System Access) yang tidak terkena pemblokiran itu.
      if(dlCount > 1 && typeof window.showSaveFilePicker === 'function' && window.self === window.top){
        pickerSave(blob, filename).then(function(){ okToast('Tersimpan: ' + filename); })
          .catch(function(e){ if(e && e.name === 'AbortError') return; anchorSave(blob, filename, true); });
        return;
      }
      anchorSave(blob, filename, dlCount > 1);
    }catch(e){
      console.error('Gagal mengunduh:', e);
      alert('Gagal mengunduh file. Silakan coba lagi.');
    }
  };
  // Ganti jsPDF.save & XLSX.writeFile bawaan (sering diblokir browser) dengan gmSaveBlob
  function install(){
    var ok = true;
    try{
      if(window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API && !window.jspdf.jsPDF.API.__gm){
        window.jspdf.jsPDF.API.save = function(filename){ window.gmSaveBlob(this.output('blob'), filename || 'dokumen.pdf'); return this; };
        window.jspdf.jsPDF.API.__gm = true;
      } else if(!window.jspdf) ok = false;
      if(window.XLSX && !window.XLSX.__gm){
        window.XLSX.writeFile = function(wb, filename, opts){
          var o = Object.assign({}, opts||{}, { type:'array', bookType: (opts && opts.bookType) || (/\.xls$/i.test(filename)?'biff8':'xlsx') });
          var out = window.XLSX.write(wb, o);
          window.gmSaveBlob(new Blob([out], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), filename);
        };
        window.XLSX.__gm = true;
      } else if(!window.XLSX) ok = false;
    }catch(e){ console.error(e); }
    return ok;
  }

  // Pastikan library siap sebelum tombol unduh jalan (muat cadangan dari CDN lain bila perlu)
  function loadScript(src){ return new Promise(function(res, rej){ var el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = rej; document.head.appendChild(el); }); }
  var libPromise = null;
  function ensureLibs(){
    if(window.jspdf && window.XLSX){ install(); return Promise.resolve(); }
    if(libPromise) return libPromise;
    var jobs = [];
    if(!window.jspdf) jobs.push(loadScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'));
    if(!window.XLSX) jobs.push(loadScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'));
    libPromise = Promise.all(jobs).then(function(){ install(); }).catch(function(){ libPromise = null; throw new Error('lib'); });
    return libPromise;
  }
  window.gmEnsureLibs = ensureLibs;
  var WRAP = ['exportRekapSIAPDF','exportRekapSIAExcel','exportKehadiranPDF','exportKehadiranExcel','exportLaporanSiswaPDF','downloadSumatifPDF','downloadFormatifPDF','exportRekapNilaiPDF','exportRekapNilaiExcel','downloadNilaiAkhirPDF','downloadNilaiAkhirExcel','downloadBackupExcel','jwDownloadJurnal','jwDownloadAllPDF','jwDownloadSinglePDF'];
  function wrapAll(){
    WRAP.forEach(function(n){
      var f = window[n];
      if(typeof f !== 'function' || f.__gm) return;
      var w = function(){
        var self = this, args = arguments;
        if(window.jspdf && window.XLSX){ install(); return f.apply(self, args); }
        return ensureLibs().then(function(){ return f.apply(self, args); })
          .catch(function(e){ if(e && e.message === 'lib') alert('Library PDF/Excel gagal dimuat. Periksa koneksi internet lalu coba lagi.'); else throw e; });
      };
      w.__gm = true; window[n] = w;
    });
  }
  document.addEventListener('DOMContentLoaded', function(){ ensureLibs().catch(function(){}); });
  window.addEventListener('load', wrapAll);
  setTimeout(wrapAll, 0);
  window.gmInstallDownloadPatch = install;
  var tries = 0, iv = setInterval(function(){ if(install() || ++tries > 100) clearInterval(iv); }, 100);
  window.addEventListener('load', install);
})();

// ===== Ambil data siswa dari Supabase =====
// Normalisasi nama kelas: hilangkan spasi ganda/trim & samakan kapitalisasi,
// supaya "XI TAV 3", " XI TAV 3", "xi tav 3", dst dianggap kelas yang sama.
export function normalizeKelasName(k){
  return String(k || '').replace(/\s+/g, ' ').trim().toUpperCase();
}

export const dowNames = ["Mg","Sn","Sl","Rb","Km","Jm","Sb"];

export const dowFull = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];

export const bulanFull = {Januari:0,Februari:1,Maret:2,April:3,Mei:4,Juni:5,Juli:6,Agustus:7,September:8,Oktober:9,November:10,Desember:11};

export const guruName = "Gurit Aditya Khrisna";

export function mapelLabelFor(code){
  const m = appState.mapelList.find(x => x.code === code);
  return m ? m.label : code;
}

export function currentBulanName(){
  const bulanNames = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  return bulanNames[new Date().getMonth()];
}

export function getSchoolDays(bulan, tahun){
  const monthIndex = bulanFull[bulan];
  const daysInMonth = new Date(tahun, monthIndex+1, 0).getDate();
  const arr = [];
  for(let d=1; d<=daysInMonth; d++){
    const dow = new Date(tahun, monthIndex, d).getDay();
    if(dow === 0 || dow === 6) continue;
    arr.push({d, dow});
  }
  return arr;
}

// Membatasi daftar hari efektif hanya sampai hari ini: bulan yang belum berjalan
// sama sekali tidak punya hari efektif (kosong), bulan berjalan hanya dihitung
// sampai tanggal hari ini, bulan yang sudah lewat dihitung penuh.
export function getEffectiveSchoolDays(schoolDays, bulan, tahun){
  const now = new Date();
  const todayY = now.getFullYear();
  const todayM = now.getMonth();
  const monthIdx = bulanFull[bulan];
  const y = parseInt(tahun, 10);
  if(y > todayY || (y === todayY && monthIdx > todayM)) return [];
  if(y === todayY && monthIdx === todayM){
    const todayDate = now.getDate();
    return schoolDays.filter(({d}) => d <= todayDate);
  }
  return schoolDays;
}

export function genderLabel(g){
  return g === 'P' ? 'P' : 'L';
}

export function initials(name){
  return name.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase();
}

// ===== Statistik Korelasi: Kehadiran vs Nilai Formatif =====
export function pearsonR(xs, ys){
  const n = xs.length;
  if(n < 2) return null;
  const mx = xs.reduce((a,b) => a+b, 0) / n;
  const my = ys.reduce((a,b) => a+b, 0) / n;
  let num = 0, dx2 = 0, dy2 = 0;
  for(let i = 0; i < n; i++){
    const dx = xs[i] - mx, dy = ys[i] - my;
    num += dx * dy; dx2 += dx * dx; dy2 += dy * dy;
  }
  const denom = Math.sqrt(dx2 * dy2);
  return denom === 0 ? null : num / denom;
}

export function okToastSafe(msg){
  const t = document.createElement('div'); t.textContent = msg;
  t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#0B1220;color:#fff;padding:10px 14px;border-radius:10px;font:500 13px Inter,sans-serif;';
  document.body.appendChild(t); setTimeout(() => t.remove(), 2500);
}

export function downloadDataUrl(dataUrl, filename){
  try{
    const arr = dataUrl.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){ u8arr[n] = bstr.charCodeAt(n); }
    const blob = new Blob([u8arr], {type: mime});
    gmSaveBlob(blob, filename || 'unduhan');
  } catch(e){
    console.error('Gagal mengunduh:', e);
    alert('Gagal mengunduh file. Silakan coba lagi.');
  }
}

export function fileIconFor(type){
  if(type && type.includes('pdf')) return '📄';
  if(type && (type.includes('word') || type.includes('doc'))) return '📝';
  if(type && (type.includes('presentation') || type.includes('ppt'))) return '📊';
  if(type && type.includes('image')) return '🖼️';
  if(type && type.includes('video')) return '🎬';
  if(type && type.includes('audio')) return '🎵';
  return '📁';
}

export function fmtSize(bytes){
  if(!bytes) return '';
  if(bytes < 1024*1024) return Math.round(bytes/1024) + ' KB';
  return (bytes/1024/1024).toFixed(1) + ' MB';
}

export function extractJudulNumber(judul){
  if(!judul) return Infinity;
  const m = String(judul).match(/(\d+(\.\d+)?)/);
  return m ? parseFloat(m[1]) : Infinity;
}

export const HARI_LIST = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];

export function hariKey(hari){ return hari || ''; }

export function jamSekarang(){
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12:false });
}

export function normNama(s){ return String(s || '').trim().toLowerCase(); }

export function fmtTglSingkat(d){
  if(!d) return '';
  const bln = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  return d.getDate() + ' ' + bln[d.getMonth()];
}

export const KELAS_SEMUA_LABEL = 'Semua Kelas XI TAV';

export function drawTtdWaliKelas(doc, y, W, mR){
  const guruNama = (typeof jwConfig !== 'undefined' && jwConfig.nama) ? jwConfig.nama : '';
  const guruNip = (typeof jwConfig !== 'undefined' && jwConfig.nip) ? jwConfig.nip : '';
  const sigX = W - mR;
  const namaBulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const now = new Date();
  const tglStr = now.getDate()+' '+namaBulan[now.getMonth()]+' '+now.getFullYear();

  y += 10;
  if(y + 34 > 210 - 10){
    doc.addPage('a4','landscape');
    y = 15;
  }

  doc.setFont('helvetica','normal'); doc.setFontSize(9); doc.setTextColor(20,26,38);
  doc.text(tglStr, sigX, y, {align:'right'});
  y += 5;
  doc.text('Guru Mata Pelajaran Elektronika,', sigX, y, {align:'right'});
  y += 18;
  doc.setFont('helvetica','bold'); doc.setFontSize(9);
  const namaTampil = guruNama || '(...........................)';
  doc.text(namaTampil, sigX, y, {align:'right'});
  if(guruNama){
    const w = doc.getTextWidth(namaTampil);
    doc.setLineWidth(0.3); doc.setDrawColor(20,26,38);
    doc.line(sigX-w, y+1, sigX, y+1);
  }
  if(guruNip){
    y += 4.5;
    doc.setFont('helvetica','normal'); doc.setFontSize(8.5); doc.setTextColor(90,98,112);
    doc.text('NIP. '+guruNip, sigX, y, {align:'right'});
  }
  return y;
}

export const fmt1 = v => v === null ? '-' : v.toFixed(1);

export const fmt0 = v => v === null ? '-' : String(Math.round(v));

export function predikatFor(score){
  if(score >= 90) return {grade:'A', cls:'grade-a'};
  if(score >= 80) return {grade:'B', cls:'grade-b'};
  if(score >= 70) return {grade:'C', cls:'grade-c'};
  return {grade:'D', cls:'grade-d'};
}

export const KKM = 75;

export function triggerFileDownload(blob, filename){
  gmSaveBlob(blob, filename);
}

export const safe = fn => Promise.resolve().then(fn).catch(e => console.error(e));

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  dowNames, dowFull, bulanFull, guruName, HARI_LIST, KELAS_SEMUA_LABEL, fmt1, fmt0, KKM, safe
});
