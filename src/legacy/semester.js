// File: 02-versi-react-src/src/legacy/semester.js
// Pemilih semester global Ganjil/Genap dan sinkronisasinya ke halaman Nilai & Kehadiran.

import { appState } from './state.js';
import { bulanFull, currentBulanName } from './utils.js';
import { populateFilterSelects } from './pengaturan.js';
import { renderTable } from './kehadiran.js';

export function initSemester() {
  var KEY = 'gm_semester_aktif';
  var SEL_IDS = ['sumatifSemesterSelect','formatifSemesterSelect','nilaiAkhirSemesterSelect',
                 'dashRoadmapSemester','prosemSemester','rekapSemester','rekapNilaiSemester'];

  function uiUpdate(sem){
    document.documentElement.setAttribute('data-semester', sem);
    document.querySelectorAll('#semSwitch button').forEach(function(b){
      b.classList.toggle('on', b.getAttribute('data-sem') === sem);
    });
  }
  function syncSelects(sem){
    SEL_IDS.forEach(function(id){
      var el = document.getElementById(id);
      if(el && el.value !== sem) el.value = sem;
    });
  }
  function call(name){ try{ if(typeof window[name] === 'function') window[name](); }catch(e){ console.error(name, e); } }
  function rerender(){
    var vis = null;
    document.querySelectorAll('.content-page').forEach(function(el){
      if(el.style.display !== 'none') vis = el.id;
    });
    switch(vis){
      case 'pageDashboard':  call('renderDashboard'); call('onDashRoadmapFilterChange'); break;
      case 'pageSumatif':    call('renderSumatif'); break;
      case 'pageFormatif':   call('renderFormatif'); break;
      case 'pageNilaiAkhir': call('renderNilaiAkhir'); break;
      case 'pageProsem':     call('onProsemFilterChange'); break;
      case 'pageKehadiran':  syncKehadiran(appState.semesterAktif); call('rekapSemesterChanged'); break;
      case 'pageLaporan':    call('rekapSemesterChanged'); call('rekapNilaiSemesterChanged'); break;
    }
  }
  // ---- Kehadiran: bulan <-> semester ----
  var BULAN = {
    Ganjil:['Juli','Agustus','September','Oktober','November','Desember'],
    Genap:['Januari','Februari','Maret','April','Mei','Juni']
  };
  function semOfBulan(b){ return BULAN.Genap.indexOf(b) > -1 ? 'Genap' : 'Ganjil'; }
  function syncKehadiran(sem){
    try{
      var fB = document.getElementById('fBulan'), fT = document.getElementById('fTahun');
      if(!fB || !fT || typeof appState.bulanActive === 'undefined') return;
      // pastikan bulan milik semester ini tersedia di dropdown (hanya di memori, tidak mengubah Pengaturan)
      BULAN[sem].forEach(function(m){ if(appState.bulanActive.indexOf(m) < 0) appState.bulanActive.push(m); });
      appState.bulanActive.sort(function(a,b){ return bulanFull[a] - bulanFull[b]; });
      var now = new Date(), taMulai = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
      var tahun = String(sem === 'Ganjil' ? taMulai : taMulai + 1);   // Ganjil: tahun mulai TA, Genap: tahun berikutnya
      if(appState.tahunList.map(String).indexOf(tahun) < 0){ appState.tahunList.push(tahun); appState.tahunList.sort(function(a,b){ return b - a; }); }
      var bulan = BULAN[sem].indexOf(fB.value) > -1 ? fB.value : null;
      if(!bulan){
        var cur = (typeof currentBulanName === 'function') ? currentBulanName() : '';
        bulan = BULAN[sem].indexOf(cur) > -1 ? cur : BULAN[sem][0];
      }
      var keepTahun = BULAN[sem].indexOf(fB.value) > -1 ? fT.value : tahun;
      populateFilterSelects();
      fB.value = bulan; fT.value = keepTahun;
      if(typeof renderTable === 'function') renderTable();
    }catch(e){ console.error('syncKehadiran', e); }
  }
  function setSem(sem, noRender, skipMonth){
    if(sem !== 'Ganjil' && sem !== 'Genap') return;
    appState.semesterAktif = sem;                       // konteks semester untuk menu Nilai
    try{ localStorage.setItem(KEY, sem); }catch(e){}
    uiUpdate(sem);
    syncSelects(sem);
    if(!skipMonth) syncKehadiran(sem);
    if(!noRender) rerender();
  }
  window.setSemesterGlobal = setSem;

  var saved = null;
  try{ saved = localStorage.getItem(KEY); }catch(e){}
  setSem(saved === 'Ganjil' ? 'Ganjil' : 'Genap', true);   // awal: Genap (data Ganjil tetap tersimpan, ganti lewat tombol)

  document.querySelectorAll('#semSwitch button').forEach(function(b){
    b.addEventListener('click', function(){ setSem(b.getAttribute('data-sem')); });
  });
  // Jika semester diganti dari dropdown di halaman Nilai, sinkronkan penanda & dropdown lain.
  ['sumatifSemesterSelect','formatifSemesterSelect','nilaiAkhirSemesterSelect'].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener('change', function(){ setSem(el.value, true); });
  });
  // Render ulang halaman aktif agar memakai semester terpilih (data awal bisa datang belakangan).
  // Ganti bulan di Kehadiran -> semester ikut menyesuaikan (penanda ungu mengikuti bulan).
  var fBulanEl = document.getElementById('fBulan');
  if(fBulanEl) fBulanEl.addEventListener('change', function(){ setSem(semOfBulan(fBulanEl.value), true, true); });
  // Saat membuka halaman Kehadiran, pastikan bulan yang tampil sesuai semester aktif.
  if(typeof window.showPage === 'function'){
    var origShowPage = window.showPage;
    window.showPage = function(page){
      var r = origShowPage.apply(this, arguments);
      if(page === 'kehadiran'){
        var fb = document.getElementById('fBulan');
        if(fb && semOfBulan(fb.value) !== appState.semesterAktif) syncKehadiran(appState.semesterAktif);
      }
      return r;
    };
  }
  setTimeout(rerender, 400);
}
