// File: 02-versi-react-src/src/legacy/dashboard.js
// Halaman Dashboard: sapaan suara, jadwal hari ini, statistik, korelasi, peta jalan pembelajaran.

import {
  appState, attendanceKey, currentKelas, nilaiFormatifByKelas, nilaiKey,
  nilaiSumatifByKelas, ptsPasByKelas
} from './state.js';
import {
  bulanFull, dowFull, fmtTglSingkat, getEffectiveSchoolDays, getSchoolDays, guruName,
  pearsonR
} from './utils.js';
import { renderJadwal } from './jadwal.js';
import { sintaksAktifState, sintaksModelData } from './sintaks.js';
import {
  computeMingguSekarang, computeProsemWeeks, getProsemConfig, getProsemJadwal, ketKalender,
  prosemItemMatchesKelas, prosemKelasOptionsHtml
} from './perencanaan.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  isDashVoiceEnabled, updateDashVoiceIcon, toggleDashVoice, speakDashGreeting,
  dashVoiceArmGestureRetry, startWelcomeVoice, speakDashGreetingTTS, updateDashClock,
  isJamSekarangDalamRentang, getSintaksAktifList, sesiHariIni, renderMengajar,
  updateSintaksReminderBanner, studentSumatifAvg, studentAttendancePct, studentPtsPasAvg,
  studentPtsPasValue, computeKorelasiPerKelas, renderDashKorelasi, renderDashboard,
  populateDashRoadmapSelects, onDashRoadmapFilterChange, renderDashRoadmap
});

// ===== Suara sistem (robot/AI generik, bukan suara karakter berhak cipta) =====
export function isDashVoiceEnabled(){
  return localStorage.getItem('dashVoiceEnabled') !== 'off';
}

export function updateDashVoiceIcon(){
  const btn = document.getElementById('dashVoiceToggle');
  if(!btn) return;
  const on = isDashVoiceEnabled();
  btn.style.opacity = on ? '1' : '.5';
  btn.title = on ? 'Suara sistem aktif (klik untuk matikan)' : 'Suara sistem nonaktif (klik untuk aktifkan)';
}

export function toggleDashVoice(){
  const on = isDashVoiceEnabled();
  localStorage.setItem('dashVoiceEnabled', on ? 'off' : 'on');
  updateDashVoiceIcon();
  if(!on){
    speakDashGreeting(document.getElementById('dashGreet') ? document.getElementById('dashGreet').textContent : '', true);
  } else if(window.speechSynthesis){
    window.speechSynthesis.cancel();
    const audioEl = document.getElementById('dashVoiceClip');
    if(audioEl){ audioEl.pause(); audioEl.currentTime = 0; }
  }
}

export function speakDashGreeting(text, force){
  if(!isDashVoiceEnabled()) return;
  if(!force && appState.dashVoiceHasPlayedThisSession) return; // hanya diucapkan sekali di awal
  appState.dashVoiceHasPlayedThisSession = true;
  const audioEl = document.getElementById('dashVoiceClip');
  if(audioEl && !appState.dashVoiceClipFailed){
    try{
      audioEl.currentTime = 0;
      // Tidak di-await: halaman tetap langsung bisa dipakai, suara jalan di latar belakang
      const p = audioEl.play();
      if(p && typeof p.catch === 'function'){
        p.catch(function(){
          // Autoplay diblokir browser: coba lagi pada interaksi pertama pengguna
          // (klik/ketuk/tombol), tanpa menghalangi apa pun.
          dashVoiceArmGestureRetry(text);
        });
      }
      return;
    }catch(e){ /* lanjut ke TTS di bawah */ }
  }
  speakDashGreetingTTS(text);
}

export function dashVoiceArmGestureRetry(text){
  if(appState.dashVoiceGestureArmed) return;
  appState.dashVoiceGestureArmed = true;
  const evs = ['pointerdown','keydown','touchstart'];
  const retry = function(){
    evs.forEach(function(ev){ document.removeEventListener(ev, retry, true); });
    appState.dashVoiceGestureArmed = false;
    if(!isDashVoiceEnabled()) return;
    const a = document.getElementById('dashVoiceClip');
    if(a && !appState.dashVoiceClipFailed){
      a.currentTime = 0;
      const p = a.play();
      if(p && typeof p.catch === 'function') p.catch(function(){ speakDashGreetingTTS(text); });
    } else {
      speakDashGreetingTTS(text);
    }
  };
  evs.forEach(function(ev){ document.addEventListener(ev, retry, true); });
}

// Suara sambutan dimulai SEGERA saat aplikasi tampil, tanpa menunggu data Supabase
// dimuat dan tanpa menunggu suara selesai diputar.
export function startWelcomeVoice(){
  try{
    const jam = new Date().getHours();
    const sapaan = jam < 11 ? 'Selamat Pagi' : jam < 15 ? 'Selamat Siang' : jam < 18 ? 'Selamat Sore' : 'Selamat Malam';
    const firstName = (guruName || '').trim().split(' ')[0] || 'Bapak/Ibu Guru';
    speakDashGreeting(`${sapaan}, ${firstName}. Semua sistem telah diperiksa dan siap digunakan. Aku siap membantumu.`);
  }catch(e){}
}

(function initDashVoiceClip(){
  const audioEl = document.getElementById('dashVoiceClip');
  if(audioEl){
    audioEl.addEventListener('error', function(){ appState.dashVoiceClipFailed = true; });
  }
})();

export function speakDashGreetingTTS(text){
  if(!text || !('speechSynthesis' in window)) return;
  if(!isDashVoiceEnabled()) return;
  try{
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.pitch = 0.35;   // suara berat/dalam ala robot
    utter.rate = 0.88;    // sedikit lebih lambat, terkesan tegas
    utter.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('id'));
    if(idVoice) utter.voice = idVoice;
    window.speechSynthesis.speak(utter);
  }catch(e){ /* speech synthesis tidak tersedia, abaikan */ }
}

export function updateDashClock(){
  const clockEl = document.getElementById('dashClock');
  if(!clockEl) return;
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  updateSintaksReminderBanner();
}

setInterval(updateDashClock, 1000);

export function isJamSekarangDalamRentang(mulai, selesai){
  if(!mulai || !selesai) return false;
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const toMin = t => {
    const parts = String(t).split(':');
    return (Number(parts[0]) || 0) * 60 + (Number(parts[1]) || 0);
  };
  const mulaiMin = toMin(mulai);
  const selesaiMin = toMin(selesai);
  // jam selesai lebih awal dari jam mulai dianggap salah isi, bukan lewat tengah malam
  return selesaiMin > mulaiMin && nowMin >= mulaiMin && nowMin < selesaiMin;
}

export function getSintaksAktifList(){
  const list = [];
  const todayName = dowFull[new Date().getDay()];
  Object.keys(sintaksAktifState).forEach(modelIdxStr => {
    const modelIdx = Number(modelIdxStr);
    const model = sintaksModelData[modelIdx];
    if(!model) return;
    const kelasState = sintaksAktifState[modelIdx];
    Object.keys(kelasState).forEach(kelas => {
      const hariState = kelasState[kelas];
      Object.keys(hariState).forEach(hKey => {
        // hKey kosong = jadwal umum (selalu berlaku); hKey terisi = hanya berlaku di hari itu
        if(hKey && hKey !== todayName) return;
        const state = hariState[hKey];
        Object.keys(state).forEach(stepIdxStr => {
          const stepIdx = Number(stepIdxStr);
          const step = state[stepIdx];
          if(step && step.aktif && isJamSekarangDalamRentang(step.mulai, step.selesai)){
            list.push({
              modelIdx, stepIdx, kelas,
              modelNama: model.nama,
              hari: hKey || '',
              langkahText: model.langkah[stepIdx],
              jamMulai: step.mulai || '',
              jamSelesai: step.selesai || ''
            });
          }
        });
      });
    });
  });
  return list;
}

// ===== Status mengajar (dari Jadwal) =====
export function sesiHariIni(){
  const now = new Date(), menit = now.getHours() * 60 + now.getMinutes(), hari = dowFull[now.getDay()];
  return (typeof appState.jadwalList !== 'undefined' ? appState.jadwalList : []).filter(j => j.hari === hari).map(j => {
    const t = String(j.jam || '').match(/(\d{1,2})[.:](\d{2})\D+(\d{1,2})[.:](\d{2})/);
    const mulai = t ? t[1] * 60 + +t[2] : null, selesai = t ? t[3] * 60 + +t[4] : null;
    const status = !t ? '' : menit < mulai ? 'nanti' : menit < selesai ? 'berlangsung' : 'selesai';
    return { j, mulai, selesai, menit, status };
  }).sort((a, b) => (a.mulai === null ? 9999 : a.mulai) - (b.mulai === null ? 9999 : b.mulai));
}

export function renderMengajar(){
  const el = document.getElementById('dashReminder');
  if(!el) return;
  const list = sesiHariIni(), hari = dowFull[new Date().getDay()];
  const aman = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const mapel = c => { const m = appState.mapelList.find(x => x.code === c); return m ? m.label : c; };
  const lama = m => m >= 60 ? Math.floor(m / 60) + ' jam ' + (m % 60 ? (m % 60) + ' menit' : '') : m + ' menit';
  const kini = list.find(x => x.status === 'berlangsung'), next = list.find(x => x.status === 'nanti');
  let warna = '#f8fafc', ikon = '🗓️', judul = 'Tidak ada jadwal mengajar hari ini', ket = hari, bar = '';
  if(kini){
    warna = '#4ade80'; ikon = '👨‍🏫'; judul = 'Sedang mengajar ' + aman(kini.j.kelas); ket = 'Selesai ' + lama(kini.selesai - kini.menit) + ' lagi';
    bar = `<div style="height:6px;border-radius:6px;background:rgba(255,255,255,.18);margin-top:10px;"><div style="height:6px;border-radius:6px;background:${warna};width:${Math.round((kini.menit - kini.mulai) / (kini.selesai - kini.mulai) * 100)}%;"></div></div>`;
  } else if(next){
    warna = '#fbbf24'; ikon = '⏳'; judul = 'Belum mengajar'; ket = aman(next.j.kelas) + ' dimulai ' + lama(next.mulai - next.menit) + ' lagi';
  } else if(list.length){
    const tanpaJam = list.some(x => !x.status);
    warna = '#7dd3d8'; ikon = tanpaJam ? '🔔' : '✅'; judul = tanpaJam ? 'Jadwal hari ini' : 'Mengajar hari ini selesai'; ket = list.length + ' sesi';
  }
  const label = { berlangsung: ['Berlangsung', '#4ade80'], nanti: ['Akan datang', '#fbbf24'], selesai: ['Selesai', '#94a3b8'] };
  const kartu = list.map(x => { const l = label[x.status] || ['', '#7dd3d8'];
    return `<div style="flex:1 1 220px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.08);border-left:4px solid ${l[1]};${x.status === 'selesai' ? 'opacity:.6;' : ''}">
      <div style="display:flex;justify-content:space-between;gap:8px;"><b style="font-size:15px;">${aman(x.j.jam)}</b><span style="font-size:11px;font-weight:700;color:${l[1]};">${l[0]}</span></div>
      <div style="font-weight:700;margin-top:2px;">${aman(x.j.kelas)}${x.j.ruang ? ' · ' + aman(x.j.ruang) : ''}</div>
      <div style="font-size:12px;opacity:.8;">${aman(mapel(x.j.mapel))}</div></div>`; }).join('');
  el.className = 'dash-reminder';
  el.style.display = 'block';
  el.innerHTML = `<div style="display:flex;align-items:center;gap:12px;"><span style="font-size:28px;">${ikon}</span><div><div style="font-size:18px;font-weight:700;color:${warna};">${judul}</div><div style="font-size:13px;">${ket}</div></div></div>${bar}` +
    (kartu ? `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">${kartu}</div>` : '');
}

setInterval(renderMengajar, 30000);

export function updateSintaksReminderBanner(){
  const el = document.getElementById('dashSintaksReminder');
  if(!el) return;
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const jamNow = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  renderMengajar();
  const diajar = sesiHariIni().filter(x => x.status === 'berlangsung').map(x => x.j.kelas);
  const aktifList = getSintaksAktifList().filter(a => diajar.indexOf(a.kelas) >= 0);
  if(aktifList.length > 0){
    el.style.display = 'flex';
    const items = aktifList.map(a => `<div style="margin-top:4px;">Langkah <b>${a.stepIdx + 1}</b> — ${a.modelNama} · ${a.kelas}${a.hari ? ' · ' + a.hari : ''} <span style="color:var(--ink-faint);font-weight:400;">(${a.jamMulai}–${a.jamSelesai})</span><br><span style="color:var(--ink-faint);font-weight:400;">${a.langkahText}</span></div>`).join('');
    el.innerHTML = `<span class="ic">⏱️</span><span>Sekarang jam <b>${jamNow}</b> sedang menggunakan ${aktifList.length} langkah sintaks aktif:${items}</span>`;
  } else {
    el.style.display = 'none';
    el.innerHTML = '';
  }
}

export function studentSumatifAvg(sumatifRec, studentId, dari, sampai){
  const prefix = `${studentId}|`;
  const vals = [];
  let lastNo = 0;
  Object.keys(sumatifRec).forEach(key => {
    if(key.indexOf(prefix) === 0){
      const modulNo = parseInt(key.slice(prefix.length), 10);
      if(dari !== undefined && (modulNo < dari || modulNo > sampai)) return;
      const v = sumatifRec[key];
      if(v !== undefined && v !== null && v !== '' && !isNaN(Number(v))){ vals.push(Number(v)); if(modulNo > lastNo) lastNo = modulNo; }
    }
  });
  // Pembagi = modul terakhir yang terisi (modul kosong sebelum itu dihitung 0)
  const pembagi = dari !== undefined ? (lastNo - dari + 1) : vals.length;
  return vals.length ? vals.reduce((a,b) => a+b, 0) / pembagi : null;
}

export function studentAttendancePct(att, studentId, bulan, tahun, schoolDays){
  // Sama seperti KPI "Rata Kehadiran Bulan Ini": hari yang tidak ditandai apa pun
  // dianggap Hadir (default sistem), dihitung dari hari efektif bulan berjalan
  // (hari yang sudah lewat / hari ini saja — bulan yang belum berjalan = 0 hari).
  const effDays = getEffectiveSchoolDays(schoolDays, bulan, tahun);
  let h = 0, total = 0;
  effDays.forEach(({d}) => {
    const raw = att[attendanceKey(studentId, bulan, tahun, d)] || '-';
    const st = raw === '-' ? 'H' : raw;
    total++;
    if(st === 'H') h++;
  });
  return total > 0 ? (h / total) * 100 : null;
}

export function studentPtsPasAvg(ptsPasRec, studentId){
  const rec = ptsPasRec[studentId];
  if(!rec) return null;
  const vals = [rec.pts, rec.pas].filter(v => v !== undefined && v !== null && v !== '' && !isNaN(Number(v))).map(Number);
  return vals.length ? vals.reduce((a,b) => a+b, 0) / vals.length : null;
}

export function studentPtsPasValue(ptsPasRec, studentId, jenis){
  const rec = ptsPasRec[studentId];
  if(!rec || rec[jenis] === undefined || rec[jenis] === null) return null;
  return Number(rec[jenis]);
}

export function computeKorelasiPerKelas(bulan, tahun, schoolDays){
  return appState.kelasList.map(k => {
    const list = appState.studentsByKelas[k] || [];
    const att = appState.attendanceByKelas[k] || {};
    // Gabungkan nilai sumatif dari kedua semester (Ganjil & Genap) supaya data yang
    // sudah diisi tetap terbaca walau semester aktif saat ini berbeda dari saat pengisian.
    const semRec = nilaiSumatifByKelas[k] || {};
    const sumatifRec = Object.assign({}, semRec.Ganjil || {}, semRec.Genap || {});
    const semRecF = nilaiFormatifByKelas[k] || {};
    const formatifRec = Object.assign({}, semRecF.Ganjil || {}, semRecF.Genap || {});
    const semRecP = ptsPasByKelas[k] || {};
    const ptsPasRec = Object.assign({}, semRecP.Ganjil || {}, semRecP.Genap || {});
    const pairs = [];
    list.forEach(stu => {
      const kehadiranPct = studentAttendancePct(att, stu.id, bulan, tahun, schoolDays);
      const sumatifAvg = studentSumatifAvg(sumatifRec, stu.id, appState.sumatifModulDari, appState.sumatifModulSampai);
      const formatifAvg = studentSumatifAvg(formatifRec, stu.id, appState.formatifModulDari, appState.formatifModulSampai);
      const pts = studentPtsPasValue(ptsPasRec, stu.id, 'pts');
      const pas = studentPtsPasValue(ptsPasRec, stu.id, 'pas');
      const komponenAkhir = [formatifAvg, sumatifAvg, pts, pas].filter(v => v !== null);
      const akhirAvg = komponenAkhir.length ? komponenAkhir.reduce((a,b) => a+b, 0) / komponenAkhir.length : null;
      if(kehadiranPct !== null && sumatifAvg !== null) pairs.push({ kehadiranPct, sumatifAvg, formatifAvg, akhirAvg, nama: stu.name });
    });
    const avgKehadiran = pairs.length ? pairs.reduce((s,p) => s+p.kehadiranPct, 0) / pairs.length : null;
    const avgSumatif = pairs.length ? pairs.reduce((s,p) => s+p.sumatifAvg, 0) / pairs.length : null;
    const formatifVals = pairs.map(p => p.formatifAvg).filter(v => v !== null);
    const avgFormatif = formatifVals.length ? formatifVals.reduce((a,b) => a+b, 0) / formatifVals.length : null;
    return { kelas: k, pairs, avgKehadiran, avgSumatif, avgFormatif };
  });
}

export function renderDashKorelasi(bulan, tahun, schoolDays){
  const wrap = document.getElementById('dashKorelasiChartWrap');
  const badge = document.getElementById('dashKorelasiBadge');
  if(!wrap) return;

  const perKelas = computeKorelasiPerKelas(bulan, tahun, schoolDays);
  const allPairs = perKelas.flatMap(r => r.pairs);

  const r = pearsonR(allPairs.map(p => p.kehadiranPct), allPairs.map(p => p.sumatifAvg));
  if(badge){
    if(r === null){
      badge.textContent = 'Data belum cukup';
      badge.style.background = 'var(--ink-faint)';
    } else {
      const strength = Math.abs(r) >= 0.7 ? 'kuat' : Math.abs(r) >= 0.4 ? 'sedang' : 'lemah';
      const arah = r >= 0 ? 'positif' : 'negatif';
      badge.textContent = `r = ${r.toFixed(2)} · korelasi ${arah} ${strength}`;
      badge.style.background = r >= 0 ? 'var(--blue)' : 'var(--red)';
    }
  }

  const usable = perKelas.filter(r2 => r2.pairs.length > 0);
  if(!usable.length){
    wrap.innerHTML = `<div style="padding:18px 0;text-align:center;color:var(--ink-faint);font-size:12.5px;">Belum ada data kehadiran &amp; nilai sumatif yang cukup untuk dianalisis.</div>`;
    return;
  }

  // ---- Diagram batang: rata kehadiran (%) vs rata nilai sumatif per kelas ----
  const barW = 30, gap = 12, groupGap = 54, leftPad = 46, topPad = 26, chartH = 160, baseY = topPad + chartH;
  const groupW = barW * 2 + gap;
  const totalW = leftPad + usable.length * (groupW + groupGap) + 20;
  const svgH = baseY + 44;
  const maxVal = 100;

  function barY(val){ return baseY - (Math.max(0, Math.min(val, maxVal)) / maxVal) * chartH; }

  let bars = '';
  const gridLines = [0, 25, 50, 75, 100].map(v => {
    const y = barY(v);
    return `<line x1="${leftPad - 10}" y1="${y}" x2="${totalW - 10}" y2="${y}" stroke="${v === 0 ? 'var(--line)' : 'var(--line-soft)'}" stroke-width="${v===0?1.4:1}" stroke-dasharray="${v===0?'0':'3,3'}"/>
      <text x="${leftPad - 16}" y="${y + 3}" text-anchor="end" font-size="9" fill="var(--ink-faint)" font-family="JetBrains Mono,monospace">${v}</text>`;
  }).join('');

  usable.forEach((row, idx) => {
    const gx = leftPad + idx * (groupW + groupGap);
    const kehadiran = row.avgKehadiran !== null ? row.avgKehadiran : 0;
    const sumatif = row.avgSumatif !== null ? row.avgSumatif : 0;
    const yK = barY(kehadiran), yF = barY(sumatif);
    const jumlahSiswa = row.pairs.length;
    const escXml = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const kehadiranTip = `${row.kelas} · Rata Kehadiran ${kehadiran.toFixed(1)}%\n` +
      row.pairs.map(p => `${escXml(p.nama)} — ${p.kehadiranPct.toFixed(1)}%`).join('\n');
    const sumatifTip = `${row.kelas} · Rata Nilai Sumatif ${sumatif.toFixed(1)}\n` +
      row.pairs.map(p => `${escXml(p.nama)} — ${p.sumatifAvg.toFixed(1)}`).join('\n');
    bars += `
      <g>
        <rect x="${gx}" y="${topPad}" width="${barW}" height="${chartH}" fill="var(--green)" opacity="0.06"/>
        <rect x="${gx}" y="${yK}" width="${barW}" height="${baseY - yK}" fill="var(--green)">
          <title>${escXml(kehadiranTip)}</title>
        </rect>
        <text x="${gx + barW/2}" y="${yK - 8}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--green)" font-family="Space Grotesk,sans-serif">${Math.round(kehadiran)}%</text>
      </g>
      <g>
        <rect x="${gx + barW + gap}" y="${topPad}" width="${barW}" height="${chartH}" fill="var(--blue)" opacity="0.06"/>
        <rect x="${gx + barW + gap}" y="${yF}" width="${barW}" height="${baseY - yF}" fill="var(--blue)">
          <title>${escXml(sumatifTip)}</title>
        </rect>
        <text x="${gx + barW + gap + barW/2}" y="${yF - 8}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--blue)" font-family="Space Grotesk,sans-serif">${Math.round(sumatif)}</text>
      </g>
      <text x="${gx + groupW/2}" y="${baseY + 21}" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--ink)" font-family="Space Grotesk,sans-serif">${row.kelas}</text>
      <text x="${gx + groupW/2}" y="${baseY + 34}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)" font-family="JetBrains Mono,monospace">${jumlahSiswa} siswa</text>
    `;
  });

  // ---- Diagram batang kedua (di samping): Kehadiran vs Nilai Formatif per kelas ----
  // Ukuran & font sama persis dengan diagram pertama, hanya warna yang beda (amber, bukan biru).
  const totalW2 = totalW, svgH2 = svgH;

  const gridLines2 = [0, 25, 50, 75, 100].map(v => {
    const y = barY(v);
    return `<line x1="${leftPad - 10}" y1="${y}" x2="${totalW2 - 10}" y2="${y}" stroke="${v === 0 ? 'var(--line)' : 'var(--line-soft)'}" stroke-width="${v===0?1.4:1}" stroke-dasharray="${v===0?'0':'3,3'}"/>
      <text x="${leftPad - 16}" y="${y + 3}" text-anchor="end" font-size="9" fill="var(--ink-faint)" font-family="JetBrains Mono,monospace">${v}</text>`;
  }).join('');

  let bars2 = '';
  usable.forEach((row, idx) => {
    const gx = leftPad + idx * (groupW + groupGap);
    const escXml = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const kehadiran = row.avgKehadiran !== null ? row.avgKehadiran : 0;
    const yK = barY(kehadiran);
    const kehadiranTip = `${row.kelas} · Rata Kehadiran ${kehadiran.toFixed(1)}%`;
    const hasFormatif = row.avgFormatif !== null;
    const formatif = hasFormatif ? row.avgFormatif : 0;
    const yF = barY(formatif);
    const formatifTip = hasFormatif ? `${row.kelas} · Rata Nilai Formatif ${formatif.toFixed(1)}` : `${row.kelas} · Nilai Formatif belum ada data`;
    const formatifLabel = hasFormatif ? Math.round(formatif) : '-';
    bars2 += `
      <g>
        <rect x="${gx}" y="${topPad}" width="${barW}" height="${chartH}" fill="var(--green)" opacity="0.06"/>
        <rect x="${gx}" y="${yK}" width="${barW}" height="${baseY - yK}" fill="var(--green)">
          <title>${escXml(kehadiranTip)}</title>
        </rect>
        <text x="${gx + barW/2}" y="${yK - 8}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--green)" font-family="Space Grotesk,sans-serif">${Math.round(kehadiran)}%</text>
      </g>
      <g>
        <rect x="${gx + barW + gap}" y="${topPad}" width="${barW}" height="${chartH}" fill="var(--amber)" opacity="0.06"/>
        ${hasFormatif ? `<rect x="${gx + barW + gap}" y="${yF}" width="${barW}" height="${baseY - yF}" fill="var(--amber)"><title>${escXml(formatifTip)}</title></rect>` : `<rect x="${gx + barW + gap}" y="${baseY}" width="${barW}" height="0" fill="var(--amber)"><title>${escXml(formatifTip)}</title></rect>`}
        <text x="${gx + barW + gap + barW/2}" y="${(hasFormatif ? yF : baseY) - 8}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--amber)" font-family="Space Grotesk,sans-serif">${formatifLabel}</text>
      </g>
      <text x="${gx + groupW/2}" y="${baseY + 21}" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--ink)" font-family="Space Grotesk,sans-serif">${row.kelas}</text>
      <text x="${gx + groupW/2}" y="${baseY + 34}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)" font-family="JetBrains Mono,monospace">${row.pairs.length} siswa</text>
    `;
  });

  const sideTable = `
    <div style="flex:1 1 0;min-width:280px;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;align-self:flex-start;">
      <div style="padding:9px 12px;background:var(--board);font-size:11.5px;font-weight:700;color:var(--ink);border-bottom:1px solid var(--line);">Kehadiran &amp; Nilai Formatif per Kelas</div>
      <div style="padding:10px 10px 4px;overflow-x:auto;">
        <svg width="${totalW2}" height="${svgH2}" viewBox="0 0 ${totalW2} ${svgH2}" style="min-width:100%;">
          ${gridLines2}
          <line x1="${leftPad - 10}" y1="${baseY}" x2="${totalW2 - 10}" y2="${baseY}" stroke="var(--line)" stroke-width="1.4"/>
          ${bars2}
        </svg>
      </div>
      <div style="display:flex;gap:12px;font-size:10px;color:var(--ink-soft);padding:2px 12px 10px;font-weight:600;">
        <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--green);margin-right:4px;"></span>Kehadiran (%)</span>
        <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--amber);margin-right:4px;"></span>Nilai Formatif</span>
      </div>
    </div>
  `;

  wrap.innerHTML = `
    <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start;">
      <div style="flex:1 1 0;min-width:280px;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;">
        <div style="padding:9px 12px;background:var(--board);font-size:11.5px;font-weight:700;color:var(--ink);border-bottom:1px solid var(--line);">Kehadiran &amp; Nilai Sumatif per Kelas</div>
        <div style="padding:10px 10px 4px;overflow-x:auto;">
          <svg width="${totalW}" height="${svgH}" viewBox="0 0 ${totalW} ${svgH}" style="min-width:100%;">
            ${gridLines}
            <line x1="${leftPad - 10}" y1="${baseY}" x2="${totalW - 10}" y2="${baseY}" stroke="var(--line)" stroke-width="1.4"/>
            ${bars}
          </svg>
        </div>
        <div style="display:flex;gap:12px;font-size:10px;color:var(--ink-soft);padding:2px 12px 10px;font-weight:600;">
          <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--green);margin-right:4px;"></span>Kehadiran (%)</span>
          <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--blue);margin-right:4px;"></span>Nilai Sumatif</span>
        </div>
      </div>
      ${sideTable}
    </div>
  `;

  // ---- Tabel detail per kelas ----
  const detailRows = usable.map(row => {
    const kehadiran = row.avgKehadiran !== null ? row.avgKehadiran : 0;
    const sumatif = row.avgSumatif !== null ? row.avgSumatif : 0;
    const selisih = kehadiran - sumatif;
    const rowR = row.pairs.length >= 2
      ? pearsonR(row.pairs.map(p => p.kehadiranPct), row.pairs.map(p => p.sumatifAvg))
      : null;
    const rowRLabel = rowR === null ? '–' : rowR.toFixed(2);
    const rowRColor = rowR === null ? 'var(--ink-faint)' : (rowR >= 0 ? 'var(--blue)' : 'var(--red)');
    const selisihColor = selisih > 0 ? 'var(--amber)' : (selisih < 0 ? 'var(--green)' : 'var(--ink-faint)');
    const selisihLabel = (selisih > 0 ? '+' : '') + selisih.toFixed(1);
    return `
      <tr>
        <td style="font-weight:700;color:var(--ink);">${row.kelas}</td>
        <td style="text-align:center;color:var(--ink-soft);">${row.pairs.length}</td>
        <td style="text-align:center;">
          <span style="display:inline-flex;align-items:center;gap:5px;font-weight:700;color:var(--green);">
            <span style="width:8px;height:8px;border-radius:2px;background:var(--green);display:inline-block;"></span>${kehadiran.toFixed(1)}%
          </span>
        </td>
        <td style="text-align:center;">
          <span style="display:inline-flex;align-items:center;gap:5px;font-weight:700;color:var(--blue);">
            <span style="width:8px;height:8px;border-radius:2px;background:var(--blue);display:inline-block;"></span>${sumatif.toFixed(1)}
          </span>
        </td>
        <td style="text-align:center;font-weight:700;color:${selisihColor};">${selisihLabel}</td>
        <td style="text-align:center;font-weight:700;color:${rowRColor};" class="mono">${rowRLabel}</td>
      </tr>`;
  }).join('');

  wrap.innerHTML += `
    <div style="margin-top:18px;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;">
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <thead>
          <tr style="background:var(--board);">
            <th style="text-align:left;padding:9px 12px;color:var(--ink-soft);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.04em;">Kelas</th>
            <th style="text-align:center;padding:9px 12px;color:var(--ink-soft);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.04em;">Siswa</th>
            <th style="text-align:center;padding:9px 12px;color:var(--ink-soft);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.04em;">Rata Kehadiran</th>
            <th style="text-align:center;padding:9px 12px;color:var(--ink-soft);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.04em;">Rata Sumatif</th>
            <th style="text-align:center;padding:9px 12px;color:var(--ink-soft);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.04em;">Selisih</th>
            <th style="text-align:center;padding:9px 12px;color:var(--ink-soft);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.04em;">r Kelas</th>
          </tr>
        </thead>
        <tbody>${detailRows}</tbody>
      </table>
    </div>
    <div style="margin-top:8px;font-size:10.5px;color:var(--ink-faint);line-height:1.5;">
      <b>Selisih</b> = Rata Kehadiran (%) − Rata Nilai Sumatif. Nilai positif berarti kehadiran lebih tinggi dari nilai sumatif, negatif sebaliknya.
      <b>r Kelas</b> = koefisien korelasi Pearson khusus kelas tersebut (butuh minimal 2 siswa dengan data lengkap).
    </div>
  `;

  // ---- Daftar nama siswa & nilai per kelas (bisa dibuka/tutup) ----
  const escHtml = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const detailListHtml = usable.map(row => {
    const sortedPairs = row.pairs.slice().sort((a,b) => a.nama.localeCompare(b.nama));
    const studentRows = sortedPairs.map((p, i) => `
      <tr>
        <td style="padding:6px 10px;color:var(--ink-faint);font-size:11px;">${i+1}</td>
        <td style="padding:6px 10px;color:var(--ink);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(p.nama)}">${escHtml(p.nama)}</td>
        <td style="padding:6px 10px;text-align:center;color:var(--green);font-weight:600;">${p.kehadiranPct.toFixed(1)}%</td>
        <td style="padding:6px 10px;text-align:center;color:var(--amber);font-weight:600;">${p.formatifAvg===null?'-':p.formatifAvg.toFixed(1)}</td>
        <td style="padding:6px 10px;text-align:center;color:var(--blue);font-weight:600;">${p.sumatifAvg.toFixed(1)}</td>
        <td style="padding:6px 10px;text-align:center;color:var(--cyan-dark);font-weight:700;">${p.akhirAvg===null?'-':p.akhirAvg.toFixed(1)}</td>
      </tr>`).join('');
    return `
      <details style="margin-top:10px;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;">
        <summary style="cursor:pointer;padding:10px 14px;background:var(--board);font-size:12.5px;font-weight:700;color:var(--ink);list-style:none;display:flex;align-items:center;justify-content:space-between;">
          <span>${row.kelas} <span style="font-weight:500;color:var(--ink-faint);">— ${row.pairs.length} siswa</span></span>
          <span style="font-size:11px;color:var(--cyan-dark);font-weight:600;">Lihat detail ▾</span>
        </summary>
        <div style="max-height:280px;overflow-y:auto;">
          <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px;">
            <colgroup>
              <col style="width:7%;">
              <col style="width:33%;">
              <col style="width:15%;">
              <col style="width:15%;">
              <col style="width:15%;">
              <col style="width:15%;">
            </colgroup>
            <thead>
              <tr style="background:var(--panel);position:sticky;top:0;">
                <th style="padding:6px 10px;text-align:left;color:var(--ink-faint);font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid var(--line-soft);">No</th>
                <th style="padding:6px 10px;text-align:left;color:var(--ink-faint);font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid var(--line-soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Nama Siswa</th>
                <th style="padding:6px 10px;text-align:center;color:var(--ink-faint);font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid var(--line-soft);">Kehadiran</th>
                <th style="padding:6px 10px;text-align:center;color:var(--ink-faint);font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid var(--line-soft);">Nilai Formatif</th>
                <th style="padding:6px 10px;text-align:center;color:var(--ink-faint);font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid var(--line-soft);">Nilai Sumatif</th>
                <th style="padding:6px 10px;text-align:center;color:var(--ink-faint);font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid var(--line-soft);">Nilai Akhir</th>
              </tr>
            </thead>
            <tbody>${studentRows}</tbody>
          </table>
        </div>
      </details>
    `;
  }).join('');

  wrap.innerHTML += `<div style="margin-top:4px;">${detailListHtml}</div>`;
}

export function renderDashboard(){
  // ---- Sapaan & tanggal ----
  const now = new Date();
  const jam = now.getHours();
  const sapaan = jam < 11 ? 'Selamat Pagi' : jam < 15 ? 'Selamat Siang' : jam < 18 ? 'Selamat Sore' : 'Selamat Malam';
  const greetEl = document.getElementById('dashGreet');
  const firstName = (guruName || '').trim().split(' ')[0] || 'Bapak/Ibu Guru';
  if(greetEl) greetEl.textContent = `${sapaan}, ${firstName}. Semua sistem telah diperiksa dan siap digunakan. Aku siap membantumu.`;
  const nameEl = document.getElementById('dashGuruName');
  if(nameEl) nameEl.textContent = guruName;
  updateDashVoiceIcon();
  speakDashGreeting(`${sapaan}, ${firstName}. Semua sistem telah diperiksa dan siap digunakan. Aku siap membantumu.`);
  const dateEl = document.getElementById('dashDate');
  if(dateEl){
    const svgIcon = dateEl.querySelector('svg');
    const clockEl = document.getElementById('dashClock');
    dateEl.innerHTML = '';
    if(svgIcon) dateEl.appendChild(svgIcon);
    dateEl.appendChild(document.createTextNode(`${dowFull[now.getDay()]}, ${now.getDate()} ${Object.keys(bulanFull)[now.getMonth()]} ${now.getFullYear()}`));
    if(clockEl) dateEl.appendChild(clockEl);
  }
  updateDashClock();
  updateSintaksReminderBanner();
  populateDashRoadmapSelects();
  renderDashRoadmap();

  // ---- Status & jadwal mengajar hari ini ----
  renderMengajar();

  // ---- KPI: total siswa & kelas ----
  const totalSiswa = appState.kelasList.reduce((sum, k) => sum + (appState.studentsByKelas[k] || []).length, 0);
  document.getElementById('kpiSiswa').textContent = totalSiswa;
  document.getElementById('kpiKelas').textContent = appState.kelasList.length;

  // ---- Kehadiran bulan berjalan (otomatis ikut tanggal hari ini), seluruh kelas ----
  const bulan = Object.keys(bulanFull)[now.getMonth()];
  const tahun = now.getFullYear();
  const lapBulanEl = document.getElementById('dashLapBulan');
  if(lapBulanEl) lapBulanEl.textContent = `${bulan} ${tahun}`;
  const schoolDays = getSchoolDays(bulan, tahun);
  const effDaysDash = getEffectiveSchoolDays(schoolDays, bulan, tahun);

  const dataPerKelas = appState.kelasList.map(k => {
    const list = appState.studentsByKelas[k] || [];
    const att = appState.attendanceByKelas[k] || {};
    let h=0, i=0, s=0, a=0;
    list.forEach(stu => {
      effDaysDash.forEach(({d}) => {
        const raw = att[attendanceKey(stu.id, bulan, tahun, d)] || '-';
        const st = raw === '-' ? 'H' : raw;
        if(st==='H') h++; else if(st==='I') i++; else if(st==='S') s++; else if(st==='A') a++;
      });
    });
    const total = h+i+s+a;
    const pct = total > 0 ? Math.round((h/total)*100) : 0;
    return {kelas:k, h, i, s, a, total, pct};
  });

  const totalH = dataPerKelas.reduce((sum,r) => sum + r.h, 0);
  const totalAll = dataPerKelas.reduce((sum,r) => sum + r.total, 0);
  const overallPct = totalAll > 0 ? Math.round((totalH/totalAll)*100) : null;
  document.getElementById('kpiHadir').textContent = overallPct !== null ? overallPct + '%' : '-';

  // ---- Jurnal bulan ini ----
  const bulanIdx = bulanFull[bulan];
  const jurnalBulanIni = (typeof appState.jwJournals !== 'undefined' ? appState.jwJournals : []).filter(j => {
    if(!j.tanggal) return false;
    const d = new Date(j.tanggal + 'T00:00:00');
    return d.getMonth() === bulanIdx && d.getFullYear() === tahun;
  }).length;
  document.getElementById('kpiJurnal').textContent = jurnalBulanIni;

  // ---- Donut kehadiran per kelas ----
  const svg = document.getElementById('dashDonutSvg');
  const colors = {h:'var(--green)', i:'var(--amber)', s:'var(--blue)', a:'var(--red)'};
  const n = Math.max(1, dataPerKelas.length);
  const dW = 700, dH = 240;
  const cellW = dW / n;
  const cy = dH/2 + 2;
  const rOuter = 62, rInner = 40;
  function polar(cx, r, angle){ return [cx + r*Math.cos(angle), cy + r*Math.sin(angle)]; }
  function ringSlice2(cx, startAngle, endAngle){
    const [x1,y1] = polar(cx, rOuter, startAngle);
    const [x2,y2] = polar(cx, rOuter, endAngle);
    const [x3,y3] = polar(cx, rInner, endAngle);
    const [x4,y4] = polar(cx, rInner, startAngle);
    const large = (endAngle - startAngle) > Math.PI ? 1 : 0;
    return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${large} 0 ${x4} ${y4} Z`;
  }
  let donuts = '';
  dataPerKelas.forEach((row, idx) => {
    const cx = cellW * idx + cellW/2;
    if(row.total === 0){
      donuts += `<circle cx="${cx}" cy="${cy}" r="${(rOuter+rInner)/2}" fill="none" stroke="var(--line-soft)" stroke-width="${rOuter-rInner}"/>`;
      donuts += `<text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink-faint)" font-family="Space Grotesk,sans-serif">–</text>`;
      donuts += `<text x="${cx}" y="${cy+13}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)" font-family="JetBrains Mono,monospace">Belum ada data</text>`;
    } else {
      const segs = [['h',row.h],['i',row.i],['s',row.s],['a',row.a]].filter(([,v]) => v > 0);
      if(segs.length === 1){
        donuts += `<circle cx="${cx}" cy="${cy}" r="${(rOuter+rInner)/2}" fill="none" stroke="${colors[segs[0][0]]}" stroke-width="${rOuter-rInner}"/>`;
      } else {
        let angle = -Math.PI/2;
        segs.forEach(([key, val]) => {
          const sweep = (val/row.total) * Math.PI*2;
          donuts += `<path d="${ringSlice2(cx, angle, angle+sweep)}" fill="${colors[key]}"/>`;
          angle += sweep;
        });
      }
      donuts += `<text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="17" font-weight="700" fill="var(--ink)" font-family="Space Grotesk,sans-serif">${row.pct}%</text>`;
      donuts += `<text x="${cx}" y="${cy+13}" text-anchor="middle" font-size="9.5" fill="var(--ink-faint)" font-family="JetBrains Mono,monospace">Hadir</text>`;
    }
    donuts += `<text x="${cx}" y="${cy+rOuter+26}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)" font-family="Space Grotesk,sans-serif">${row.kelas}</text>`;
  });
  if(svg) svg.innerHTML = donuts;

  // ---- Detail Hadir/Izin/Sakit/Alpha per kelas (di bawah donut) ----
  const detailWrap = document.getElementById('dashDonutDetail');
  if(detailWrap){
    const detailLabels = [
      {key:'h', label:'Hadir', color:'var(--green)'},
      {key:'i', label:'Izin',  color:'var(--amber)'},
      {key:'s', label:'Sakit', color:'var(--blue)'},
      {key:'a', label:'Alpha', color:'var(--red)'}
    ];
    detailWrap.innerHTML = `<div class="donut-detail-grid" style="grid-template-columns:repeat(${n},1fr);">` +
      dataPerKelas.map(row => {
        if(row.total === 0){
          return `<div class="donut-detail-card">
              <div class="donut-detail-title">${row.kelas}</div>
              <div style="text-align:center;padding:10px 0;font-size:11.5px;color:var(--ink-faint);">Belum ada data kehadiran bulan ini</div>
            </div>`;
        }
        const rows = detailLabels.map(({key,label,color}) => {
          const val = row[key];
          const pct = row.total > 0 ? Math.round((val/row.total)*100) : 0;
          return `<div class="donut-detail-row">
              <span class="ddr-label"><span class="ddr-dot" style="background:${color};"></span>${label}</span>
              <span><span class="ddr-val">${val}</span><span class="ddr-pct">(${pct}%)</span></span>
            </div>`;
        }).join('');
        return `<div class="donut-detail-card">
            <div class="donut-detail-title">${row.kelas}</div>
            ${rows}
          </div>`;
      }).join('');
  }

  // ---- Progres nilai sumatif per kelas ----
  const semLbl = document.getElementById('dashSemesterLabel');
  if(semLbl) semLbl.textContent = 'Semester ' + appState.semesterAktif;
  const nilaiHtml = appState.kelasList.map(k => {
    const list = appState.studentsByKelas[k] || [];
    const store = (nilaiSumatifByKelas[k] && nilaiSumatifByKelas[k][appState.semesterAktif]) || {};
    const rataSiswa = [];
    list.forEach(stu => {
      let sum = 0, count = 0, lastM = appState.sumatifModulDari - 1;
      for(let m=appState.sumatifModulDari; m<=appState.sumatifModulSampai; m++){
        const v = store[nilaiKey(stu.id, m)];
        if(v !== undefined){ sum += v; count++; lastM = m; }
      }
      if(count > 0) rataSiswa.push(sum / (lastM - appState.sumatifModulDari + 1));
    });
    const avg = rataSiswa.length > 0 ? Math.round(rataSiswa.reduce((a,b)=>a+b,0) / rataSiswa.length) : null;
    return `<div class="progress-row">
      <div class="progress-lbl"><span>${k}</span><span>${avg !== null ? avg : 'Belum ada nilai'}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${avg !== null ? avg : 0}%"></div></div>
    </div>`;
  }).join('');
  const nilaiEl = document.getElementById('dashNilaiProgress');
  if(nilaiEl) nilaiEl.innerHTML = nilaiHtml;

  // ---- Statistik Korelasi: Kehadiran vs Nilai Sumatif ----
  renderDashKorelasi(bulan, tahun, schoolDays);

  // ---- Aktivitas jurnal terbaru ----
  const feedEl = document.getElementById('dashJurnalFeed');
  if(feedEl){
    const feed = (typeof appState.jwJournals !== 'undefined' ? appState.jwJournals : []).slice(0, 5);
    if(feed.length === 0){
      feedEl.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">📋</div><h3>Belum ada jurnal</h3><p>Mulai catat kegiatan mengajar dari tab "Buat Jurnal"</p></div>`;
    } else {
      feedEl.innerHTML = feed.map(j => `
        <div class="jurnal-feed-item">
          <div class="jfi-dot"></div>
          <div class="jfi-body">
            <div class="jfi-top">
              <span class="jfi-mapel">${j.mapel || '-'}</span>
              <span class="jfi-date">${j.tanggal || '-'}</span>
            </div>
            <div class="jfi-desc">${j.konten || j.cp || j.kompetensi || 'Tidak ada catatan materi'}</div>
            <div class="jfi-meta">${j.kelas ? 'Kelas ' + j.kelas + ' &middot; ' : ''}${(j.sakit||0)+(j.izin||0)+(j.alpha||0)} siswa tidak hadir</div>
          </div>
        </div>
      `).join('');
    }
  }

  renderJadwal();
}

// ===== Peta Jalan Pembelajaran (infografis Dashboard) =====
export function populateDashRoadmapSelects(){
  const kSel = document.getElementById('dashRoadmapKelas');
  const mSel = document.getElementById('dashRoadmapMapel');
  if(kSel && !kSel.dataset.filled){
    kSel.innerHTML = prosemKelasOptionsHtml();
    kSel.value = currentKelas();
    kSel.dataset.filled = '1';
  }
  if(mSel){
    // isi ulang bila daftar mapel berubah (data Supabase datang belakangan)
    const opsi = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
    const lama = mSel.value;
    if(mSel.dataset.opsi !== opsi){ mSel.innerHTML = opsi; mSel.dataset.opsi = opsi; if(appState.mapelList.some(m => m.code === lama)) mSel.value = lama; }
    // selama belum dipilih sendiri, tampilkan mapel yang sudah punya CP-TP-ATP
    if(!mSel.dataset.dipilih){
      mSel.addEventListener('change', () => { mSel.dataset.dipilih = '1'; }, { once: true });
      const ada = appState.mapelList.find(m => appState.cptpatpList.some(x => x.mapel === m.code && prosemItemMatchesKelas(x, kSel.value)));
      if(ada) mSel.value = ada.code;
    }
  }
  const semSel = document.getElementById('dashRoadmapSemester');
  if(semSel && !semSel.dataset.filled){
    // Tentukan semester aktif otomatis: kalau tanggal hari ini masuk kalender
    // Genap yang sudah diatur, pilih Genap; selain itu default Ganjil.
    const kelasNow = kSel ? kSel.value : currentKelas();
    const wGenap = computeProsemWeeks(getProsemConfig(kelasNow, 'Genap'));
    semSel.value = computeMingguSekarang(wGenap) ? 'Genap' : 'Ganjil';
    semSel.dataset.filled = '1';
  }
}

export function onDashRoadmapFilterChange(){
  renderDashRoadmap();
}

export function renderDashRoadmap(){
  const kSel = document.getElementById('dashRoadmapKelas');
  const mSel = document.getElementById('dashRoadmapMapel');
  const semSel = document.getElementById('dashRoadmapSemester');
  const progWrap = document.getElementById('dashRoadmapProgressWrap');
  const svgWrap = document.getElementById('dashRoadmapSvgWrap');
  const summaryWrap = document.getElementById('dashRoadmapSummary');
  const badge = document.getElementById('dashRoadmapBadge');
  if(!kSel || !mSel || !semSel || !svgWrap) return;

  const kelas = kSel.value;
  const mapel = mSel.value;
  const semester = semSel.value;
  const items = appState.cptpatpList.filter(x => prosemItemMatchesKelas(x, kelas) && x.mapel === mapel);
  const config = getProsemConfig(kelas, semester);
  const weeks = computeProsemWeeks(config);
  const mingguSekarang = computeMingguSekarang(weeks);

  if(badge) badge.textContent = mingguSekarang ? `Minggu ke-${mingguSekarang} berjalan` : ketKalender(weeks, semester);

  if(!items.length){
    if(progWrap) progWrap.innerHTML = '';
    svgWrap.innerHTML = `<div style="padding:18px 0;text-align:center;color:var(--ink-faint);font-size:12.5px;">Belum ada CP-TP-ATP untuk kelas &amp; mapel ini. Isi dulu di menu CP-TP-ATP, lalu atur alokasi &amp; minggu di menu Prosem.</div>`;
    if(summaryWrap) summaryWrap.innerHTML = '';
    return;
  }

  // ---- Progress bar posisi hari ini terhadap semester ----
  let pct = null;
  if(config && config.tanggal_mulai && config.tanggal_selesai){
    const start = new Date(config.tanggal_mulai + 'T00:00:00');
    const end = new Date(config.tanggal_selesai + 'T00:00:00');
    const today = new Date(); today.setHours(0,0,0,0);
    pct = Math.max(0, Math.min(100, Math.round(((today - start) / (end - start)) * 100)));
  } else if(mingguSekarang){
    pct = Math.round((mingguSekarang / weeks.length) * 100);
  }
  if(progWrap){
    progWrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink-soft);margin-bottom:6px;font-weight:600;">
        <span>Awal Semester</span>
        <span style="color:var(--cyan-dark);font-weight:700;">${pct !== null ? pct + '% berjalan' : 'Kalender belum diatur'}</span>
        <span>Akhir Semester</span>
      </div>
      <div style="height:12px;border-radius:7px;background:var(--line-soft);overflow:hidden;box-shadow:inset 0 1px 3px rgba(15,26,43,.12);">
        <div style="height:100%;width:${pct !== null ? pct : 0}%;background:linear-gradient(90deg,var(--cyan),var(--tosca-glow));border-radius:7px;transition:width .3s ease;box-shadow:0 0 12px 1px rgba(95,224,216,.7);"></div>
      </div>
    `;
  }

  // ---- Infografis SVG: garis minggu dengan highlight minggu berjalan ----
  const stepX = 68;
  const startX = 46;
  const w = startX + (weeks.length - 1) * stepX + 46;
  const h = 128;
  const baseY = 56;

  const weekTp = weeks.map(wk => items.filter(it => {
    const j = getProsemJadwal(it.id, semester);
    return j && (j.minggu || []).includes(wk.no);
  }));

  const linePath = `M${startX},${baseY} L${startX + (weeks.length - 1) * stepX},${baseY}`;
  const mingguSekarangIdx = weeks.findIndex(wk => wk.no === mingguSekarang);
  const hasProgress = mingguSekarangIdx > -1;
  const progressX = hasProgress ? startX + mingguSekarangIdx * stepX : startX;
  const progressLine = hasProgress ? `
    <path d="M${startX},${baseY} L${progressX},${baseY}" stroke="url(#roadmapLineGrad)" stroke-width="4.5" stroke-linecap="round" fill="none" filter="drop-shadow(0 0 7px rgba(62,127,214,.85))"/>
  ` : '';
  const runningDot = (hasProgress && progressX > startX) ? `
    <circle r="4" fill="#fff" opacity="0.95" filter="drop-shadow(0 0 5px rgba(62,127,214,1))">
      <animate attributeName="cx" values="${startX};${progressX};${startX}" keyTimes="0;0.5;1" dur="5s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="${baseY};${baseY};${baseY}" dur="5s" repeatCount="indefinite"/>
    </circle>
  ` : '';
  const nodes = weeks.map((wk, i) => {
    const cx = startX + i * stepX;
    const isNow = mingguSekarang === wk.no;
    const tpHere = weekTp[i];
    const hasTp = tpHere.length > 0;
    const r = isNow ? 13 : 7;
    const fill = isNow ? 'var(--blue)' : hasTp ? 'var(--cyan)' : 'var(--line)';
    const tipParts = [`Minggu ke-${wk.no}`];
    if(wk.start) tipParts.push(fmtTglSingkat(wk.start) + (wk.end ? ' - ' + fmtTglSingkat(wk.end) : ''));
    if(hasTp) tipParts.push(tpHere.map(t => t.tp || t.cp).join(' | '));
    const tip = tipParts.join(' — ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const pulse = isNow ? `
      <circle cx="${cx}" cy="${baseY}" r="13" fill="none" stroke="var(--blue)" stroke-width="2.5" opacity="0.9"><animate attributeName="r" values="13;26;13" dur="2.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.85;0;0.85" dur="2.8s" repeatCount="indefinite"/></circle>
      <circle cx="${cx}" cy="${baseY}" r="13" fill="var(--blue)" opacity="0.35"><animate attributeName="r" values="13;19;13" dur="2.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.4;0.08;0.4" dur="2.8s" repeatCount="indefinite"/></circle>
    ` : '';
    const label = isNow
      ? `<rect x="${cx - 34}" y="${baseY - 40}" width="68" height="17" rx="8.5" fill="var(--blue)"/><text x="${cx}" y="${baseY - 28}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff" letter-spacing="0.5">SEKARANG</text>`
      : '';
    const weekLabel = `<text x="${cx}" y="${baseY + 32}" text-anchor="middle" font-size="${isNow ? '11' : '9.5'}" font-weight="${isNow ? '800' : '400'}" fill="${isNow ? 'var(--blue)' : 'var(--ink-faint)'}">${wk.no}</text>`;
    const dot = hasTp && !isNow ? `<circle cx="${cx}" cy="${baseY}" r="2.4" fill="#fff"/>` : '';
    const nodeStroke = isNow ? '#1F4E8F' : '#fff';
    const nodeStrokeW = isNow ? 3 : 2;
    const glowFilter = isNow ? 'filter="drop-shadow(0 0 7px rgba(62,127,214,.9))"' : '';
    return `<g>
      <title>${tip}</title>
      ${pulse}
      ${label}
      <circle cx="${cx}" cy="${baseY}" r="${r}" fill="${fill}" stroke="${nodeStroke}" stroke-width="${nodeStrokeW}" ${glowFilter}/>
      ${dot}
      ${weekLabel}
    </g>`;
  }).join('');

  svgWrap.innerHTML = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="min-width:100%;">
      <defs>
        <linearGradient id="roadmapLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#1F4E8F"/>
          <stop offset="100%" stop-color="var(--blue)"/>
        </linearGradient>
      </defs>
      <path d="${linePath}" stroke="var(--line)" stroke-width="3" fill="none"/>
      ${progressLine}
      ${nodes}
      ${runningDot}
    </svg>
    <div style="display:flex;gap:16px;font-size:11px;color:var(--ink-soft);padding:2px 4px 0;font-weight:600;">
      <span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--blue);box-shadow:0 0 6px rgba(62,127,214,.8);margin-right:5px;"></span>Minggu berjalan</span>
      <span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--cyan);margin-right:5px;"></span>Ada TP terjadwal</span>
      <span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--line);margin-right:5px;"></span>Belum terjadwal</span>
    </div>
  `;

  // ---- Ringkasan highlight: TP minggu ini & berikutnya ----
  if(summaryWrap){
    let html = '';
    if(mingguSekarang){
      const tpNow = weekTp[mingguSekarang - 1] || [];
      html += `<div style="background:linear-gradient(135deg,var(--cyan-dark),var(--cyan) 60%,var(--tosca-glow));border-radius:12px;padding:14px 16px;margin-bottom:8px;box-shadow:0 10px 24px -8px rgba(26,175,192,.55);">
        <div style="font-size:12px;font-weight:800;color:#fff;margin-bottom:4px;letter-spacing:.3px;">📍 SEDANG BERJALAN — Minggu ke-${mingguSekarang}</div>
        <div style="font-size:13px;color:#fff;line-height:1.5;">${tpNow.length ? tpNow.map(t => t.tp || t.cp).join('<br>') : 'Belum ada TP yang dijadwalkan di minggu ini.'}</div>
      </div>`;
      const nextIdx = weeks.findIndex((wk, i) => wk.no > mingguSekarang && weekTp[i].length);
      if(nextIdx !== -1){
        html += `<div style="font-size:12px;color:var(--ink-soft);">➡️ Berikutnya, Minggu ke-${weeks[nextIdx].no}: ${weekTp[nextIdx].map(t => t.tp || t.cp).join(', ')}</div>`;
      }
    } else {
      html = `<div style="font-size:12px;color:var(--ink-faint);">Atur Tanggal Mulai &amp; Selesai Semester di menu Prosem supaya minggu berjalan bisa dihitung otomatis.</div>`;
    }
    summaryWrap.innerHTML = html;
  }
}
