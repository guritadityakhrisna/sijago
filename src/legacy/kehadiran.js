// File: 02-versi-react-src/src/legacy/kehadiran.js
// Halaman Kehadiran: tabel absensi, rekap Sakit/Izin/Alpha, absen harian, ekspor PDF/Excel.

import {
  appState, attendanceKey, currentAttendance, currentKelas, currentStudents
} from './state.js';
import { bulanFull, dowNames, drawTtdWaliKelas, genderLabel, getSchoolDays } from './utils.js';
import { sb } from './supabase.js';
import { applyKelasWali, populateKelasSelects } from './pengaturan.js';
import { jwAutoFillAbsensi } from './jurnal.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  getStatus, setStatus, cycleStatus, buildHeader, buildAttendance, markCell, renderTable,
  rekapTahunFor, initRekapSIA, fillRekapBulan, rekapSemesterChanged, hitungSIA,
  getRekapSIAData, getRekapSIADataInner, renderRekapSIA, exportRekapSIAExcel,
  exportRekapSIAPDF, getKehadiranExportData, exportKehadiranPDF, exportKehadiranExcel,
  openAbsenModal, closeAbsenModal, renderAbsenModalList
});

export function getStatus(studentId, bulan, tahun, day){
  return currentAttendance()[attendanceKey(studentId, bulan, tahun, day)] || "H";
}

export async function setStatus(studentId, bulan, tahun, day, status){
  const key = attendanceKey(studentId, bulan, tahun, day);
  const att = currentAttendance();
  if(status === "-") delete att[key];
  else att[key] = status;

  const kelas = currentKelas();
  if(status === "-"){
    await sb.from('attendance').delete()
      .eq('student_id', studentId).eq('kelas', kelas)
      .eq('bulan', bulan).eq('tahun', tahun).eq('hari', day);
  } else {
    await sb.from('attendance').upsert({
      student_id: studentId, kelas: kelas, bulan: bulan, tahun: tahun, hari: day, status: status
    }, { onConflict: 'student_id,kelas,bulan,tahun,hari' });
  }
}

export const cycleOrder = ["-", "H", "I", "S", "A"];

export function cycleStatus(el){
  const studentId = el.dataset.student;
  const day = parseInt(el.dataset.day, 10);
  const bulan = document.getElementById('fBulan').value;
  const tahun = parseInt(document.getElementById('fTahun').value, 10);
  const current = getStatus(studentId, bulan, tahun, day);
  const next = cycleOrder[(cycleOrder.indexOf(current) + 1) % cycleOrder.length];
  setStatus(studentId, bulan, tahun, day, next);
  renderTable();
}

export function buildHeader(schoolDays, bulan, tahun){
  const row = document.getElementById('tableHeadRow');
  let html = `
    <th class="no-col">No.</th>
    <th class="name-col">Nama Siswa</th>
    <th class="jk-col">JK</th>
    <th class="induk-col">Nomor Induk</th>
  `;
  const now = new Date();
  const isCurrentMonth = bulan !== undefined && tahun !== undefined
    && Object.keys(bulanFull)[now.getMonth()] === bulan
    && now.getFullYear() === parseInt(tahun, 10);
  const todayDate = now.getDate();
  schoolDays.forEach(({d, dow}) => {
    const isToday = isCurrentMonth && d === todayDate;
    html += `<th class="day-col${isToday ? ' day-col-active' : ''}">${d}<span class="dow">${dowNames[dow]}</span></th>`;
  });
  html += '<th class="total-col">Total</th>';
  row.innerHTML = html;
}

export function buildAttendance(schoolDays, bulan, tahun){
  return students.map((s) => {
    const days = schoolDays.map(({d}) => getStatus(s.id, bulan, tahun, d));
    return {...s, days};
  });
}

export function markCell(code, studentId, day){
  const cls = {H:"h",I:"i",S:"s",A:"a"}[code] || "dash";
  return `<span class="mk ${cls}" data-student="${studentId}" data-day="${day}" onclick="cycleStatus(this)" title="Klik untuk ubah status">${code}</span>`;
}

export function renderTable(){
  const fKelasEl = document.getElementById('fKelas');
  if(fKelasEl && fKelasEl.value !== ''){
    appState.activeKelasIdx = parseInt(fKelasEl.value, 10) || 0;
  }
  applyKelasWali();

  const mapelFilter = document.getElementById('fMapel').value;
  const statusFilter = document.getElementById('fStatus').value;
  const search = document.getElementById('searchName').value.trim().toLowerCase();
  const bulan = document.getElementById('fBulan').value;
  const tahun = parseInt(document.getElementById('fTahun').value, 10);
  document.getElementById('labelBulan').textContent = bulan;
  document.getElementById('labelTahun').textContent = tahun;
  document.getElementById('absenKelas').textContent = ': ' + currentKelas();
  document.getElementById('absenBulan').textContent = `: ${bulan} ${tahun}`;

  const schoolDays = getSchoolDays(bulan, tahun);
  buildHeader(schoolDays, bulan, tahun);
  const attendance = buildAttendance(schoolDays, bulan, tahun);

  let rows = attendance.filter(s => {
    if(mapelFilter !== 'all' && s.mapel !== mapelFilter) return false;
    if(search && !s.name.toLowerCase().includes(search)) return false;
    if(statusFilter !== 'all' && !s.days.includes(statusFilter)) return false;
    return true;
  });

  let totH=0, totI=0, totS=0, totA=0;
  const nowTodayCell = new Date();
  const isCurrentMonthCell = bulan !== undefined && tahun !== undefined
    && Object.keys(bulanFull)[nowTodayCell.getMonth()] === bulan
    && nowTodayCell.getFullYear() === parseInt(tahun, 10);
  const todayDateCell = nowTodayCell.getDate();
  const body = document.getElementById('tableBody');
  body.innerHTML = rows.map((s, idx) => {
    const h = s.days.filter(c=>c==="H").length;
    const i = s.days.filter(c=>c==="I").length;
    const sk = s.days.filter(c=>c==="S").length;
    const a = s.days.filter(c=>c==="A").length;
    totH+=h; totI+=i; totS+=sk; totA+=a;
    const cells = s.days.map((c, di) => `<td class="day-cell${isCurrentMonthCell && schoolDays[di].d === todayDateCell ? ' day-col-active' : ''}">${markCell(c, s.id, schoolDays[di].d)}</td>`).join('');
    return `<tr>
      <td class="no-col">${idx+1}</td>
      <td class="name-col">${s.name}</td>
      <td class="jk-col">${genderLabel(s.gender)}</td>
      <td class="induk-col">${s.id}</td>
      ${cells}
      <td class="total-col"><div class="tot-pills">
        <span class="pill h">H:${h}</span><span class="pill i">I:${i}</span><span class="pill s">S:${sk}</span><span class="pill a">A:${a}</span>
      </div></td>
    </tr>`;
  }).join('');

  document.getElementById('dataCount').textContent = rows.length + ' data';
  document.getElementById('siswaCount').textContent = rows.length + ' Siswa';
  document.getElementById('statHadir').textContent = totH;
  document.getElementById('statIzin').textContent = totI;
  document.getElementById('statSakit').textContent = totS;
  document.getElementById('statAlpha').textContent = totA;
  if(typeof renderRekapSIA === 'function') renderRekapSIA();
}

// ===== Rekap Sakit / Izin / Alpha (per bulan & per semester) =====
export const REKAP_BULAN_SEMESTER = {
  Ganjil: ['Juli','Agustus','September','Oktober','November','Desember'],
  Genap: ['Januari','Februari','Maret','April','Mei','Juni']
};

export function rekapTahunFor(semester, tahunAjaranMulai){
  return semester === 'Ganjil' ? tahunAjaranMulai : tahunAjaranMulai + 1;
}

export function initRekapSIA(){
  const taEl = document.getElementById('rekapTA');
  if(!taEl || taEl.options.length) return;
  const now = new Date();
  const mulai = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  let opts = '';
  for(let y = mulai - 1; y <= mulai + 1; y++){
    opts += `<option value="${y}"${y===mulai?' selected':''}>${y}/${y+1}</option>`;
  }
  taEl.innerHTML = opts;
  document.getElementById('rekapSemester').value = now.getMonth() >= 6 ? 'Ganjil' : 'Genap';
  fillRekapBulan(Object.keys(bulanFull)[now.getMonth()]);
}

export function fillRekapBulan(preferred){
  const sem = document.getElementById('rekapSemester').value;
  const list = REKAP_BULAN_SEMESTER[sem];
  const selEl = document.getElementById('rekapBulan');
  const pick = list.includes(preferred) ? preferred : (list.includes(selEl.value) ? selEl.value : list[0]);
  selEl.innerHTML = list.map(b => `<option${b===pick?' selected':''}>${b}</option>`).join('');
}

export function rekapSemesterChanged(){
  fillRekapBulan();
  renderRekapSIA();
}

export function hitungSIA(studentId, bulan, tahun){
  const att = currentAttendance();
  let S = 0, I = 0, A = 0;
  getSchoolDays(bulan, tahun).forEach(({d}) => {
    const st = att[attendanceKey(studentId, bulan, tahun, d)];
    if(st === 'S') S++; else if(st === 'I') I++; else if(st === 'A') A++;
  });
  return { S, I, A };
}

export function getRekapSIAData(){
  const rk = document.getElementById('rekapKelas');
  const idx = (rk && rk.value !== '') ? (parseInt(rk.value, 10) || 0) : appState.activeKelasIdx;
  const prev = appState.activeKelasIdx;
  appState.activeKelasIdx = idx;
  try{ return getRekapSIADataInner(); } finally { appState.activeKelasIdx = prev; }
}

export function getRekapSIADataInner(){
  initRekapSIA();
  const kelas = currentKelas();
  const mode = document.getElementById('rekapMode').value;
  const semester = document.getElementById('rekapSemester').value;
  const ta = parseInt(document.getElementById('rekapTA').value, 10);
  const tahunAjaran = `${ta}/${ta+1}`;
  const semLabel = semester === 'Ganjil' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  let periodeLabel, bulanList;
  if(mode === 'bulan'){
    const bulan = document.getElementById('rekapBulan').value;
    bulanList = [{ bulan, tahun: rekapTahunFor(semester, ta) }];
    periodeLabel = `Bulan ${bulan} ${bulanList[0].tahun}`;
  } else {
    bulanList = REKAP_BULAN_SEMESTER[semester].map(b => ({ bulan: b, tahun: rekapTahunFor(semester, ta) }));
    periodeLabel = `${semLabel} \u00b7 ${bulanList[0].bulan}\u2013${bulanList[bulanList.length-1].bulan} ${bulanList[0].tahun}`;
  }
  const list = currentStudents();
  const tot = { S:0, I:0, A:0 };
  const rows = list.map((st, idx) => {
    let S = 0, I = 0, A = 0;
    bulanList.forEach(({bulan, tahun}) => {
      const c = hitungSIA(st.id, bulan, tahun);
      S += c.S; I += c.I; A += c.A;
    });
    tot.S += S; tot.I += I; tot.A += A;
    return { no: idx+1, nama: st.name, jk: genderLabel(st.gender), nis: st.id, S, I, A, total: S+I+A };
  });
  return { kelas, mode, tahunAjaran, semLabel, periodeLabel, rows, tot: { ...tot, total: tot.S+tot.I+tot.A } };
}

export function renderRekapSIA(){
  const head = document.getElementById('rekapSIAHead');
  if(!head) return;
  const rkEl = document.getElementById('rekapKelas');
  if(rkEl && !rkEl.options.length) populateKelasSelects();
  const d = getRekapSIAData();
  document.getElementById('rekapBulanWrap').style.display = d.mode === 'bulan' ? '' : 'none';
  document.getElementById('rekapSIAInfo').textContent = `Kelas ${d.kelas} \u00b7 Tahun Ajaran ${d.tahunAjaran} \u00b7 ${d.periodeLabel}`;
  head.innerHTML = `<th class="no-col">No.</th><th class="name-col">Nama Siswa</th><th class="jk-col">JK</th><th class="induk-col">Nomor Induk</th>
    <th class="total-col">Sakit</th><th class="total-col">Izin</th><th class="total-col">Alpha</th><th class="total-col">Total</th>`;
  const cell = v => v === 0 ? '<span style="color:var(--ink-faint);">0</span>' : `<b>${v}</b>`;
  document.getElementById('rekapSIABody').innerHTML = d.rows.map(r => `<tr>
      <td class="no-col">${r.no}</td>
      <td class="name-col">${r.nama}</td>
      <td class="jk-col">${r.jk}</td>
      <td class="induk-col">${r.nis}</td>
      <td class="total-col" style="text-align:center;">${cell(r.S)}</td>
      <td class="total-col" style="text-align:center;">${cell(r.I)}</td>
      <td class="total-col" style="text-align:center;">${cell(r.A)}</td>
      <td class="total-col" style="text-align:center;">${cell(r.total)}</td>
    </tr>`).join('') + (d.rows.length ? `<tr style="font-weight:700;background:var(--board);">
      <td colspan="4" style="text-align:right;padding-right:12px;">Jumlah</td>
      <td style="text-align:center;">${d.tot.S}</td><td style="text-align:center;">${d.tot.I}</td>
      <td style="text-align:center;">${d.tot.A}</td><td style="text-align:center;">${d.tot.total}</td>
    </tr>` : '');
  document.getElementById('rekapSIACount').textContent = d.rows.length + ' siswa';
}

export function exportRekapSIAExcel(){
  if(!window.XLSX){ alert('Library Excel belum siap, coba lagi.'); return; }
  const d = getRekapSIAData();
  if(!d.rows.length){ alert('Tidak ada data untuk diekspor.'); return; }
  const data = [
    ['Rekap Sakit / Izin / Alpha'],
    [`Kelas ${d.kelas} \u00b7 Tahun Ajaran ${d.tahunAjaran} \u00b7 ${d.periodeLabel}`],
    [],
    ['No','Nama Siswa','JK','Nomor Induk','Sakit','Izin','Alpha','Total']
  ];
  d.rows.forEach(r => data.push([r.no, r.nama, r.jk, r.nis, r.S, r.I, r.A, r.total]));
  data.push(['','Jumlah','','', d.tot.S, d.tot.I, d.tot.A, d.tot.total]);
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [{wch:4},{wch:30},{wch:4},{wch:14},{wch:8},{wch:8},{wch:8},{wch:8}];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, d.mode === 'bulan' ? 'Per Bulan' : 'Per Semester');
  XLSX.writeFile(wb, `RekapSIA_${d.kelas.replace(/\s+/g,'_')}_${d.mode === 'bulan' ? d.periodeLabel.replace(/\s+/g,'_') : 'Semester_'+(d.semLabel.indexOf('1')>-1?'1':'2')+'_'+d.tahunAjaran.replace('/','-')}.xlsx`);
}

export function exportRekapSIAPDF(){
  if(!window.jspdf){ alert('Library PDF belum siap, coba lagi.'); return; }
  const d = getRekapSIAData();
  if(!d.rows.length){ alert('Tidak ada data untuk diekspor.'); return; }
  const doc = new window.jspdf.jsPDF({ orientation:'landscape', unit:'mm', format:'a4' });
  const W = 297, H = 210, mL = 10, mR = 10;
  const headerLabels = ['No','Nama Siswa','JK','Nomor Induk','Sakit','Izin','Alpha','Total'];
  const colWidths = [14, 105, 14, 44, 25, 25, 25, 25];   // total 277mm = selebar halaman (tanpa sisa kosong di kanan)
  const isGenap = d.semLabel.indexOf('Genap') > -1;
  const hc = isGenap ? [109,74,224] : [15,26,43];         // header: ungu untuk Genap, navy untuk Ganjil
  let y = 15;
  doc.setFont('helvetica','bold'); doc.setFontSize(13); doc.setTextColor(20,26,38);
  doc.text('Rekap Sakit / Izin / Alpha', mL, y);
  doc.setFont('helvetica','normal'); doc.setFontSize(9.5);
  y += 6; doc.text(`Kelas ${d.kelas} \u00b7 Tahun Ajaran ${d.tahunAjaran} \u00b7 ${d.periodeLabel}`, mL, y);
  y += 3; doc.setDrawColor(hc[0],hc[1],hc[2]); doc.setLineWidth(0.7); doc.line(mL, y, W - mR, y); doc.setLineWidth(0.2);
  y += 4;
  let rowH = 7;
  // Jika data sedikit, rapatkan baris supaya tabel + tanda tangan muat satu halaman (minimal 5.6 mm).
  const fitH = (H - 10 - y - 52) / (d.rows.length + 2);   // +2 = baris header + baris Jumlah
  if(fitH >= 5.6 && fitH < 7) rowH = fitH;
  let rowNo = 0;
  function headerRow(){
    let x = mL;
    headerLabels.forEach((t, i) => {
      doc.setFillColor(hc[0],hc[1],hc[2]); doc.setDrawColor(hc[0],hc[1],hc[2]);
      doc.rect(x, y, colWidths[i], rowH, 'FD');
      doc.setFont('helvetica','bold'); doc.setFontSize(8); doc.setTextColor(255,255,255);
      doc.text(t, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
      x += colWidths[i];
    });
    y += rowH;
  }
  function dataRow(vals, bold){
    let x = mL;
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(8); doc.setTextColor(20,26,38);
    doc.setDrawColor(222,227,235);
    const zebra = !bold && (rowNo++ % 2 === 1);
    const tint = bold ? (isGenap ? [241,236,255] : [232,238,247]) : [247,249,252];
    vals.forEach((v, i) => {
      if(zebra || bold){ doc.setFillColor(tint[0],tint[1],tint[2]); doc.rect(x, y, colWidths[i], rowH, 'FD'); }
      else doc.rect(x, y, colWidths[i], rowH, 'D');
      const t = String(v);
      if(i >= 4 && !bold && v > 0){ doc.setFont('helvetica','bold'); if(i === 6) doc.setTextColor(190,50,40); }
      if(i === 1) doc.text(t.length > 60 ? t.slice(0,59)+'\u2026' : t, x + 2, y + rowH/2 + 1.2);
      else doc.text(t, x + colWidths[i]/2, y + rowH/2 + 1.2, {align:'center'});
      doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setTextColor(20,26,38);
      x += colWidths[i];
    });
    y += rowH;
  }
  headerRow();
  const nRows = d.rows.length;
  d.rows.forEach((r, ri) => {
    const sisa = nRows - ri;                       // baris tersisa termasuk baris ini
    const butuhPindah = (y + rowH > H - 10) ||
      // hindari halaman terakhir yang hanya berisi tanda tangan: 3 baris terakhir + Jumlah + TTD dipindah bersama
      (sisa <= 3 && y + (sisa + 1) * rowH + 50 > H - 10 && ri > 0 && y > 40);
    if(butuhPindah){ doc.addPage('a4','landscape'); y = 15; headerRow(); }
    dataRow([r.no, r.nama, r.jk, r.nis, r.S, r.I, r.A, r.total], false);
  });
  if(y + rowH > H - 10){ doc.addPage('a4','landscape'); y = 15; }
  dataRow(['','Jumlah','','', d.tot.S, d.tot.I, d.tot.A, d.tot.total], true);
  y = drawTtdWaliKelas(doc, y, W, mR);
  const tp = doc.internal.getNumberOfPages();
  for(let p = 1; p <= tp; p++){
    doc.setPage(p); doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(140,148,160);
    doc.text(`Halaman ${p} dari ${tp}`, W/2, H - 5, {align:'center'});
  }
  doc.save(`RekapSIA_${d.kelas.replace(/\s+/g,'_')}_${d.mode === 'bulan' ? d.periodeLabel.replace(/\s+/g,'_') : 'Semester_'+(d.semLabel.indexOf('1')>-1?'1':'2')+'_'+d.tahunAjaran.replace('/','-')}.pdf`);
}

export function getKehadiranExportData(){
  const mapelFilter = document.getElementById('fMapel').value;
  const statusFilter = document.getElementById('fStatus').value;
  const search = document.getElementById('searchName').value.trim().toLowerCase();
  const bulan = document.getElementById('fBulan').value;
  const tahun = parseInt(document.getElementById('fTahun').value, 10);
  const schoolDays = getSchoolDays(bulan, tahun);
  const attendance = buildAttendance(schoolDays, bulan, tahun);
  const rows = attendance.filter(s => {
    if(mapelFilter !== 'all' && s.mapel !== mapelFilter) return false;
    if(search && !s.name.toLowerCase().includes(search)) return false;
    if(statusFilter !== 'all' && !s.days.includes(statusFilter)) return false;
    return true;
  });
  return { rows, schoolDays, bulan, tahun };
}

export function exportKehadiranPDF(){
  if(!window.jspdf){ alert('Library PDF belum siap, coba lagi.'); return; }
  const { rows, schoolDays, bulan, tahun } = getKehadiranExportData();
  if(!rows.length){ alert('Tidak ada data untuk diekspor.'); return; }
  const jsPDF = window.jspdf.jsPDF;
  const doc = new jsPDF({ orientation:'landscape', unit:'mm', format:'a4' });

  const W = 297, H = 210, mL = 8, mR = 8;
  const usableW = W - mL - mR;
  let y = 14;
  doc.setFont('helvetica','bold'); doc.setFontSize(13); doc.setTextColor(20,26,38);
  doc.text('Rekap Kehadiran Siswa', mL, y);
  doc.setFont('helvetica','normal'); doc.setFontSize(9.5);
  y += 6;
  doc.text(`Kelas ${currentKelas()} \u00b7 Bulan ${bulan} ${tahun}`, mL, y);
  y += 8;

  const noColW = 8, nameColW = 42, jkColW = 8, indukColW = 22, totalColW = 26;
  const dayCount = schoolDays.length;
  const dayColW = Math.max(5.2, (usableW - noColW - nameColW - jkColW - indukColW - totalColW) / dayCount);

  const colX0 = mL, colX1 = colX0+noColW, colX2 = colX1+nameColW, colX3 = colX2+jkColW, colX4 = colX3+indukColW;
  const dayColX = [];
  let dx = colX4;
  schoolDays.forEach(()=>{ dayColX.push(dx); dx += dayColW; });
  const colXTotal = dx;

  function drawHeader(yy){
    doc.setFillColor(30,41,59); doc.setTextColor(255,255,255);
    doc.setFont('helvetica','bold'); doc.setFontSize(7);
    doc.rect(mL, yy, usableW, 7, 'F');
    doc.text('No', colX0+1, yy+4.7);
    doc.text('Nama', colX1+1, yy+4.7);
    doc.text('JK', colX2+1, yy+4.7);
    doc.text('Induk', colX3+1, yy+4.7);
    schoolDays.forEach((sd, i)=>{
      doc.text(String(sd.d), dayColX[i]+dayColW/2, yy+4.7, {align:'center'});
    });
    doc.text('Total', colXTotal+1, yy+4.7);
    doc.setTextColor(20,26,38);
    return yy+7;
  }

  y = drawHeader(y);
  doc.setFont('helvetica','normal'); doc.setFontSize(6.8);

  rows.forEach((s, idx) => {
    if(y + 6 > H - 12){
      doc.addPage('a4','landscape');
      y = 14;
      y = drawHeader(y);
      doc.setFont('helvetica','normal'); doc.setFontSize(6.8);
    }
    const rowH = 6;
    if(idx % 2 === 1){ doc.setFillColor(245,247,250); doc.rect(mL, y, usableW, rowH, 'F'); }
    doc.setTextColor(20,26,38);
    doc.text(String(idx+1), colX0+1, y+4);
    const nm = s.name.length>30 ? s.name.slice(0,29)+'\u2026' : s.name;
    doc.text(nm, colX1+1, y+4);
    doc.text(genderLabel(s.gender), colX2+1, y+4);
    doc.text(String(s.id), colX3+1, y+4);
    schoolDays.forEach((sd, i)=>{
      doc.text(s.days[i], dayColX[i]+dayColW/2, y+4, {align:'center'});
    });
    const h = s.days.filter(c=>c==="H").length;
    const it = s.days.filter(c=>c==="I").length;
    const sk = s.days.filter(c=>c==="S").length;
    const a = s.days.filter(c=>c==="A").length;
    doc.setFontSize(6);
    doc.text(`H:${h} I:${it} S:${sk} A:${a}`, colXTotal+1, y+4);
    doc.setFontSize(6.8);
    y += rowH;
  });

  doc.save(`Kehadiran_${currentKelas()}_${bulan}${tahun}.pdf`);
}

export function exportKehadiranExcel(){
  if(!window.XLSX){ alert('Library Excel belum siap, coba lagi.'); return; }
  const { rows, schoolDays, bulan, tahun } = getKehadiranExportData();
  if(!rows.length){ alert('Tidak ada data untuk diekspor.'); return; }

  const header = ['No','Nama Siswa','JK','Nomor Induk', ...schoolDays.map(sd=>sd.d), 'Hadir','Izin','Sakit','Alpha'];
  const data = [header];
  rows.forEach((s, idx) => {
    const h = s.days.filter(c=>c==="H").length;
    const it = s.days.filter(c=>c==="I").length;
    const sk = s.days.filter(c=>c==="S").length;
    const a = s.days.filter(c=>c==="A").length;
    data.push([idx+1, s.name, genderLabel(s.gender), s.id, ...s.days, h, it, sk, a]);
  });

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [{wch:4},{wch:28},{wch:4},{wch:14}, ...schoolDays.map(()=>({wch:4})), {wch:6},{wch:6},{wch:6},{wch:6}];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Kehadiran');
  XLSX.writeFile(wb, `Kehadiran_${currentKelas()}_${bulan}${tahun}.xlsx`);
}

// ===== Ambil Absen Harian modal =====
export const absenModalOverlay = document.getElementById('absenModalOverlay');

export const absenModalTanggal = document.getElementById('absenModalTanggal');

export function openAbsenModal(){
  const bulan = document.getElementById('fBulan').value;
  const tahun = parseInt(document.getElementById('fTahun').value, 10);
  const days = getSchoolDays(bulan, tahun);

  absenModalTanggal.innerHTML = days.map(({d, dow}) =>
    `<option value="${d}">${d} ${bulan} ${tahun} (${dowNames[dow]})</option>`
  ).join('');

  appState.absenModalState = {};
  renderAbsenModalList();
  absenModalOverlay.classList.add('open');
}

export function closeAbsenModal(){
  absenModalOverlay.classList.remove('open');
}

export function renderAbsenModalList(){
  const wrap = document.getElementById('absenModalList');
  const bulan = document.getElementById('fBulan').value;
  const tahun = parseInt(document.getElementById('fTahun').value, 10);
  const day = parseInt(absenModalTanggal.value, 10);

  wrap.innerHTML = students.map(s => {
    if(!(s.id in appState.absenModalState)) appState.absenModalState[s.id] = getStatus(s.id, bulan, tahun, day);
    const current = appState.absenModalState[s.id];
    const btn = (val, label) => `<button type="button" class="qs-btn${current===val?' active '+val.toLowerCase():''}" data-val="${val}">${label}</button>`;
    return `<div class="qs-row" data-student="${s.id}">
      <div class="qs-name">${s.name}</div>
      <div class="quick-status">
        ${btn('H','H')}${btn('I','I')}${btn('S','S')}${btn('A','A')}
      </div>
    </div>`;
  }).join('');

  wrap.querySelectorAll('.qs-row').forEach(row => {
    const studentId = row.dataset.student;
    row.querySelectorAll('.qs-btn').forEach(b => {
      b.addEventListener('click', () => {
        const val = b.dataset.val;
        appState.absenModalState[studentId] = appState.absenModalState[studentId] === val ? '-' : val;
        renderAbsenModalList();
      });
    });
  });
}

absenModalTanggal.addEventListener('change', () => {
  appState.absenModalState = {};
  renderAbsenModalList();
});

document.getElementById('absenModalClose').addEventListener('click', closeAbsenModal);

document.getElementById('absenModalCancel').addEventListener('click', closeAbsenModal);

absenModalOverlay.addEventListener('click', (e) => { if(e.target === absenModalOverlay) closeAbsenModal(); });

document.getElementById('absenModalSave').addEventListener('click', () => {
  const bulan = document.getElementById('fBulan').value;
  const tahun = parseInt(document.getElementById('fTahun').value, 10);
  const day = parseInt(absenModalTanggal.value, 10);

  Object.keys(appState.absenModalState).forEach(studentId => {
    setStatus(studentId, bulan, tahun, day, appState.absenModalState[studentId]);
  });

  closeAbsenModal();
  renderTable();
  if (typeof jwAutoFillAbsensi === 'function') jwAutoFillAbsensi();
});

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  cycleOrder, REKAP_BULAN_SEMESTER, absenModalOverlay, absenModalTanggal
});
