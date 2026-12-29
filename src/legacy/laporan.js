// File: 02-versi-react-src/src/legacy/laporan.js
// Halaman Laporan: ringkasan per siswa, grafik mini, ekspor PDF.

import { appState, attendanceKey, nilaiKey, nilaiSumatifByKelas } from './state.js';
import { getEffectiveSchoolDays, getSchoolDays } from './utils.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  renderLaporan, exportLaporanSiswaPDF, sparkAttendanceHeatmap, sparkNilaiBars
});

export function renderLaporan(){
  const bulanSel = document.getElementById('lapBulan');
  const tahunSel = document.getElementById('lapTahun');
  const bulan = bulanSel.value;
  const tahun = parseInt(tahunSel.value, 10);
  document.getElementById('labelLaporanBulan').textContent = bulan;
  document.getElementById('labelLaporanTahun').textContent = tahun;

  const schoolDays = getSchoolDays(bulan, tahun);
  const effDays = getEffectiveSchoolDays(schoolDays, bulan, tahun);
  const data = appState.kelasList.map(k => {
    const list = appState.studentsByKelas[k] || [];
    const att = appState.attendanceByKelas[k] || {};
    let h=0, i=0, s=0, a=0;
    list.forEach(stu => {
      effDays.forEach(({d}) => {
        const raw = att[attendanceKey(stu.id, bulan, tahun, d)] || '-';
        const st = raw === '-' ? 'H' : raw;
        if(st==='H') h++; else if(st==='I') i++; else if(st==='S') s++; else if(st==='A') a++;
      });
    });
    const total = h+i+s+a;
    const pct = total > 0 ? Math.round((h/total)*100) : 0;
    return {kelas:k, h, i, s, a, total, pct};
  });

  document.getElementById('lapCount').textContent = appState.kelasList.length + ' kelas';

  // ==== Table ====
  document.getElementById('lapTableBody').innerHTML = data.map(row => `<tr>
      <td class="name-col">${row.kelas}</td>
      <td style="text-align:center;"><span class="pill h">${row.h}</span></td>
      <td style="text-align:center;"><span class="pill i">${row.i}</span></td>
      <td style="text-align:center;"><span class="pill s">${row.s}</span></td>
      <td style="text-align:center;"><span class="pill a">${row.a}</span></td>
      <td style="text-align:center;font-weight:600;">${row.pct}%</td>
    </tr>`).join('');

  // ==== Chart (donut per kelas, gaya donut+legend) ====
  const wrap = document.getElementById('lapChartWrap');
  const colors = {h:'var(--green)', i:'var(--amber)', s:'var(--blue)', a:'var(--red)'};
  const labels = {h:'Hadir', i:'Izin', s:'Sakit', a:'Alpha'};
  const rOuter = 45, rInner = 30, cx = 50, cy = 50;

  function polar(r, angle){ return [cx + r*Math.cos(angle), cy + r*Math.sin(angle)]; }
  function ringSlice(startAngle, endAngle){
    const [x1,y1] = polar(rOuter, startAngle);
    const [x2,y2] = polar(rOuter, endAngle);
    const [x3,y3] = polar(rInner, endAngle);
    const [x4,y4] = polar(rInner, startAngle);
    const large = (endAngle - startAngle) > Math.PI ? 1 : 0;
    return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${large} 0 ${x4} ${y4} Z`;
  }

  wrap.innerHTML = data.map(row => {
    let arcs = '';
    if(row.total === 0){
      arcs = `<circle cx="${cx}" cy="${cy}" r="${(rOuter+rInner)/2}" fill="none" stroke="var(--line-soft)" stroke-width="${rOuter-rInner}"/>`;
    } else {
      const segs = [['h',row.h],['i',row.i],['s',row.s],['a',row.a]].filter(([,v]) => v > 0);
      if(segs.length === 1){
        arcs = `<circle cx="${cx}" cy="${cy}" r="${(rOuter+rInner)/2}" fill="none" stroke="${colors[segs[0][0]]}" stroke-width="${rOuter-rInner}"/>`;
      } else {
        let angle = -Math.PI/2;
        segs.forEach(([key, val]) => {
          const sweep = (val/row.total) * Math.PI*2;
          arcs += `<path d="${ringSlice(angle, angle+sweep)}" fill="${colors[key]}"/>`;
          angle += sweep;
        });
      }
    }
    const legend = ['h','i','s','a'].map(key => `
        <div style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--ink-soft);">
          <span style="width:10px;height:10px;border-radius:3px;background:${colors[key]};display:inline-block;flex-shrink:0;"></span>
          <span style="flex:1;">${labels[key]}</span>
          <span style="font-weight:600;color:var(--ink);font-family:'JetBrains Mono',ui-monospace,'Cascadia Code','Roboto Mono',monospace;">${row[key]}</span>
        </div>`).join('');
    return `
      <div style="display:flex;align-items:center;gap:22px;padding:10px 0;border-bottom:1px solid var(--line-soft);">
        <svg width="100" height="100" viewBox="0 0 100 100" style="flex-shrink:0;overflow:visible;">
          ${arcs}
          <text x="${cx}" y="${cy+4}" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--ink)" font-family="Space Grotesk,sans-serif">${row.kelas}</text>
        </svg>
        <div style="display:flex;flex-direction:column;gap:6px;min-width:150px;">${legend}</div>
        <div style="margin-left:auto;text-align:right;">
          <div style="font-size:20px;font-weight:700;color:var(--ink);">${row.pct}%</div>
          <div style="font-size:11px;color:var(--ink-faint);">kehadiran</div>
        </div>
      </div>`;
  }).join('');

  // ==== Detail Kehadiran & Nilai per Siswa (dengan grafik mini otomatis) ====
  const semLbl = document.getElementById('lapSemesterLabel');
  if(semLbl) semLbl.textContent = 'Semester ' + appState.semesterAktif;

  const kelasFilterEl = document.getElementById('lapSiswaKelas');
  if(kelasFilterEl){
    const curKelasFilter = kelasFilterEl.value;
    kelasFilterEl.innerHTML = '<option value="all">Semua Kelas</option>' +
      appState.kelasList.map(k => `<option value="${k}"${k===curKelasFilter?' selected':''}>${k}</option>`).join('');
    if(curKelasFilter !== 'all' && !appState.kelasList.includes(curKelasFilter)) kelasFilterEl.value = 'all';
  }
  const kelasFilter = kelasFilterEl ? kelasFilterEl.value : 'all';

  const searchInput = document.getElementById('lapSiswaSearch');
  const searchTerm = ((searchInput && searchInput.value) || '').trim().toLowerCase();

  let studentRows = [];
  appState.kelasList.forEach(k => {
    if(kelasFilter !== 'all' && k !== kelasFilter) return;
    const list = appState.studentsByKelas[k] || [];
    const att = appState.attendanceByKelas[k] || {};
    const nilaiStore = (nilaiSumatifByKelas[k] && nilaiSumatifByKelas[k][appState.semesterAktif]) || {};
    list.forEach(stu => {
      let h=0, i=0, s=0, a=0;
      const seq = schoolDays.map(({d}) => {
        const raw = att[attendanceKey(stu.id, bulan, tahun, d)] || '-';
        const st = raw === '-' ? 'H' : raw;
        if(st==='H') h++; else if(st==='I') i++; else if(st==='S') s++; else if(st==='A') a++;
        return raw;
      });
      const total = h+i+s+a;
      const pct = total > 0 ? Math.round((h/total)*100) : 0;

      const scores = {};
      let sum = 0, count = 0, lastM = appState.sumatifModulDari - 1;
      for(let m=appState.sumatifModulDari; m<=appState.sumatifModulSampai; m++){
        const v = nilaiStore[nilaiKey(stu.id, m)];
        if(v !== undefined){ scores[m] = v; sum += v; count++; lastM = m; }
      }
      // Pembagi = modul terakhir yang terisi (modul kosong sebelum itu dihitung 0)
      const avgNilai = count > 0 ? Math.round(sum/(lastM - appState.sumatifModulDari + 1)) : null;

      studentRows.push({kelas:k, stu, h, i, s, a, total, pct, seq, scores, avgNilai});
    });
  });

  if(searchTerm){
    studentRows = studentRows.filter(r => r.stu.name.toLowerCase().includes(searchTerm));
  }
  studentRows.sort((x,y) => x.kelas.localeCompare(y.kelas) || x.stu.name.localeCompare(y.stu.name));

  const siswaCountEl = document.getElementById('lapSiswaCount');
  if(siswaCountEl) siswaCountEl.textContent = studentRows.length + ' Siswa';

  const siswaBody = document.getElementById('lapSiswaTableBody');
  if(siswaBody){
    siswaBody.innerHTML = studentRows.length === 0
      ? `<tr><td colspan="10" style="text-align:center;padding:26px;color:var(--ink-faint);">Belum ada data siswa untuk periode ini.</td></tr>`
      : studentRows.map(r => `<tr>
          <td class="name-col">${r.stu.name}</td>
          <td>${r.kelas}</td>
          <td><span class="pill h">${r.h}</span></td>
          <td><span class="pill i">${r.i}</span></td>
          <td><span class="pill s">${r.s}</span></td>
          <td><span class="pill a">${r.a}</span></td>
          <td style="font-weight:700;">${r.total > 0 ? r.pct + '%' : '-'}</td>
          <td>${sparkAttendanceHeatmap(r.seq)}</td>
          <td style="font-weight:700;">${r.avgNilai !== null ? r.avgNilai : '-'}</td>
          <td>${sparkNilaiBars(r.scores, appState.MODUL_COUNT)}</td>
        </tr>`).join('');
  }

  appState.lapSiswaExportCache = {
    rows: studentRows, bulan, tahun,
    kelasLabel: (kelasFilter !== 'all') ? kelasFilter : 'Semua Kelas',
    semester: appState.semesterAktif
  };
}

export function exportLaporanSiswaPDF(){
  if(!window.jspdf){ alert('Library PDF belum siap, coba lagi.'); return; }
  const { rows, bulan, tahun, kelasLabel, semester } = appState.lapSiswaExportCache;
  if(!rows.length){ alert('Tidak ada data untuk diekspor.'); return; }

  const jsPDF = window.jspdf.jsPDF;
  const doc = new jsPDF({ orientation:'landscape', unit:'mm', format:'a4' });
  const W = 297, H = 210, mL = 8, mR = 8;
  const usableW = W - mL - mR;
  let y = 14;

  doc.setFont('helvetica','bold'); doc.setFontSize(13); doc.setTextColor(20,26,38);
  doc.text('Laporan Kehadiran & Nilai per Siswa', mL, y);
  doc.setFont('helvetica','normal'); doc.setFontSize(9.5);
  y += 6;
  doc.text(`${kelasLabel} \u00b7 Bulan ${bulan} ${tahun} \u00b7 Semester ${semester}`, mL, y);
  y += 8;

  const noColW = 9, nameColW = 55, kelasColW = 24, statColW = 12, pctColW = 22, nilaiColW = 22;
  const colX0 = mL, colX1 = colX0+noColW, colX2 = colX1+nameColW, colX3 = colX2+kelasColW;
  const colX4 = colX3+statColW, colX5 = colX4+statColW, colX6 = colX5+statColW, colX7 = colX6+statColW;
  const colX8 = colX7+pctColW;

  function drawHeader(yy){
    doc.setFillColor(30,41,59); doc.setTextColor(255,255,255);
    doc.setFont('helvetica','bold'); doc.setFontSize(8);
    doc.rect(mL, yy, usableW, 7, 'F');
    doc.text('No', colX0+1.5, yy+4.7);
    doc.text('Nama Siswa', colX1+1.5, yy+4.7);
    doc.text('Kelas', colX2+1.5, yy+4.7);
    doc.text('H', colX3+statColW/2, yy+4.7, {align:'center'});
    doc.text('I', colX4+statColW/2, yy+4.7, {align:'center'});
    doc.text('S', colX5+statColW/2, yy+4.7, {align:'center'});
    doc.text('A', colX6+statColW/2, yy+4.7, {align:'center'});
    doc.text('% Hadir', colX7+pctColW/2, yy+4.7, {align:'center'});
    doc.text('Rata Nilai', colX8+nilaiColW/2, yy+4.7, {align:'center'});
    doc.setTextColor(20,26,38);
    return yy+7;
  }

  y = drawHeader(y);
  doc.setFont('helvetica','normal'); doc.setFontSize(8);

  rows.forEach((r, idx) => {
    if(y + 6.5 > H - 12){
      doc.addPage('a4','landscape');
      y = 14;
      y = drawHeader(y);
      doc.setFont('helvetica','normal'); doc.setFontSize(8);
    }
    const rowH = 6.5;
    if(idx % 2 === 1){ doc.setFillColor(245,247,250); doc.rect(mL, y, usableW, rowH, 'F'); }
    doc.setTextColor(20,26,38);
    doc.text(String(idx+1), colX0+1.5, y+4.3);
    const nm = r.stu.name.length>36 ? r.stu.name.slice(0,35)+'\u2026' : r.stu.name;
    doc.text(nm, colX1+1.5, y+4.3);
    doc.text(r.kelas, colX2+1.5, y+4.3);
    doc.text(String(r.h), colX3+statColW/2, y+4.3, {align:'center'});
    doc.text(String(r.i), colX4+statColW/2, y+4.3, {align:'center'});
    doc.text(String(r.s), colX5+statColW/2, y+4.3, {align:'center'});
    doc.text(String(r.a), colX6+statColW/2, y+4.3, {align:'center'});
    doc.text(r.total>0 ? r.pct+'%' : '-', colX7+pctColW/2, y+4.3, {align:'center'});
    doc.text(r.avgNilai !== null ? String(r.avgNilai) : '-', colX8+nilaiColW/2, y+4.3, {align:'center'});
    y += rowH;
  });

  const safeKelas = kelasLabel.replace(/[^a-zA-Z0-9]/g,'_');
  doc.save(`Laporan_Siswa_${safeKelas}_${bulan}${tahun}.pdf`);
}

// ==== Grafik mini: heatmap kehadiran harian (per siswa) ====
export function sparkAttendanceHeatmap(seq){
  const sq = 5, gap = 1.4;
  const n = seq.length;
  const w = n > 0 ? n*(sq+gap) - gap : sq;
  const h = sq;
  const colorMap = {H:'var(--green)', I:'var(--amber)', S:'var(--blue)', A:'var(--red)'};
  let rects = '';
  seq.forEach((st, idx) => {
    const fill = colorMap[st] || 'var(--line-soft)';
    const x = idx*(sq+gap);
    rects += `<rect x="${x.toFixed(1)}" y="0" width="${sq}" height="${sq}" rx="1" fill="${fill}"></rect>`;
  });
  const vw = Math.max(w, sq);
  return `<div style="display:flex;justify-content:center;"><svg width="${vw.toFixed(1)}" height="${h}" viewBox="0 0 ${vw.toFixed(1)} ${h}" style="display:block;" title="Tren kehadiran harian">${rects}</svg></div>`;
}

// ==== Grafik mini: tren nilai per modul (per siswa) ====
export function sparkNilaiBars(scores, modulCount){
  const bw = 3, gap = 1.3, maxH = 22;
  const count = Math.max(modulCount || 0, 1);
  const w = count*(bw+gap) - gap;
  let bars = '';
  for(let m=1; m<=count; m++){
    const v = scores[m];
    const x = (m-1)*(bw+gap);
    if(v === undefined){
      bars += `<rect x="${x.toFixed(1)}" y="${maxH-2}" width="${bw}" height="2" rx="1" fill="var(--line-soft)"></rect>`;
    } else {
      const bh = Math.max(2, Math.round((Math.min(v,100)/100)*maxH));
      const color = v >= 85 ? 'var(--green)' : v >= 75 ? 'var(--cyan)' : v >= 60 ? 'var(--amber)' : 'var(--red)';
      bars += `<rect x="${x.toFixed(1)}" y="${(maxH-bh).toFixed(1)}" width="${bw}" height="${bh}" rx="1" fill="${color}"></rect>`;
    }
  }
  const vw = Math.max(w, bw);
  return `<div style="display:flex;justify-content:center;"><svg width="${vw.toFixed(1)}" height="${maxH}" viewBox="0 0 ${vw.toFixed(1)} ${maxH}" style="display:block;" title="Tren nilai per modul">${bars}</svg></div>`;
}
