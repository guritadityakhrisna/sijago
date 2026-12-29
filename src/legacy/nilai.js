// File: 02-versi-react-src/src/legacy/nilai.js
// Menu Nilai: Sumatif, Formatif, PTS/PAS, Nilai Akhir, rekap nilai, rumus rata-rata, ekspor.

import {
  appState, currentKelas, currentNilaiFormatif, currentNilaiSumatif, currentPtsPas,
  currentStudents, nilaiFormatifByKelas, nilaiKey, nilaiSumatifByKelas, ptsPasByKelas
} from './state.js';
import {
  bulanFull, drawTtdWaliKelas, fmt0, fmt1, genderLabel, initials, KKM, predikatFor
} from './utils.js';
import { sb, syncNilaiToSupabase } from './supabase.js';
import { REKAP_BULAN_SEMESTER } from './kehadiran.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  getNilaiModul, setNilaiModul, getNilaiFormatif, setNilaiFormatif, getPtsPas, setPtsPas,
  renderSumatif, applySumatifModulRange, simpanSumatif, downloadSumatifPDF, editNilaiModul,
  renderFormatif, applyFormatifModulRange, simpanFormatif, downloadFormatifPDF,
  editNilaiFormatif, rataFormatifFor, rataSumatifFor, nilaiAkhirSemesterFor, nilaiRange,
  bulanUntukModul, modulPerBulan, rataModulList, rangeList, storesSemester, komponenSemester,
  initRekapNilai, fillRekapNilaiBulan, rekapNilaiSemesterChanged, toggleNilaiBulanMap,
  renderNilaiBulanMap, setBulanModul, modulLabel, getRekapNilaiData, renderRekapNilai,
  exportRekapNilaiExcel, exportRekapNilaiPDF, renderNilaiAkhir, editPtsPas,
  getNilaiAkhirExportRows, downloadNilaiAkhirPDF, downloadNilaiAkhirExcel
});

try {
  var savedModulRange = JSON.parse(localStorage.getItem('gm_sumatif_modul_range') || 'null');
  if (savedModulRange && savedModulRange.dari && savedModulRange.sampai) {
    appState.sumatifModulDari = savedModulRange.dari;
    appState.sumatifModulSampai = savedModulRange.sampai;
    appState.MODUL_COUNT = savedModulRange.sampai;
  }
} catch(e) {}

export function getNilaiModul(studentId, modul){
  const v = currentNilaiSumatif()[nilaiKey(studentId, modul)];
  return v === undefined ? null : v;
}

export function setNilaiModul(studentId, modul, value){
  const store = currentNilaiSumatif();
  const key = nilaiKey(studentId, modul);
  if(value === null) delete store[key];
  else store[key] = value;
  syncNilaiToSupabase('nilai_sumatif', studentId, modul, value);
}

try {
  var savedFormatifRange = JSON.parse(localStorage.getItem('gm_formatif_modul_range') || 'null');
  if (savedFormatifRange && savedFormatifRange.dari && savedFormatifRange.sampai) {
    appState.formatifModulDari = savedFormatifRange.dari;
    appState.formatifModulSampai = savedFormatifRange.sampai;
    appState.FORMATIF_COUNT = savedFormatifRange.sampai;
  }
} catch(e) {}

export function getNilaiFormatif(studentId, modul){
  const v = currentNilaiFormatif()[nilaiKey(studentId, modul)];
  return v === undefined ? null : v;
}

export function setNilaiFormatif(studentId, modul, value){
  const store = currentNilaiFormatif();
  const key = nilaiKey(studentId, modul);
  if(value === null) delete store[key];
  else store[key] = value;
  syncNilaiToSupabase('nilai_formatif', studentId, modul, value);
}

export function getPtsPas(studentId, jenis){
  const rec = currentPtsPas()[studentId];
  if(!rec || rec[jenis] === undefined) return null;
  return rec[jenis];
}

export async function setPtsPas(studentId, jenis, value){
  const store = currentPtsPas();
  if(!store[studentId]) store[studentId] = {};
  if(value === null) delete store[studentId][jenis];
  else store[studentId][jenis] = value;

  const kelas = currentKelas();
  if(value === null){
    const { error } = await sb.from('nilai_akhir').delete().eq('student_id', studentId).eq('kelas', kelas).eq('semester', appState.semesterAktif).eq('jenis', jenis);
    if(error) console.error('Gagal hapus nilai akhir:', error);
  } else {
    const { error } = await sb.from('nilai_akhir').upsert({
      student_id: studentId, kelas: kelas, semester: appState.semesterAktif, jenis: jenis, nilai: value
    }, { onConflict: 'student_id,kelas,semester,jenis' });
    if(error) console.error('Gagal simpan nilai akhir:', error);
  }
}

export function renderSumatif(){
  const sel = document.getElementById('sumatifKelasSelect');
  if(sel && sel.value !== ''){
    appState.activeKelasIdx = parseInt(sel.value, 10) || 0;
  }
  const semSel = document.getElementById('sumatifSemesterSelect');
  if(semSel && semSel.value) appState.semesterAktif = semSel.value;
  document.getElementById('labelKelasSumatif').textContent = currentKelas();
  document.getElementById('labelSemesterSumatif').textContent = appState.semesterAktif;

  // header (hanya modul dalam rentang yang dipilih)
  let head = `<th class="no-col">No</th><th class="name-col">Nama</th><th class="induk-col">NIS</th><th class="jk-col">JK</th>`;
  for(let m=appState.sumatifModulDari; m<=appState.sumatifModulSampai; m++){
    head += `<th class="modul-col">Modul ${m}</th>`;
  }
  head += `<th class="rata-col">Rata-Rata</th><th class="akhir-col">Nilai Akhir</th>`;
  document.getElementById('sumatifHeadRow').innerHTML = head;

  // body
  const list = currentStudents();
  document.getElementById('sumatifBody').innerHTML = list.map((s, idx) => {
    let cells = '';
    for(let m=appState.sumatifModulDari; m<=appState.sumatifModulSampai; m++){
      const v = getNilaiModul(s.id, m);
      cells += `<td class="modul-cell"><span class="nilai-score${v===null?' empty':''}" onclick="editNilaiModul('${s.id}',${m})">${v===null?'-':v}</span></td>`;
    }
    // Rata-Rata & Nilai Akhir dihitung dari modul pada rentang yang terakhir diinput (Modul dari - sampai), hanya yang sudah terisi
    const rata = rataSumatifFor(s.id);
    const akhir = rata !== null ? Math.round(rata) : null;
    return `<tr>
      <td class="no-col">${idx+1}</td>
      <td class="name-col"><div class="stu"><div class="av">${initials(s.name)}</div><div class="meta"><div class="n">${s.name}</div></div></div></td>
      <td class="induk-col">${s.id}</td>
      <td class="jk-col">${genderLabel(s.gender)}</td>
      ${cells}
      <td class="modul-cell"><span class="nilai-score rata">${rata===null?'-':rata.toFixed(1)}</span></td>
      <td class="modul-cell"><span class="nilai-score akhir">${akhir===null?'-':akhir}</span></td>
    </tr>`;
  }).join('');

  document.getElementById('sumatifCount').textContent = list.length + ' data';
}

export function applySumatifModulRange(){
  let dari = parseInt(document.getElementById('sumatifModulDari').value, 10);
  let sampai = parseInt(document.getElementById('sumatifModulSampai').value, 10);
  if(isNaN(dari) || dari < 1) dari = 1;
  if(isNaN(sampai) || sampai < 1) sampai = dari;
  if(sampai > 60) sampai = 60; // batas wajar agar tabel tidak terlalu besar
  if(dari > sampai){ const t = dari; dari = sampai; sampai = t; }
  appState.sumatifModulDari = dari;
  appState.sumatifModulSampai = sampai;
  appState.MODUL_COUNT = sampai; // jumlah total modul ikut menyesuaikan
  document.getElementById('sumatifModulDari').value = dari;
  document.getElementById('sumatifModulSampai').value = sampai;
  try { localStorage.setItem('gm_sumatif_modul_range', JSON.stringify({ dari: appState.sumatifModulDari, sampai: appState.sumatifModulSampai })); } catch(e) {}
  renderSumatif();
}

export async function simpanSumatif(){
  try {
    localStorage.setItem('gm_sumatif_modul_range', JSON.stringify({ dari: appState.sumatifModulDari, sampai: appState.sumatifModulSampai }));
  } catch(e) {}
  try {
    const { error } = await sb.from('jurnal_config').upsert({
      id: 1,
      modul_dari: appState.sumatifModulDari,
      modul_sampai: appState.sumatifModulSampai
    }, { onConflict: 'id' });
    if(error){ console.error('Gagal simpan rentang modul ke server:', error); }
  } catch(e) { console.error('Gagal simpan rentang modul ke server:', e); }
  alert('Data nilai sumatif berhasil disimpan.');
}

export function downloadSumatifPDF(){
  if(!window.jspdf){ alert('Library PDF belum siap, coba lagi.'); return; }
  const jsPDF = window.jspdf.jsPDF;
  const doc = new jsPDF({ orientation:'landscape', unit:'mm', format:'a4' });
  const list = currentStudents();

  const cols = ['No','Nama','NIS','JK'];
  for(let m=appState.sumatifModulDari; m<=appState.sumatifModulSampai; m++) cols.push('M'+m);
  cols.push('Rata2','Akhir');

  const rows = list.map((s, idx) => {
    const row = [idx+1, s.name, s.id, genderLabel(s.gender)];
    for(let m=appState.sumatifModulDari; m<=appState.sumatifModulSampai; m++){
      const v = getNilaiModul(s.id, m);
      row.push(v===null?'-':String(v));
    }
    const rata = rataSumatifFor(s.id);
    row.push(rata===null?'-':rata.toFixed(1));
    row.push(rata===null?'-':String(Math.round(rata)));
    return row;
  });

  const W = 297, H = 210, mL = 10, mR = 10;
  const usableW = W - mL - mR;
  const nameColW = 42, otherFixedW = 12+18+14; // No, NIS, JK
  const modulColCount = cols.length - 6; // No,Nama,NIS,JK,Rata2,Akhir
  const modulColW = Math.max(9, (usableW - nameColW - otherFixedW - 18*2) / Math.max(1, modulColCount));
  const colWidths = [12, nameColW, 18, 14];
  for(let m=appState.sumatifModulDari; m<=appState.sumatifModulSampai; m++) colWidths.push(modulColW);
  colWidths.push(18, 18);

  // Label header yang lebih mudah dibaca (pakai kata penuh bila kolom cukup lebar)
  const headerLabels = ['No','Nama','NIS','JK'];
  for(let m=appState.sumatifModulDari; m<=appState.sumatifModulSampai; m++){
    headerLabels.push(modulColW >= 16 ? 'Modul '+m : 'M'+m);
  }
  headerLabels.push('Rata-Rata','Nilai Akhir');

  let y = 15;
  doc.setFont('helvetica','bold'); doc.setFontSize(13);
  doc.text('Rekap Nilai Sumatif', mL, y);
  doc.setFont('helvetica','normal'); doc.setFontSize(9.5);
  y += 6;
  doc.text(`Kelas ${currentKelas()} \u00b7 Semester ${appState.semesterAktif} \u00b7 Modul ${appState.sumatifModulDari}-${appState.sumatifModulSampai}`, mL, y);
  y += 6;

  const rowH = 7;
  function drawHeaderRow(){
    let x = mL;
    cols.forEach((c, i) => {
      // set ulang warna di setiap sel agar tidak terpengaruh state sebelumnya
      doc.setFillColor(15, 26, 43);   // navy tegas — kontras tinggi
      doc.setDrawColor(15, 26, 43);
      doc.rect(x, y, colWidths[i], rowH, 'FD');
      doc.setFont('helvetica','bold');
      doc.setFontSize(7.3);
      doc.setTextColor(255, 255, 255); // teks putih agar selalu terbaca di atas navy
      const label = String(headerLabels[i]);
      if(label.length > 10 && colWidths[i] < 20){
        // pecah jadi 2 baris kalau teks lebih panjang dari lebar kolom
        const parts = label.split(' ');
        if(parts.length > 1){
          doc.text(parts[0], x + colWidths[i]/2, y + rowH/2 - 0.3, {align:'center'});
          doc.text(parts.slice(1).join(' '), x + colWidths[i]/2, y + rowH/2 + 3.2, {align:'center'});
        } else {
          doc.text(label, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
        }
      } else {
        doc.text(label, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
      }
      x += colWidths[i];
    });
    y += rowH;
  }
  function drawDataRow(row){
    let x = mL;
    doc.setFont('helvetica','normal'); doc.setFontSize(7.2); doc.setTextColor(20,26,38);
    doc.setDrawColor(233,237,243);
    row.forEach((val, i) => {
      doc.rect(x, y, colWidths[i], rowH, 'D');
      const text = String(val);
      if(i === 1){
        doc.text(text.length > 22 ? text.slice(0,21)+'…' : text, x + 1.5, y + rowH/2 + 1.2);
      } else {
        doc.text(text, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
      }
      x += colWidths[i];
    });
    y += rowH;
  }

  drawHeaderRow();
  rows.forEach(row => {
    if(y + rowH > H - 10){
      doc.addPage('a4','landscape');
      y = 15;
      drawHeaderRow();
    }
    drawDataRow(row);
  });

  y = drawTtdWaliKelas(doc, y, W, mR);

  // Nomor halaman di setiap halaman, biar jelas totalnya berapa halaman
  const totalPages = doc.internal.getNumberOfPages();
  for(let p = 1; p <= totalPages; p++){
    doc.setPage(p);
    doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(140,148,160);
    doc.text(`Halaman ${p} dari ${totalPages}`, W/2, H - 5, {align:'center'});
  }

  doc.save(`nilai-sumatif-${currentKelas().replace(/\s+/g,'_')}.pdf`);
}

export function editNilaiModul(studentId, modul){
  const current = getNilaiModul(studentId, modul);
  const input = prompt(`Nilai Modul ${modul} (0-100):`, current === null ? '' : current);
  if(input === null) return; // dibatalkan
  const trimmed = input.trim();
  if(trimmed === ''){
    setNilaiModul(studentId, modul, null);
    renderSumatif();
    return;
  }
  const num = Number(trimmed);
  if(isNaN(num) || num < 0 || num > 100){
    alert('Nilai harus berupa angka 0-100.');
    return;
  }
  setNilaiModul(studentId, modul, Math.round(num));
  renderSumatif();
}

document.getElementById('sumatifKelasSelect') && document.getElementById('sumatifKelasSelect').addEventListener('change', renderSumatif);

document.getElementById('sumatifSemesterSelect') && document.getElementById('sumatifSemesterSelect').addEventListener('change', renderSumatif);

export function renderFormatif(){
  const sel = document.getElementById('formatifKelasSelect');
  if(sel && sel.value !== ''){
    appState.activeKelasIdx = parseInt(sel.value, 10) || 0;
  }
  const semSel = document.getElementById('formatifSemesterSelect');
  if(semSel && semSel.value) appState.semesterAktif = semSel.value;
  document.getElementById('labelKelasFormatif').textContent = currentKelas();
  document.getElementById('labelSemesterFormatif').textContent = appState.semesterAktif;

  // header (hanya formatif dalam rentang yang dipilih)
  let head = `<th class="no-col">No</th><th class="name-col">Nama</th><th class="induk-col">NIS</th><th class="jk-col">JK</th>`;
  for(let m=appState.formatifModulDari; m<=appState.formatifModulSampai; m++){
    head += `<th class="modul-col">Formatif ${m}<span class="sub">(Tugas/Kuis M${m})</span></th>`;
  }
  head += `<th class="rata-col">Rata-Rata</th><th class="akhir-col">Nilai Akhir</th>`;
  document.getElementById('formatifHeadRow').innerHTML = head;

  // body
  const list = currentStudents();
  document.getElementById('formatifBody').innerHTML = list.map((s, idx) => {
    let cells = '';
    for(let m=appState.formatifModulDari; m<=appState.formatifModulSampai; m++){
      const v = getNilaiFormatif(s.id, m);
      cells += `<td class="modul-cell"><span class="nilai-score${v===null?' empty':''}" onclick="editNilaiFormatif('${s.id}',${m})">${v===null?'-':v}</span></td>`;
    }
    // Rata-Rata & Nilai Akhir dihitung dari formatif pada rentang yang terakhir diinput (dari - sampai), hanya yang sudah terisi
    const rata = rataFormatifFor(s.id);
    const akhir = rata !== null ? Math.round(rata) : null;
    return `<tr>
      <td class="no-col">${idx+1}</td>
      <td class="name-col"><div class="stu"><div class="av">${initials(s.name)}</div><div class="meta"><div class="n">${s.name}</div></div></div></td>
      <td class="induk-col">${s.id}</td>
      <td class="jk-col">${genderLabel(s.gender)}</td>
      ${cells}
      <td class="modul-cell"><span class="nilai-score rata">${rata===null?'-':rata.toFixed(1)}</span></td>
      <td class="modul-cell"><span class="nilai-score akhir">${akhir===null?'-':akhir}</span></td>
    </tr>`;
  }).join('');

  document.getElementById('formatifCount').textContent = list.length + ' data';
}

export function applyFormatifModulRange(){
  let dari = parseInt(document.getElementById('formatifModulDari').value, 10);
  let sampai = parseInt(document.getElementById('formatifModulSampai').value, 10);
  if(isNaN(dari) || dari < 1) dari = 1;
  if(isNaN(sampai) || sampai < 1) sampai = dari;
  if(sampai > 60) sampai = 60; // batas wajar agar tabel tidak terlalu besar
  if(dari > sampai){ const t = dari; dari = sampai; sampai = t; }
  appState.formatifModulDari = dari;
  appState.formatifModulSampai = sampai;
  appState.FORMATIF_COUNT = sampai; // jumlah total formatif ikut menyesuaikan
  document.getElementById('formatifModulDari').value = dari;
  document.getElementById('formatifModulSampai').value = sampai;
  try { localStorage.setItem('gm_formatif_modul_range', JSON.stringify({ dari: appState.formatifModulDari, sampai: appState.formatifModulSampai })); } catch(e) {}
  renderFormatif();
}

export function simpanFormatif(){
  try { localStorage.setItem('gm_formatif_modul_range', JSON.stringify({ dari: appState.formatifModulDari, sampai: appState.formatifModulSampai })); } catch(e) {}
  alert('Data nilai formatif berhasil disimpan.');
}

export function downloadFormatifPDF(){
  if(!window.jspdf){ alert('Library PDF belum siap, coba lagi.'); return; }
  const jsPDF = window.jspdf.jsPDF;
  const doc = new jsPDF({ orientation:'landscape', unit:'mm', format:'a4' });
  const list = currentStudents();

  const cols = ['No','Nama','NIS','JK'];
  for(let m=appState.formatifModulDari; m<=appState.formatifModulSampai; m++) cols.push('F'+m);
  cols.push('Rata2','Akhir');

  const rows = list.map((s, idx) => {
    const row = [idx+1, s.name, s.id, genderLabel(s.gender)];
    for(let m=appState.formatifModulDari; m<=appState.formatifModulSampai; m++){
      const v = getNilaiFormatif(s.id, m);
      row.push(v===null?'-':String(v));
    }
    const rata = rataFormatifFor(s.id);
    row.push(rata===null?'-':rata.toFixed(1));
    row.push(rata===null?'-':String(Math.round(rata)));
    return row;
  });

  const W = 297, H = 210, mL = 10, mR = 10;
  const usableW = W - mL - mR;
  const nameColW = 42, otherFixedW = 12+18+14; // No, NIS, JK
  const modulColCount = cols.length - 6; // No,Nama,NIS,JK,Rata2,Akhir
  const modulColW = Math.max(9, (usableW - nameColW - otherFixedW - 18*2) / Math.max(1, modulColCount));
  const colWidths = [12, nameColW, 18, 14];
  for(let m=appState.formatifModulDari; m<=appState.formatifModulSampai; m++) colWidths.push(modulColW);
  colWidths.push(18, 18);

  // Label header yang lebih mudah dibaca (pakai kata penuh bila kolom cukup lebar)
  const headerLabels = ['No','Nama','NIS','JK'];
  for(let m=appState.formatifModulDari; m<=appState.formatifModulSampai; m++){
    headerLabels.push(modulColW >= 16 ? 'Formatif '+m : 'F'+m);
  }
  headerLabels.push('Rata-Rata','Nilai Akhir');

  let y = 15;
  doc.setFont('helvetica','bold'); doc.setFontSize(13);
  doc.text('Rekap Nilai Formatif', mL, y);
  doc.setFont('helvetica','normal'); doc.setFontSize(9.5);
  y += 6;
  doc.text(`Kelas ${currentKelas()} \u00b7 Semester ${appState.semesterAktif} \u00b7 Formatif ${appState.formatifModulDari}-${appState.formatifModulSampai}`, mL, y);
  y += 6;

  const rowH = 7;
  function drawHeaderRow(){
    let x = mL;
    cols.forEach((c, i) => {
      doc.setFillColor(15, 26, 43);   // navy tegas — kontras tinggi
      doc.setDrawColor(15, 26, 43);
      doc.rect(x, y, colWidths[i], rowH, 'FD');
      doc.setFont('helvetica','bold');
      doc.setFontSize(7.3);
      doc.setTextColor(255, 255, 255); // teks putih agar selalu terbaca di atas navy
      const label = String(headerLabels[i]);
      if(label.length > 10 && colWidths[i] < 20){
        const parts = label.split(' ');
        if(parts.length > 1){
          doc.text(parts[0], x + colWidths[i]/2, y + rowH/2 - 0.3, {align:'center'});
          doc.text(parts.slice(1).join(' '), x + colWidths[i]/2, y + rowH/2 + 3.2, {align:'center'});
        } else {
          doc.text(label, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
        }
      } else {
        doc.text(label, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
      }
      x += colWidths[i];
    });
    y += rowH;
  }
  function drawDataRow(row){
    let x = mL;
    doc.setFont('helvetica','normal'); doc.setFontSize(7.2); doc.setTextColor(20,26,38);
    doc.setDrawColor(233,237,243);
    row.forEach((val, i) => {
      doc.rect(x, y, colWidths[i], rowH, 'D');
      const text = String(val);
      if(i === 1){
        doc.text(text.length > 22 ? text.slice(0,21)+'…' : text, x + 1.5, y + rowH/2 + 1.2);
      } else {
        doc.text(text, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
      }
      x += colWidths[i];
    });
    y += rowH;
  }

  drawHeaderRow();
  rows.forEach(row => {
    if(y + rowH > H - 10){
      doc.addPage('a4','landscape');
      y = 15;
      drawHeaderRow();
    }
    drawDataRow(row);
  });

  y = drawTtdWaliKelas(doc, y, W, mR);

  // Nomor halaman di setiap halaman, biar jelas totalnya berapa halaman
  const totalPages = doc.internal.getNumberOfPages();
  for(let p = 1; p <= totalPages; p++){
    doc.setPage(p);
    doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(140,148,160);
    doc.text(`Halaman ${p} dari ${totalPages}`, W/2, H - 5, {align:'center'});
  }

  doc.save(`nilai-formatif-${currentKelas().replace(/\s+/g,'_')}.pdf`);
}

export function editNilaiFormatif(studentId, modul){
  const current = getNilaiFormatif(studentId, modul);
  const input = prompt(`Nilai Formatif ${modul} - Tugas/Kuis M${modul} (0-100):`, current === null ? '' : current);
  if(input === null) return; // dibatalkan
  const trimmed = input.trim();
  if(trimmed === ''){
    setNilaiFormatif(studentId, modul, null);
    renderFormatif();
    return;
  }
  const num = Number(trimmed);
  if(isNaN(num) || num < 0 || num > 100){
    alert('Nilai harus berupa angka 0-100.');
    return;
  }
  setNilaiFormatif(studentId, modul, Math.round(num));
  renderFormatif();
}

document.getElementById('formatifKelasSelect') && document.getElementById('formatifKelasSelect').addEventListener('change', renderFormatif);

document.getElementById('formatifSemesterSelect') && document.getElementById('formatifSemesterSelect').addEventListener('change', renderFormatif);

export function rataFormatifFor(studentId){
  let sum = 0, count = 0, lastM = appState.formatifModulDari - 1;
  // Hanya formatif dalam rentang yang terakhir diinput/diterapkan (dari - sampai)
  for(let m=appState.formatifModulDari; m<=appState.formatifModulSampai; m++){
    const v = getNilaiFormatif(studentId, m);
    if(v !== null){ sum += v; count++; lastM = m; }
  }
  // Pembagi = formatif terakhir yang terisi (dari rentang awal); yang kosong sebelum itu dihitung 0
  return count > 0 ? sum / (lastM - appState.formatifModulDari + 1) : null;
}

export function rataSumatifFor(studentId){
  let sum = 0, count = 0, lastM = appState.sumatifModulDari - 1;
  // Hanya modul dalam rentang yang terakhir diinput/diterapkan (Modul dari - Modul sampai)
  for(let m=appState.sumatifModulDari; m<=appState.sumatifModulSampai; m++){
    const v = getNilaiModul(studentId, m);
    if(v !== null){ sum += v; count++; lastM = m; }
  }
  // Pembagi = modul terakhir yang terisi (dari rentang awal); modul kosong sebelum itu dihitung 0
  return count > 0 ? sum / (lastM - appState.sumatifModulDari + 1) : null;
}

// Nilai akhir per semester (Ganjil = Semester 1, Genap = Semester 2), tidak tergantung semester yang sedang aktif.
// Rumus sama dengan Nilai Akhir Rapor: rata-rata komponen terisi (Rata Formatif, Rata Sumatif, PTS, PAS),
// memakai rentang modul yang terakhir diinput.
export function nilaiAkhirSemesterFor(studentId, semester){
  const k = currentKelas();
  function rataStore(store, dari, sampai){
    let sum = 0, count = 0, lastM = dari - 1;
    for(let m=dari; m<=sampai; m++){
      const v = store[nilaiKey(studentId, m)];
      if(v !== undefined && v !== null && v !== '' && !isNaN(Number(v))){ sum += Number(v); count++; lastM = m; }
    }
    return count > 0 ? sum / (lastM - dari + 1) : null;
  }
  const fStore = (nilaiFormatifByKelas[k] && nilaiFormatifByKelas[k][semester]) || {};
  const sStore = (nilaiSumatifByKelas[k] && nilaiSumatifByKelas[k][semester]) || {};
  const pRec = ((ptsPasByKelas[k] && ptsPasByKelas[k][semester]) || {})[studentId] || {};
  const rf = rataStore(fStore, appState.formatifModulDari, appState.formatifModulSampai);
  const rs = rataStore(sStore, appState.sumatifModulDari, appState.sumatifModulSampai);
  const pts = pRec.pts !== undefined ? pRec.pts : null;
  const pas = pRec.pas !== undefined ? pRec.pas : null;
  const comps = [rf, rs, pts, pas].filter(v => v !== null);
  return comps.length > 0 ? Math.round(comps.reduce((a,b)=>a+b,0) / comps.length) : null;
}

try { appState.nilaiBulanMap = JSON.parse(localStorage.getItem('gm_nilai_bulan_map') || '{}') || {}; } catch(e) { appState.nilaiBulanMap = {}; }

export function nilaiRange(jenis){
  return jenis === 'sumatif' ? [appState.sumatifModulDari, appState.sumatifModulSampai] : [appState.formatifModulDari, appState.formatifModulSampai];
}

export function bulanUntukModul(jenis, semester, modul){
  const saved = appState.nilaiBulanMap[jenis] && appState.nilaiBulanMap[jenis][semester] && appState.nilaiBulanMap[jenis][semester][modul];
  const list = REKAP_BULAN_SEMESTER[semester];
  if(saved && list.includes(saved)) return saved;
  const [dari, sampai] = nilaiRange(jenis);
  const n = sampai - dari + 1;
  return list[Math.min(list.length-1, Math.floor((modul - dari) * list.length / n))];
}

export function modulPerBulan(jenis, semester, bulan){
  const [dari, sampai] = nilaiRange(jenis);
  const out = [];
  for(let m=dari; m<=sampai; m++) if(bulanUntukModul(jenis, semester, m) === bulan) out.push(m);
  return out;
}

export function rataModulList(store, studentId, moduls){
  if(!moduls.length) return null;
  let sum = 0, count = 0, lastIdx = -1;
  moduls.forEach((m, i) => {
    const v = store[nilaiKey(studentId, m)];
    if(v !== undefined && v !== null && v !== '' && !isNaN(Number(v))){ sum += Number(v); count++; lastIdx = i; }
  });
  return count > 0 ? sum / (lastIdx + 1) : null; // pembagi = sampai modul terakhir yang terisi; modul kosong sebelum itu dihitung 0
}

export function rangeList(dari, sampai){ const a = []; for(let m=dari; m<=sampai; m++) a.push(m); return a; }

export function storesSemester(semester){
  const k = currentKelas();
  return {
    f: (nilaiFormatifByKelas[k] && nilaiFormatifByKelas[k][semester]) || {},
    s: (nilaiSumatifByKelas[k] && nilaiSumatifByKelas[k][semester]) || {},
    p: (ptsPasByKelas[k] && ptsPasByKelas[k][semester]) || {}
  };
}

export function komponenSemester(studentId, semester){
  const st = storesSemester(semester);
  const rf = rataModulList(st.f, studentId, rangeList(appState.formatifModulDari, appState.formatifModulSampai));
  const rs = rataModulList(st.s, studentId, rangeList(appState.sumatifModulDari, appState.sumatifModulSampai));
  const pr = st.p[studentId] || {};
  const pts = pr.pts !== undefined ? pr.pts : null;
  const pas = pr.pas !== undefined ? pr.pas : null;
  const comps = [rf, rs, pts, pas].filter(v => v !== null);
  const akhir = comps.length ? Math.round(comps.reduce((a,b)=>a+b,0) / comps.length) : null;
  return { rf, rs, pts, pas, akhir };
}

export function initRekapNilai(){
  const el = document.getElementById('rekapNilaiBulan');
  if(!el || el.options.length) return;
  document.getElementById('rekapNilaiSemester').value = appState.semesterAktif;
  fillRekapNilaiBulan();
}

export function fillRekapNilaiBulan(){
  const sem = document.getElementById('rekapNilaiSemester').value;
  const list = REKAP_BULAN_SEMESTER[sem];
  const el = document.getElementById('rekapNilaiBulan');
  const cur = el.value;
  const nowB = Object.keys(bulanFull)[new Date().getMonth()];
  const pick = list.includes(cur) ? cur : (list.includes(nowB) ? nowB : list[0]);
  el.innerHTML = list.map(b => `<option${b===pick?' selected':''}>${b}</option>`).join('');
}

export function rekapNilaiSemesterChanged(){
  fillRekapNilaiBulan();
  renderNilaiBulanMap();
  renderRekapNilai();
}

export function toggleNilaiBulanMap(){
  const w = document.getElementById('rekapNilaiMapWrap');
  w.style.display = w.style.display === 'none' ? '' : 'none';
  if(w.style.display !== 'none') renderNilaiBulanMap();
}

export function renderNilaiBulanMap(){
  const w = document.getElementById('rekapNilaiMapWrap');
  if(!w || w.style.display === 'none') return;
  const sem = document.getElementById('rekapNilaiSemester').value;
  const list = REKAP_BULAN_SEMESTER[sem];
  function blok(jenis, label, prefix){
    const [dari, sampai] = nilaiRange(jenis);
    let h = `<div style="margin:6px 0 4px;font-weight:700;font-size:12.5px;">${label} (${prefix} ${dari}\u2013${sampai}) \u2014 Semester ${sem}</div><div style="display:flex;flex-wrap:wrap;gap:8px;">`;
    for(let m=dari; m<=sampai; m++){
      const cur = bulanUntukModul(jenis, sem, m);
      h += `<label style="font-size:11.5px;display:flex;align-items:center;gap:4px;">${prefix}${m}
        <select style="height:28px;font-size:11.5px;" onchange="setBulanModul('${jenis}','${sem}',${m},this.value)">
        ${list.map(b => `<option${b===cur?' selected':''}>${b}</option>`).join('')}</select></label>`;
    }
    return h + '</div>';
  }
  w.innerHTML = `<div style="border:1px dashed var(--line);border-radius:10px;padding:10px 12px;">
    <div style="font-size:11.5px;color:var(--ink-faint);margin-bottom:4px;">Tentukan modul/formatif mana yang masuk ke bulan mana. Awalnya dibagi rata otomatis.</div>
    ${blok('sumatif','Sumatif','M')}${blok('formatif','Formatif','F')}</div>`;
}

export function setBulanModul(jenis, sem, modul, bulan){
  if(!appState.nilaiBulanMap[jenis]) appState.nilaiBulanMap[jenis] = {};
  if(!appState.nilaiBulanMap[jenis][sem]) appState.nilaiBulanMap[jenis][sem] = {};
  appState.nilaiBulanMap[jenis][sem][modul] = bulan;
  try { localStorage.setItem('gm_nilai_bulan_map', JSON.stringify(appState.nilaiBulanMap)); } catch(e) {}
  renderRekapNilai();
}

export function modulLabel(prefix, arr){
  if(!arr.length) return '-';
  return arr.length === 1 ? `${prefix}${arr[0]}` : `${prefix}${arr[0]}\u2013${prefix}${arr[arr.length-1]}`;
}

export function getRekapNilaiData(){
  initRekapNilai();
  const mode = document.getElementById('rekapNilaiMode').value;
  const sem = document.getElementById('rekapNilaiSemester').value;
  const list = currentStudents();
  if(mode === 'bulan'){
    const bulan = document.getElementById('rekapNilaiBulan').value;
    const mS = modulPerBulan('sumatif', sem, bulan);
    const mF = modulPerBulan('formatif', sem, bulan);
    const st = storesSemester(sem);
    const headers = ['No','Nama Siswa','NIS', `Formatif (${modulLabel('F', mF)})`, `Sumatif (${modulLabel('M', mS)})`, 'Nilai Bulan'];
    const rows = list.map((s, i) => {
      const rf = rataModulList(st.f, s.id, mF);
      const rs = rataModulList(st.s, s.id, mS);
      const comps = [rf, rs].filter(v => v !== null);
      const nb = comps.length ? comps.reduce((a,b)=>a+b,0)/comps.length : null;
      return [i+1, s.name, s.id, fmt1(rf), fmt1(rs), fmt0(nb)];
    });
    return { mode, headers, rows, widths:[10,70,34,36,36,28],
      info: `Kelas ${currentKelas()} \u00b7 Semester ${sem === 'Ganjil' ? '1 (Ganjil)' : '2 (Genap)'} \u00b7 Bulan ${bulan} \u00b7 Rata = jumlah nilai \u00f7 jumlah modul pada bulan itu (modul kosong dihitung 0)`,
      title: `Rekap Nilai Bulan ${bulan}`, file: `RekapNilai_${currentKelas().replace(/\s+/g,'_')}_${sem}_${bulan}` };
  }
  const headers = ['No','Nama Siswa','NIS',
    'S1 R.Formatif','S1 R.Sumatif','S1 PTS','S1 PAS','S1 Nilai',
    'S2 R.Formatif','S2 R.Sumatif','S2 PTS','S2 PAS','S2 Nilai','Rata S1&S2'];
  const rows = list.map((s, i) => {
    const a = komponenSemester(s.id, 'Ganjil');
    const b = komponenSemester(s.id, 'Genap');
    const ak = [a.akhir, b.akhir].filter(v => v !== null);
    const rt = ak.length ? ak.reduce((x,y)=>x+y,0)/ak.length : null;
    return [i+1, s.name, s.id, fmt1(a.rf), fmt1(a.rs), fmt0(a.pts), fmt0(a.pas), fmt0(a.akhir),
      fmt1(b.rf), fmt1(b.rs), fmt0(b.pts), fmt0(b.pas), fmt0(b.akhir), fmt0(rt)];
  });
  return { mode, headers, rows, widths:[8,48,26,17,17,12,12,14,17,17,12,12,14,17],
    info: `Kelas ${currentKelas()} \u00b7 Semester 1 (Ganjil) dan Semester 2 (Genap) \u00b7 Rata = jumlah nilai \u00f7 jumlah modul pada rentang (modul kosong dihitung 0)`,
    title: 'Rekap Nilai Per Semester', file: `RekapNilai_${currentKelas().replace(/\s+/g,'_')}_Semester` };
}

export function renderRekapNilai(){
  const head = document.getElementById('rekapNilaiHead');
  if(!head) return;
  const fk = document.getElementById('nilaiAkhirKelasSelect');
  if(fk && fk.value !== '') appState.activeKelasIdx = parseInt(fk.value, 10) || 0;
  const d = getRekapNilaiData();
  document.getElementById('rekapNilaiSemWrap').style.display = '';
  document.getElementById('rekapNilaiBulanWrap').style.display = d.mode === 'bulan' ? '' : 'none';
  document.getElementById('rekapNilaiMapBtn').style.display = d.mode === 'bulan' ? '' : 'none';
  if(d.mode !== 'bulan') document.getElementById('rekapNilaiMapWrap').style.display = 'none';
  else renderNilaiBulanMap();
  document.getElementById('rekapNilaiInfo').textContent = d.info;
  head.innerHTML = d.headers.map(h => `<th class="total-col">${h}</th>`).join('');
  document.getElementById('rekapNilaiBody').innerHTML = d.rows.map(r =>
    '<tr>' + r.map((v, i) => `<td class="${i===1?'name-col':'total-col'}" style="${i>=3?'text-align:center;':''}">${v}</td>`).join('') + '</tr>').join('');
  document.getElementById('rekapNilaiCount').textContent = d.rows.length + ' siswa';
}

export function exportRekapNilaiExcel(){
  if(!window.XLSX){ alert('Library Excel belum siap, coba lagi.'); return; }
  const d = getRekapNilaiData();
  if(!d.rows.length){ alert('Tidak ada data untuk diekspor.'); return; }
  const ws = XLSX.utils.aoa_to_sheet([[d.title],[d.info],[],d.headers, ...d.rows]);
  ws['!cols'] = d.widths.map(w => ({ wch: Math.max(6, Math.round(w/2.2)) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, d.mode === 'bulan' ? 'Per Bulan' : 'Per Semester');
  XLSX.writeFile(wb, d.file + '.xlsx');
}

export function exportRekapNilaiPDF(){
  if(!window.jspdf){ alert('Library PDF belum siap, coba lagi.'); return; }
  const d = getRekapNilaiData();
  if(!d.rows.length){ alert('Tidak ada data untuk diekspor.'); return; }
  const doc = new window.jspdf.jsPDF({ orientation:'landscape', unit:'mm', format:'a4' });
  const W = 297, H = 210, mL = 10, mR = 10;
  let y = 15;
  doc.setFont('helvetica','bold'); doc.setFontSize(13); doc.setTextColor(20,26,38);
  doc.text(d.title, mL, y);
  doc.setFont('helvetica','normal'); doc.setFontSize(8.5);
  y += 6; doc.text(d.info, mL, y, { maxWidth: W - mL - mR });
  y += 7;
  const rowH = 7, hdrH = 9;
  function headerRow(){
    let x = mL;
    d.headers.forEach((t, i) => {
      doc.setFillColor(15,26,43); doc.setDrawColor(15,26,43);
      doc.rect(x, y, d.widths[i], hdrH, 'FD');
      doc.setFont('helvetica','bold'); doc.setFontSize(7); doc.setTextColor(255,255,255);
      const sp = t.indexOf(' ');
      if(sp > 0 && d.widths[i] < 40){
        doc.text(t.slice(0,sp), x + d.widths[i]/2, y + 3.6, {align:'center'});
        doc.text(t.slice(sp+1), x + d.widths[i]/2, y + 7, {align:'center'});
      } else doc.text(t, x + d.widths[i]/2, y + hdrH/2 + 1.2, {align:'center'});
      x += d.widths[i];
    });
    y += hdrH;
  }
  headerRow();
  d.rows.forEach(r => {
    if(y + rowH > H - 10){ doc.addPage('a4','landscape'); y = 15; headerRow(); }
    let x = mL;
    doc.setFont('helvetica','normal'); doc.setFontSize(7.5); doc.setTextColor(20,26,38); doc.setDrawColor(233,237,243);
    r.forEach((v, i) => {
      doc.rect(x, y, d.widths[i], rowH, 'D');
      const t = String(v);
      if(i === 1) doc.text(t.length > 30 ? t.slice(0,29)+'\u2026' : t, x + 1.5, y + rowH/2 + 1.2);
      else doc.text(t, x + d.widths[i]/2, y + rowH/2 + 1.2, {align:'center'});
      x += d.widths[i];
    });
    y += rowH;
  });
  y = drawTtdWaliKelas(doc, y, W, mR);
  const tp = doc.internal.getNumberOfPages();
  for(let p = 1; p <= tp; p++){
    doc.setPage(p); doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(140,148,160);
    doc.text(`Halaman ${p} dari ${tp}`, W/2, H - 5, {align:'center'});
  }
  doc.save(d.file + '.pdf');
}

export function renderNilaiAkhir(){
  const sel = document.getElementById('nilaiAkhirKelasSelect');
  if(sel && sel.value !== ''){
    appState.activeKelasIdx = parseInt(sel.value, 10) || 0;
  }
  const semSel = document.getElementById('nilaiAkhirSemesterSelect');
  if(semSel && semSel.value) appState.semesterAktif = semSel.value;
  document.getElementById('labelKelasNilaiAkhir').textContent = currentKelas();
  document.getElementById('labelSemesterNilaiAkhir').textContent = appState.semesterAktif;

  const list = currentStudents();
  document.getElementById('nilaiAkhirBody').innerHTML = list.map((s, idx) => {
    const rf = rataFormatifFor(s.id);
    const rs = rataSumatifFor(s.id);
    const pts = getPtsPas(s.id, 'pts');
    const pas = getPtsPas(s.id, 'pas');
    const smt1 = nilaiAkhirSemesterFor(s.id, 'Ganjil');
    const smt2 = nilaiAkhirSemesterFor(s.id, 'Genap');

    const comps = [rf, rs, pts, pas].filter(v => v !== null);
    const akhir = comps.length > 0 ? comps.reduce((a,b)=>a+b,0) / comps.length : null;
    const pred = akhir !== null ? predikatFor(akhir) : null;
    const status = akhir !== null ? (akhir >= KKM ? 'Tuntas' : 'Belum Tuntas') : null;

    return `<tr>
      <td class="no-col">${idx+1}</td>
      <td class="name-col"><div class="stu"><div class="av">${initials(s.name)}</div><div class="meta"><div class="n">${s.name}</div></div></div></td>
      <td class="induk-col">${s.id}</td>
      <td class="jk-col">${genderLabel(s.gender)}</td>
      <td class="modul-cell"><span class="nilai-score rata">${rf===null?'-':rf.toFixed(1)}</span></td>
      <td class="modul-cell"><span class="nilai-score rata">${rs===null?'-':rs.toFixed(1)}</span></td>
      <td class="modul-cell"><span class="nilai-score${pts===null?' empty':''}" onclick="editPtsPas('${s.id}','pts')">${pts===null?'-':pts}</span></td>
      <td class="modul-cell"><span class="nilai-score${pas===null?' empty':''}" onclick="editPtsPas('${s.id}','pas')">${pas===null?'-':pas}</span></td>
      <td class="modul-cell"><span class="nilai-score akhir">${akhir===null?'-':Math.round(akhir)}</span></td>
      <td class="modul-cell">${pred ? `<span class="predikat-pill ${pred.cls}">${pred.grade} &middot; ${status}</span>` : '-'}</td>
      <td class="modul-cell"><span class="nilai-score rata">${smt1===null?'-':smt1}</span></td>
      <td class="modul-cell"><span class="nilai-score rata">${smt2===null?'-':smt2}</span></td>
    </tr>`;
  }).join('');

  document.getElementById('nilaiAkhirCount').textContent = list.length + ' data';
  if(typeof renderRekapNilai === 'function') renderRekapNilai();
}

export function editPtsPas(studentId, jenis){
  const label = jenis === 'pts' ? 'PTS' : 'PAS';
  const current = getPtsPas(studentId, jenis);
  const input = prompt(`Nilai ${label} (0-100):`, current === null ? '' : current);
  if(input === null) return;
  const trimmed = input.trim();
  if(trimmed === ''){
    setPtsPas(studentId, jenis, null);
    renderNilaiAkhir();
    return;
  }
  const num = Number(trimmed);
  if(isNaN(num) || num < 0 || num > 100){
    alert('Nilai harus berupa angka 0-100.');
    return;
  }
  setPtsPas(studentId, jenis, Math.round(num));
  renderNilaiAkhir();
}

export function getNilaiAkhirExportRows(){
  const list = currentStudents();
  return list.map((s, idx) => {
    const rf = rataFormatifFor(s.id);
    const rs = rataSumatifFor(s.id);
    const pts = getPtsPas(s.id, 'pts');
    const pas = getPtsPas(s.id, 'pas');
    const comps = [rf, rs, pts, pas].filter(v => v !== null);
    const akhir = comps.length > 0 ? comps.reduce((a,b)=>a+b,0) / comps.length : null;
    const pred = akhir !== null ? predikatFor(akhir) : null;
    const status = akhir !== null ? (akhir >= KKM ? 'Tuntas' : 'Belum Tuntas') : null;
    return {
      no: idx+1,
      nama: s.name,
      nis: s.id,
      jk: genderLabel(s.gender),
      rf: rf===null?'-':rf.toFixed(1),
      rs: rs===null?'-':rs.toFixed(1),
      pts: pts===null?'-':String(pts),
      pas: pas===null?'-':String(pas),
      akhir: akhir===null?'-':String(Math.round(akhir)),
      predikat: pred ? `${pred.grade} \u00b7 ${status}` : '-',
      smt1: (v => v===null?'-':String(v))(nilaiAkhirSemesterFor(s.id, 'Ganjil')),
      smt2: (v => v===null?'-':String(v))(nilaiAkhirSemesterFor(s.id, 'Genap'))
    };
  });
}

export function downloadNilaiAkhirPDF(){
  if(!window.jspdf){ alert('Library PDF belum siap, coba lagi.'); return; }
  const jsPDF = window.jspdf.jsPDF;
  const doc = new jsPDF({ orientation:'landscape', unit:'mm', format:'a4' });
  const dataRows = getNilaiAkhirExportRows();

  const headerLabels = ['No','Nama','NIS','JK','Rata Formatif','Rata Modul (Sumatif)','PTS','PAS','Nilai Akhir','Predikat / Status','Nilai Semester 1','Nilai Semester 2'];
  const rows = dataRows.map(r => [r.no, r.nama, r.nis, r.jk, r.rf, r.rs, r.pts, r.pas, r.akhir, r.predikat, r.smt1, r.smt2]);

  const W = 297, H = 210, mL = 10, mR = 10;
  const usableW = W - mL - mR;
  const nameColW = 44, predikatColW = 34;
  const fixedW = 10+20+10+22+22+14+14+16; // No,NIS,JK,RataF,RataS,PTS,PAS,Akhir
  const colWidths = [10, nameColW, 20, 10, 22, 22, 14, 14, 16, predikatColW, 20, 20];

  let y = 15;
  doc.setFont('helvetica','bold'); doc.setFontSize(13);
  doc.text('Rekap Nilai Akhir', mL, y);
  doc.setFont('helvetica','normal'); doc.setFontSize(9.5);
  y += 6;
  doc.text(`Kelas ${currentKelas()} \u00b7 Semester ${appState.semesterAktif}`, mL, y);
  y += 6;

  const rowH = 7;
  function drawHeaderRow(){
    let x = mL;
    headerLabels.forEach((label, i) => {
      doc.setFillColor(15, 26, 43);
      doc.setDrawColor(15, 26, 43);
      doc.rect(x, y, colWidths[i], rowH, 'FD');
      doc.setFont('helvetica','bold');
      doc.setFontSize(7.3);
      doc.setTextColor(255, 255, 255);
      const text = String(label);
      if(text.length > 10 && colWidths[i] < 24){
        const parts = text.split(' ');
        if(parts.length > 1){
          doc.text(parts[0], x + colWidths[i]/2, y + rowH/2 - 0.3, {align:'center'});
          doc.text(parts.slice(1).join(' '), x + colWidths[i]/2, y + rowH/2 + 3.2, {align:'center'});
        } else {
          doc.text(text, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
        }
      } else {
        doc.text(text, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
      }
      x += colWidths[i];
    });
    y += rowH;
  }
  function drawDataRow(row){
    let x = mL;
    doc.setFont('helvetica','normal'); doc.setFontSize(7.2); doc.setTextColor(20,26,38);
    doc.setDrawColor(233,237,243);
    row.forEach((val, i) => {
      doc.rect(x, y, colWidths[i], rowH, 'D');
      const text = String(val);
      if(i === 1){
        doc.text(text.length > 24 ? text.slice(0,23)+'…' : text, x + 1.5, y + rowH/2 + 1.2);
      } else {
        doc.text(text, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
      }
      x += colWidths[i];
    });
    y += rowH;
  }

  drawHeaderRow();
  rows.forEach(row => {
    if(y + rowH > H - 10){
      doc.addPage('a4','landscape');
      y = 15;
      drawHeaderRow();
    }
    drawDataRow(row);
  });

  y = drawTtdWaliKelas(doc, y, W, mR);

  const totalPages = doc.internal.getNumberOfPages();
  for(let p = 1; p <= totalPages; p++){
    doc.setPage(p);
    doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(140,148,160);
    doc.text(`Halaman ${p} dari ${totalPages}`, W/2, H - 5, {align:'center'});
  }

  doc.save(`NilaiAkhir_${currentKelas()}_${appState.semesterAktif}.pdf`);
}

export function downloadNilaiAkhirExcel(){
  if(!window.XLSX){ alert('Library Excel belum siap, coba lagi.'); return; }
  const dataRows = getNilaiAkhirExportRows();
  if(!dataRows.length){ alert('Tidak ada data untuk diekspor.'); return; }

  const header = ['No','Nama','NIS','JK','Rata Formatif','Rata Modul (Sumatif)','PTS','PAS','Nilai Akhir Rapor','Predikat / Status','Nilai Semester 1','Nilai Semester 2'];
  const data = [header];
  dataRows.forEach(r => {
    data.push([r.no, r.nama, r.nis, r.jk, r.rf, r.rs, r.pts, r.pas, r.akhir, r.predikat, r.smt1, r.smt2]);
  });

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [{wch:4},{wch:28},{wch:14},{wch:4},{wch:14},{wch:18},{wch:8},{wch:8},{wch:16},{wch:18},{wch:16},{wch:16}];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Nilai Akhir');
  XLSX.writeFile(wb, `NilaiAkhir_${currentKelas()}_${appState.semesterAktif}.xlsx`);
}

document.getElementById('nilaiAkhirKelasSelect') && document.getElementById('nilaiAkhirKelasSelect').addEventListener('change', renderNilaiAkhir);

document.getElementById('nilaiAkhirSemesterSelect') && document.getElementById('nilaiAkhirSemesterSelect').addEventListener('change', renderNilaiAkhir);
