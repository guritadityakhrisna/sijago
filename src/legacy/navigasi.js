// File: 02-versi-react-src/src/legacy/navigasi.js
// Navigasi menu sidebar: showPage, switchTo, tab pengaturan, buka/tutup menu.

import { appState, currentKelas } from './state.js';
import {
  loadLinkFromSupabase, loadMediaFromSupabase, loadPerencanaanAll, loadSintaksFromSupabase
} from './supabase.js';
import {
  applyKelasWali, populateKelasSelects, renderMasterAll, renderPengaturan,
  setFBulanToCurrentMonth
} from './pengaturan.js';
import { renderTable } from './kehadiran.js';
import { renderLaporan } from './laporan.js';
import { renderFormatif, renderNilaiAkhir, renderSumatif } from './nilai.js';
import { renderDashboard } from './dashboard.js';
import {
  populateAsesmenSelects, populateBahanAjarSelects, populateLkpdSelects,
  populateMediaSelects, populateRppSelects, renderAsesmen, renderBahanAjar, renderLkpd,
  renderMedia, renderMetakogBagianGrid, renderRpp
} from './dokumen.js';
import {
  onSintaksKelasChange, populateSintaksKelasSelect, populateSintaksSelect
} from './sintaks.js';
import {
  onProsemFilterChange, populateCptpatpSelects, populateProsemSelects,
  populateProtaSelects, renderCptpatpList, renderProta
} from './perencanaan.js';
import {
  renderKonsepPenilaian, renderLinkList, renderMendalam, renderSistemBerfikir
} from './referensi.js';
import { renderBackupDomainList } from './backup.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  showPage, showPengTab, switchTo
});

document.getElementById('nilaiToggle').addEventListener('click', function(){
  this.classList.toggle('open');
  document.getElementById('nilaiSub').classList.toggle('open');
});

document.getElementById('protaProsemToggle').addEventListener('click', function(){
  this.classList.toggle('open');
  document.getElementById('protaProsemSub').classList.toggle('open');
});

document.getElementById('pengaturanToggle').addEventListener('click', function(){
  this.classList.toggle('open');
  document.getElementById('pengaturanSub').classList.toggle('open');
});

export const menuToggle = document.getElementById('menuToggle');

if(menuToggle){
  menuToggle.addEventListener('click', ()=>{
    document.getElementById('sidebar').classList.toggle('open');
  });
}

export function showPage(page){
  document.getElementById('pageDashboard').style.display = page === 'dashboard' ? '' : 'none';
  document.getElementById('pageKehadiran').style.display = page === 'kehadiran' ? '' : 'none';
  document.getElementById('pageJurnal').style.display = page === 'jurnal' ? '' : 'none';
  document.getElementById('pageCptpatp').style.display = page === 'cptpatp' ? '' : 'none';
  document.getElementById('pageProta').style.display = page === 'prota' ? '' : 'none';
  document.getElementById('pageProsem').style.display = page === 'prosem' ? '' : 'none';
  document.getElementById('pagePengaturan').style.display = page === 'pengaturan' ? '' : 'none';
  document.getElementById('pageLaporan').style.display = page === 'laporan' ? '' : 'none';
  document.getElementById('pagePrakerin').style.display = page === 'prakerin' ? '' : 'none';
  document.getElementById('pageSumatif').style.display = page === 'sumatif' ? '' : 'none';
  document.getElementById('pageFormatif').style.display = page === 'formatif' ? '' : 'none';
  document.getElementById('pageNilaiAkhir').style.display = page === 'nilaiakhir' ? '' : 'none';
  document.getElementById('pageRpp').style.display = page === 'rpp' ? '' : 'none';
  document.getElementById('pageBahanAjar').style.display = page === 'bahanajar' ? '' : 'none';
  document.getElementById('pageLkpd').style.display = page === 'lkpd' ? '' : 'none';
  document.getElementById('pageAsesmen').style.display = page === 'asesmen' ? '' : 'none';
  document.getElementById('pageMedia').style.display = page === 'media' ? '' : 'none';
  document.getElementById('pageSintaks').style.display = page === 'sintaks' ? '' : 'none';
  document.getElementById('pageMendalam').style.display = page === 'mendalam' ? '' : 'none';
  document.getElementById('pageLink').style.display = page === 'link' ? '' : 'none';
  document.getElementById('pageSistemBerfikir').style.display = page === 'sistemberfikir' ? '' : 'none';
  document.getElementById('pageBackup').style.display = page === 'backup' ? '' : 'none';
  document.getElementById('pageArsip').style.display = page === 'arsip' ? '' : 'none';
  document.getElementById('pageProfil').style.display = page === 'profil' ? '' : 'none';
}

export function showPengTab(tab){
  document.getElementById('pengTabSiswa').style.display = tab === 'siswa' ? '' : 'none';
  document.getElementById('pengTabMaster').style.display = tab === 'master' ? '' : 'none';
  document.getElementById('pengTabKelas').style.display = tab === 'kelas' ? '' : 'none';
  document.getElementById('pengTabAkun').style.display = tab === 'akun' ? '' : 'none';

  const pengSub = document.getElementById('pengSub');
  if(tab === 'siswa') pengSub.innerHTML = `Data Siswa &middot; Kelas <span id="labelKelas2">${currentKelas()}</span>`;
  else if(tab === 'master') pengSub.textContent = 'Data Master · Bulan, Tahun, Mata Pelajaran';
  else if(tab === 'akun') pengSub.textContent = 'Akun & Login';
  else pengSub.textContent = 'Kelas & Wali Kelas';
}

export function switchTo(page, tab){
  document.querySelectorAll('.menu-item[data-page], .submenu a[data-page]').forEach(el => el.classList.remove('active'));

  if(page === 'dashboard'){
    document.querySelector('.menu-item[data-page="dashboard"]').classList.add('active');
    window.showPage('dashboard');
    renderDashboard();
  } else if(page === 'prakerin'){
    document.querySelector('.menu-item[data-page="prakerin"]').classList.add('active');
    window.showPage('prakerin');
    renderPrakerin();
  } else if(page === 'kehadiran'){
    document.querySelector('.menu-item[data-page="kehadiran"]').classList.add('active');
    window.showPage('kehadiran');
    setFBulanToCurrentMonth();
    renderTable();
  } else if(page === 'jurnal'){
    document.querySelector('.menu-item[data-page="jurnal"]').classList.add('active');
    window.showPage('jurnal');
    const lk3 = document.getElementById('labelKelas3');
    if(lk3) lk3.textContent = currentKelas();
  } else if(page === 'cptpatp'){
    document.querySelector('.menu-item[data-page="cptpatp"]').classList.add('active');
    window.showPage('cptpatp');
    populateCptpatpSelects();
    renderCptpatpList();
    loadPerencanaanAll().then(renderCptpatpList);
  } else if(page === 'prota'){
    const link1 = document.querySelector('.submenu a[data-page="prota"]');
    if(link1) link1.classList.add('active');
    document.getElementById('protaProsemToggle').classList.add('open');
    document.getElementById('protaProsemSub').classList.add('open');
    window.showPage('prota');
    populateProtaSelects();
    renderProta();
    loadPerencanaanAll().then(() => { populateProtaSelects(); renderProta(); });
  } else if(page === 'prosem'){
    const link2 = document.querySelector('.submenu a[data-page="prosem"]');
    if(link2) link2.classList.add('active');
    document.getElementById('protaProsemToggle').classList.add('open');
    document.getElementById('protaProsemSub').classList.add('open');
    window.showPage('prosem');
    populateProsemSelects();
    onProsemFilterChange();
    loadPerencanaanAll().then(onProsemFilterChange);
  } else if(page === 'laporan'){
    document.querySelector('.menu-item[data-page="laporan"]').classList.add('active');
    window.showPage('laporan');
    renderLaporan();
    if(typeof lapInit === 'function') lapInit();
  } else if(page === 'rpp'){
    document.querySelector('.menu-item[data-page="rpp"]').classList.add('active');
    window.showPage('rpp');
    populateRppSelects();
    renderRpp();
  } else if(page === 'bahanajar'){
    document.querySelector('.menu-item[data-page="bahanajar"]').classList.add('active');
    window.showPage('bahanajar');
    populateBahanAjarSelects();
    renderBahanAjar();
  } else if(page === 'lkpd'){
    document.querySelector('.menu-item[data-page="lkpd"]').classList.add('active');
    window.showPage('lkpd');
    populateLkpdSelects();
    renderLkpd();
  } else if(page === 'asesmen'){
    document.querySelector('.menu-item[data-page="asesmen"]').classList.add('active');
    window.showPage('asesmen');
    populateAsesmenSelects();
    renderAsesmen();
    renderMetakogBagianGrid();
    renderKonsepPenilaian();
  } else if(page === 'media'){
    document.querySelector('.menu-item[data-page="media"]').classList.add('active');
    window.showPage('media');
    populateMediaSelects();
    renderMedia();
    loadMediaFromSupabase().then(() => { populateMediaSelects(); renderMedia(); });
  } else if(page === 'sintaks'){
    document.querySelector('.menu-item[data-page="sintaks"]').classList.add('active');
    window.showPage('sintaks');
    populateSintaksSelect();
    populateSintaksKelasSelect();
    onSintaksKelasChange();
    loadSintaksFromSupabase().then(onSintaksKelasChange);
  } else if(page === 'mendalam'){
    document.querySelector('.menu-item[data-page="mendalam"]').classList.add('active');
    window.showPage('mendalam');
    renderMendalam();
  } else if(page === 'link'){
    document.querySelector('.menu-item[data-page="link"]').classList.add('active');
    window.showPage('link');
    renderLinkList();
    loadLinkFromSupabase().then(renderLinkList);
  } else if(page === 'sistemberfikir'){
    document.querySelector('.menu-item[data-page="sistemberfikir"]').classList.add('active');
    window.showPage('sistemberfikir');
    renderSistemBerfikir();
  } else if(page === 'profil'){
    document.querySelector('.menu-item[data-page="profil"]').classList.add('active');
    window.showPage('profil');
    if(typeof pgInit === 'function') pgInit();
  } else if(page === 'arsip'){
    const linkArsip = document.querySelector('.submenu a[data-page="arsip"]');
    if(linkArsip) linkArsip.classList.add('active');
    document.getElementById('pengaturanToggle').classList.add('open');
    document.getElementById('pengaturanSub').classList.add('open');
    window.showPage('arsip');
    if(typeof arsipRender === 'function') arsipRender();
  } else if(page === 'backup'){
    const linkBackup = document.querySelector('.submenu a[data-page="backup"]');
    if(linkBackup) linkBackup.classList.add('active');
    document.getElementById('pengaturanToggle').classList.add('open');
    document.getElementById('pengaturanSub').classList.add('open');
    window.showPage('backup');
    renderBackupDomainList();
    if(typeof lapInit === 'function') lapInit();
  } else if(page === 'sumatif'){
    const link = document.querySelector('.submenu a[data-page="sumatif"]');
    if(link) link.classList.add('active');
    document.getElementById('nilaiToggle').classList.add('open');
    document.getElementById('nilaiSub').classList.add('open');
    window.showPage('sumatif');
    populateKelasSelects();
    renderSumatif();
  } else if(page === 'formatif'){
    const link = document.querySelector('.submenu a[data-page="formatif"]');
    if(link) link.classList.add('active');
    document.getElementById('nilaiToggle').classList.add('open');
    document.getElementById('nilaiSub').classList.add('open');
    window.showPage('formatif');
    populateKelasSelects();
    renderFormatif();
  } else if(page === 'nilaiakhir'){
    const link = document.querySelector('.submenu a[data-page="nilaiakhir"]');
    if(link) link.classList.add('active');
    document.getElementById('nilaiToggle').classList.add('open');
    document.getElementById('nilaiSub').classList.add('open');
    window.showPage('nilaiakhir');
    populateKelasSelects();
    renderNilaiAkhir();
  } else {
    const link = document.querySelector(`.submenu a[data-tab="${tab}"]`);
    if(link) link.classList.add('active');
    document.getElementById('pengaturanToggle').classList.add('open');
    document.getElementById('pengaturanSub').classList.add('open');
    window.showPage('pengaturan');
    showPengTab(tab);
    applyKelasWali();
    populateKelasSelects();
    if(tab === 'siswa') renderPengaturan();
    if(tab === 'master') renderMasterAll();
    if(tab === 'kelas'){
      document.getElementById('inputKelas1').value = appState.kelasList[0] || '';
      document.getElementById('inputKelas2').value = appState.kelasList[1] || '';
      document.getElementById('inputKelas3').value = appState.kelasList[2] || '';
      document.getElementById('inputWaliKelas1').value = appState.waliKelasList[0] || '';
      document.getElementById('inputWaliKelas2').value = appState.waliKelasList[1] || '';
      document.getElementById('inputWaliKelas3').value = appState.waliKelasList[2] || '';
      document.getElementById('inputNipWaliKelas1').value = appState.waliKelasNipList[0] || '';
      document.getElementById('inputNipWaliKelas2').value = appState.waliKelasNipList[1] || '';
      document.getElementById('inputNipWaliKelas3').value = appState.waliKelasNipList[2] || '';
    }
  }
}

document.querySelectorAll('[data-page]').forEach(el => {
  el.addEventListener('click', (e)=>{
    e.preventDefault();
    switchTo(el.getAttribute('data-page'), el.getAttribute('data-tab') || 'siswa');
  });
});

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  menuToggle
});
