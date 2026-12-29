// File: 02-versi-react-src/src/legacy/sintaks.js
// Sintaks Pembelajaran (model, langkah, jam, salin jadwal) + Mindmap Sintaks.

import { appState, currentKelas } from './state.js';
import { HARI_LIST, hariKey, jamSekarang, normNama } from './utils.js';
import { sb } from './supabase.js';
import { updateSintaksReminderBanner } from './dashboard.js';
import { PLAN_CACHE_KEYS, planCacheRead } from './perencanaan.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  populateSintaksSelect, populateSintaksKelasSelect, applySintaksRows, hydrateSintaksFromCache,
  saveSintaksWaktu, showSintaksSaveMsg, saveSintaksStatus, onSintaksModelChange,
  onSintaksKelasChange, onSintaksHariChange, updateSintaksJam, setSintaksSekarang,
  toggleSintaksAktifSekarang, toggleSemuaSintaksAktif, getAllSintaksAktifTersimpan,
  toggleLihatJadwalPanel, renderLihatJadwalPanel, toggleSalinJadwalPanel,
  renderSalinJadwalPanel, doSalinJadwal, renderSintaks
});

// ===== Sintaks Pembelajaran =====
export const sintaksModelData = [
  { nama: 'Problem Based Learning (PBL)', langkah: [
    'Orientasi siswa pada masalah.',
    'Mengorganisasi siswa untuk belajar.',
    'Membimbing penyelidikan individu maupun kelompok.',
    'Mengembangkan dan menyajikan hasil karya.',
    'Menganalisis dan mengevaluasi proses pemecahan masalah.'
  ]},
  { nama: 'Project Based Learning (PjBL)', langkah: [
    'Pertanyaan mendasar.',
    'Menyusun perencanaan proyek.',
    'Menyusun jadwal pembuatan.',
    'Memonitor keaktifan dan perkembangan proyek.',
    'Menguji hasil (penilaian).',
    'Evaluasi pengalaman belajar.'
  ]},
  { nama: 'Discovery Learning', langkah: [
    'Pemberian rangsangan (Stimulation).',
    'Identifikasi masalah (Problem statement).',
    'Pengumpulan data (Data collection).',
    'Pengolahan data (Data processing).',
    'Pembuktian (Verification).',
    'Menarik kesimpulan (Generalization).'
  ]},
  { nama: 'Inquiry Learning', langkah: [
    'Orientasi masalah.',
    'Merumuskan masalah.',
    'Merumuskan hipotesis.',
    'Mengumpulkan data.',
    'Menguji hipotesis.',
    'Merumuskan kesimpulan.'
  ]},
  { nama: 'Cooperative Learning', langkah: [
    'Menyampaikan tujuan dan memotivasi siswa.',
    'Menyajikan informasi kepada siswa.',
    'Mengorganisasikan siswa ke dalam kelompok belajar.',
    'Membimbing kelompok bekerja dan belajar.',
    'Evaluasi hasil belajar atau presentasi kelompok.',
    'Memberikan penghargaan hasil belajar individu/kelompok.'
  ]},
  { nama: 'Direct Learning (Pembelajaran Langsung)', langkah: [
    'Menyampaikan tujuan dan mempersiapkan siswa.',
    'Mendemonstrasikan pengetahuan atau keterampilan.',
    'Membimbing pelatihan terbimbing.',
    'Memeriksa pemahaman dan memberikan umpan balik.',
    'Memberikan kesempatan untuk pelatihan mandiri.'
  ]}
];

export function populateSintaksSelect(){
  const sel = document.getElementById('sintaksModel');
  if(!sel || sel.options.length) return;
  sintaksModelData.forEach((m, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `${m.nama} — ${m.langkah.length} Langkah`;
    sel.appendChild(opt);
  });
}

export function populateSintaksKelasSelect(){
  const sel = document.getElementById('sintaksKelas');
  if(!sel) return;
  const prev = sel.value;
  sel.innerHTML = appState.kelasList.map(k => `<option value="${k}">${k}</option>`).join('');
  sel.value = appState.kelasList.includes(prev) ? prev : currentKelas();
}

// Struktur state (per kelas PER HARI, supaya jam sintaks bisa beda-beda di kelas
// & hari yang berbeda meski modelnya sama):
// sintaksAktifState[modelIdx][kelas][hariKey][stepIdx] = {mulai, selesai, aktif}
// hariKey = nama hari, atau '' kalau hari belum dipilih (dianggap jadwal umum)
// sintaksHariState[modelIdx][kelas] = hari terakhir yang dipilih untuk kombinasi itu (default dropdown)
export const sintaksAktifState = {};

export const sintaksHariState = {};

export function applySintaksRows(waktuData, statusData){
  (waktuData || []).forEach(row => {
    const modelIdx = sintaksModelData.findIndex(m => normNama(m.nama) === normNama(row.model_nama));
    if(modelIdx === -1){ console.warn('Model sintaks tidak dikenali (dilewati):', row.model_nama); return; }
    const kelas = row.kelas || currentKelas();
    const hKey = hariKey(row.hari);
    if(!sintaksAktifState[modelIdx]) sintaksAktifState[modelIdx] = {};
    if(!sintaksAktifState[modelIdx][kelas]) sintaksAktifState[modelIdx][kelas] = {};
    if(!sintaksAktifState[modelIdx][kelas][hKey]) sintaksAktifState[modelIdx][kelas][hKey] = {};
    sintaksAktifState[modelIdx][kelas][hKey][row.langkah_idx] = { mulai: row.mulai || '', selesai: row.selesai || '', aktif: !!row.aktif };
  });
  (statusData || []).forEach(row => {
    const modelIdx = sintaksModelData.findIndex(m => normNama(m.nama) === normNama(row.model_nama));
    if(modelIdx === -1) return;
    const kelas = row.kelas || currentKelas();
    if(!sintaksHariState[modelIdx]) sintaksHariState[modelIdx] = {};
    if(row.hari) sintaksHariState[modelIdx][kelas] = row.hari;
  });
}

export function hydrateSintaksFromCache(){
  try {
    const w = planCacheRead(PLAN_CACHE_KEYS.sintaksWaktu);
    const st = planCacheRead(PLAN_CACHE_KEYS.sintaksStatus);
    if(w || st) applySintaksRows(w, st);
  } catch(e){ console.error('Gagal pulihkan cache sintaks:', e); }
}

export async function saveSintaksWaktu(modelIdx, kelas, hari, stepIdx){
  const model = sintaksModelData[modelIdx];
  const step = sintaksAktifState[modelIdx][kelas][hariKey(hari)][stepIdx];
  const { error } = await sb.from('sintaks_waktu').upsert({
    model_nama: model.nama,
    kelas: kelas,
    hari: hariKey(hari),
    langkah_idx: stepIdx,
    mulai: step.mulai || null,
    selesai: step.selesai || null,
    aktif: !!step.aktif
  }, { onConflict: 'model_nama,kelas,hari,langkah_idx' });
  if(error){ console.error('Gagal simpan jam sintaks:', error); return error; }
  return null;
}

export function showSintaksSaveMsg(ok, errDetail){
  const el = document.getElementById('sintaksSaveMsg');
  if(!el) return;
  el.style.display = 'inline';
  if(ok){
    el.style.color = 'var(--green)';
    el.textContent = '✓ Tersimpan ke server.';
  } else {
    el.style.color = '#dc2626';
    el.textContent = '⚠ Gagal menyimpan ke server' + (errDetail ? ` (${errDetail})` : '') + '. Cek koneksi internet / tabel Supabase.';
  }
  clearTimeout(showSintaksSaveMsg._t);
  showSintaksSaveMsg._t = setTimeout(() => { el.style.display = 'none'; }, ok ? 2500 : 6000);
}

export async function saveSintaksStatus(modelIdx, kelas){
  const model = sintaksModelData[modelIdx];
  const hari = (sintaksHariState[modelIdx] && sintaksHariState[modelIdx][kelas]) || null;
  const { error } = await sb.from('sintaks_status').upsert({
    model_nama: model.nama,
    kelas: kelas,
    hari
  }, { onConflict: 'model_nama,kelas' });
  if(error) console.error('Gagal simpan status sintaks:', error);
}

export function onSintaksModelChange(){
  const modelIdx = Number(document.getElementById('sintaksModel').value || 0);
  const kelas = document.getElementById('sintaksKelas').value || currentKelas();
  document.getElementById('sintaksHari').value = (sintaksHariState[modelIdx] && sintaksHariState[modelIdx][kelas]) || '';
  renderSintaks();
}

export function onSintaksKelasChange(){
  const modelIdx = Number(document.getElementById('sintaksModel').value || 0);
  const kelas = document.getElementById('sintaksKelas').value || currentKelas();
  document.getElementById('sintaksHari').value = (sintaksHariState[modelIdx] && sintaksHariState[modelIdx][kelas]) || '';
  renderSintaks();
}

export function onSintaksHariChange(){
  const modelIdx = Number(document.getElementById('sintaksModel').value || 0);
  const kelas = document.getElementById('sintaksKelas').value || currentKelas();
  if(!sintaksHariState[modelIdx]) sintaksHariState[modelIdx] = {};
  sintaksHariState[modelIdx][kelas] = document.getElementById('sintaksHari').value;
  renderSintaks();
  saveSintaksStatus(modelIdx, kelas);
}

export function updateSintaksJam(modelIdx, kelas, hari, stepIdx, field, value){
  const hKey = hariKey(hari);
  if(!sintaksAktifState[modelIdx]) sintaksAktifState[modelIdx] = {};
  if(!sintaksAktifState[modelIdx][kelas]) sintaksAktifState[modelIdx][kelas] = {};
  if(!sintaksAktifState[modelIdx][kelas][hKey]) sintaksAktifState[modelIdx][kelas][hKey] = {};
  if(!sintaksAktifState[modelIdx][kelas][hKey][stepIdx]) sintaksAktifState[modelIdx][kelas][hKey][stepIdx] = { mulai:'', selesai:'', aktif:false };
  sintaksAktifState[modelIdx][kelas][hKey][stepIdx][field] = value;
  renderSintaks();
  saveSintaksWaktu(modelIdx, kelas, hari, stepIdx);
}

export function setSintaksSekarang(modelIdx, kelas, hari, stepIdx, field){
  updateSintaksJam(modelIdx, kelas, hari, stepIdx, field, jamSekarang());
}

// Setiap langkah kini bisa diaktifkan secara bersamaan (tidak eksklusif).
// Status aktif disimpan per-kelas per-hari, per-langkah di sintaksAktifState[modelIdx][kelas][hariKey][stepIdx].aktif
export function toggleSintaksAktifSekarang(modelIdx, kelas, hari, stepIdx){
  const hKey = hariKey(hari);
  if(!sintaksAktifState[modelIdx]) sintaksAktifState[modelIdx] = {};
  if(!sintaksAktifState[modelIdx][kelas]) sintaksAktifState[modelIdx][kelas] = {};
  if(!sintaksAktifState[modelIdx][kelas][hKey]) sintaksAktifState[modelIdx][kelas][hKey] = {};
  if(!sintaksAktifState[modelIdx][kelas][hKey][stepIdx]) sintaksAktifState[modelIdx][kelas][hKey][stepIdx] = { mulai:'', selesai:'', aktif:false };
  const step = sintaksAktifState[modelIdx][kelas][hKey][stepIdx];
  step.aktif = !step.aktif;
  if(step.aktif && !step.mulai) step.mulai = jamSekarang();
  renderSintaks();
  updateSintaksReminderBanner();
  saveSintaksWaktu(modelIdx, kelas, hari, stepIdx);
}

export async function toggleSemuaSintaksAktif(){
  const sel = document.getElementById('sintaksModel');
  if(!sel) return;
  const modelIdx = Number(sel.value || 0);
  const kelas = document.getElementById('sintaksKelas').value || currentKelas();
  const hari = document.getElementById('sintaksHari').value;
  const hKey = hariKey(hari);
  const model = sintaksModelData[modelIdx];
  if(!model) return;
  if(!sintaksAktifState[modelIdx]) sintaksAktifState[modelIdx] = {};
  if(!sintaksAktifState[modelIdx][kelas]) sintaksAktifState[modelIdx][kelas] = {};
  if(!sintaksAktifState[modelIdx][kelas][hKey]) sintaksAktifState[modelIdx][kelas][hKey] = {};
  const state = sintaksAktifState[modelIdx][kelas][hKey];
  const semuaAktif = model.langkah.every((_, i) => state[i] && state[i].aktif);
  const targetAktif = !semuaAktif;
  model.langkah.forEach((_, i) => {
    if(!state[i]) state[i] = { mulai:'', selesai:'', aktif:false };
    state[i].aktif = targetAktif;
    if(targetAktif && !state[i].mulai) state[i].mulai = jamSekarang();
  });
  renderSintaks();
  updateSintaksReminderBanner();
  const btn = document.getElementById('sintaksAktifkanSemuaBtn');
  if(btn) btn.disabled = true;
  const hasil = await Promise.all(model.langkah.map((_, i) => saveSintaksWaktu(modelIdx, kelas, hari, i)));
  if(btn) btn.disabled = false;
  const gagal = hasil.find(e => e);
  showSintaksSaveMsg(!gagal, gagal ? (gagal.message || gagal.code) : null);
}

// ===== Lihat Jadwal: tampilkan semua langkah sintaks yang sudah diaktifkan & tersimpan =====
export function getAllSintaksAktifTersimpan(){
  const list = [];
  Object.keys(sintaksAktifState).forEach(modelIdxStr => {
    const modelIdx = Number(modelIdxStr);
    const model = sintaksModelData[modelIdx];
    if(!model) return;
    const kelasState = sintaksAktifState[modelIdx];
    Object.keys(kelasState).forEach(kelas => {
      const hariState = kelasState[kelas];
      Object.keys(hariState).forEach(hKey => {
        const state = hariState[hKey];
        Object.keys(state).forEach(stepIdxStr => {
          const stepIdx = Number(stepIdxStr);
          const step = state[stepIdx];
          if(step && step.aktif){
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

export function toggleLihatJadwalPanel(){
  const el = document.getElementById('sintaksLihatPanel');
  if(!el) return;
  const show = el.style.display === 'none';
  const salinEl = document.getElementById('sintaksSalinPanel');
  if(show && salinEl) salinEl.style.display = 'none';
  el.style.display = show ? 'block' : 'none';
  if(show) renderLihatJadwalPanel();
}

export function renderLihatJadwalPanel(){
  const el = document.getElementById('sintaksLihatPanel');
  if(!el) return;
  const list = getAllSintaksAktifTersimpan();
  if(!list.length){
    el.innerHTML = `
      <div style="font-size:12.5px;color:var(--ink-faint);">Belum ada langkah sintaks yang diaktifkan di kelas/hari manapun.</div>
      <div style="margin-top:12px;"><button type="button" class="btn" style="padding:0 14px;height:30px;font-size:12px;" onclick="toggleLihatJadwalPanel()">Tutup</button></div>
    `;
    return;
  }
  const hariOrder = [...HARI_LIST, ''];
  const byHari = {};
  list.forEach(item => {
    if(!byHari[item.hari]) byHari[item.hari] = {};
    if(!byHari[item.hari][item.kelas]) byHari[item.hari][item.kelas] = [];
    byHari[item.hari][item.kelas].push(item);
  });
  const hariKeysSorted = Object.keys(byHari).sort((a, b) => hariOrder.indexOf(a) - hariOrder.indexOf(b));
  const body = hariKeysSorted.map(hKey => {
    const kelasKeysSorted = Object.keys(byHari[hKey]).sort();
    const kelasBlocks = kelasKeysSorted.map(kelas => {
      const items = byHari[hKey][kelas].slice().sort((a, b) => (a.jamMulai || '').localeCompare(b.jamMulai || ''));
      const rows = items.map(it => `
        <li style="padding:8px 10px;border:1px solid var(--line-soft);border-radius:8px;margin-top:6px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:rgba(34,197,94,.07);">
          <div style="flex:1;min-width:180px;">
            <div style="font-size:12px;font-weight:600;">Langkah ${it.stepIdx + 1} &middot; ${it.modelNama}</div>
            <div style="font-size:11.5px;color:var(--ink-faint);">${it.langkahText}</div>
          </div>
          <div style="font-size:12px;font-weight:600;white-space:nowrap;">${it.jamMulai || '--:--'} &ndash; ${it.jamSelesai || '--:--'}</div>
        </li>
      `).join('');
      return `
        <div style="margin-top:10px;">
          <div style="font-size:11px;font-weight:700;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.03em;">${kelas}</div>
          <ul style="list-style:none;margin:0;padding:0;">${rows}</ul>
        </div>
      `;
    }).join('');
    return `
      <div style="padding:12px 14px;border:1.5px solid var(--line-soft);border-radius:12px;margin-top:10px;">
        <div style="font-size:13px;font-weight:700;">${hKey || 'Semua Hari'}</div>
        ${kelasBlocks}
      </div>
    `;
  }).join('');
  el.innerHTML = `
    <div style="font-size:12.5px;font-weight:600;margin-bottom:6px;color:var(--ink-soft);">Semua langkah sintaks yang sudah diaktifkan (${list.length}):</div>
    ${body}
    <div style="margin-top:14px;"><button type="button" class="btn" style="padding:0 14px;height:30px;font-size:12px;" onclick="toggleLihatJadwalPanel()">Tutup</button></div>
  `;
}

// ===== Salin Jadwal: copy jam langkah dari kombinasi kelas+hari saat ini ke kelas/hari lain =====
export function toggleSalinJadwalPanel(){
  const el = document.getElementById('sintaksSalinPanel');
  if(!el) return;
  const show = el.style.display === 'none';
  const lihatEl = document.getElementById('sintaksLihatPanel');
  if(show && lihatEl) lihatEl.style.display = 'none';
  el.style.display = show ? 'block' : 'none';
  if(show) renderSalinJadwalPanel();
}

export function renderSalinJadwalPanel(){
  const el = document.getElementById('sintaksSalinPanel');
  if(!el) return;
  const kelasSaatIni = document.getElementById('sintaksKelas').value || currentKelas();
  const hariSaatIni = document.getElementById('sintaksHari').value;
  el.innerHTML = `
    <div style="font-size:12.5px;font-weight:600;margin-bottom:10px;color:var(--ink-soft);">
      Salin jam tiap langkah dari <b>${kelasSaatIni}${hariSaatIni ? ' · ' + hariSaatIni : ' (belum pilih hari)'}</b> ke kombinasi kelas &amp; hari lain:
    </div>
    <div style="display:flex;gap:28px;flex-wrap:wrap;">
      <div>
        <div style="font-size:11px;color:var(--ink-faint);margin-bottom:6px;">Kelas tujuan</div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${appState.kelasList.map(k => `
            <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer;">
              <input type="checkbox" class="salinKelasChk" value="${k}" ${k === kelasSaatIni ? 'checked' : ''}>
              ${k}
            </label>`).join('')}
        </div>
      </div>
      <div>
        <div style="font-size:11px;color:var(--ink-faint);margin-bottom:6px;">Hari tujuan</div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${HARI_LIST.map(h => `
            <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer;">
              <input type="checkbox" class="salinHariChk" value="${h}" ${h === hariSaatIni ? 'checked' : ''}>
              ${h}
            </label>`).join('')}
        </div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:10px;margin-top:14px;">
      <button type="button" class="btn primary" style="padding:0 14px;height:30px;font-size:12px;" onclick="doSalinJadwal()">Salin Sekarang</button>
      <button type="button" class="btn" style="padding:0 14px;height:30px;font-size:12px;" onclick="toggleSalinJadwalPanel()">Tutup</button>
      <span id="salinJadwalMsg" style="font-size:12px;color:var(--green);display:none;">✓ Tersalin.</span>
    </div>
  `;
}

export function doSalinJadwal(){
  const sel = document.getElementById('sintaksModel');
  const modelIdx = Number(sel.value || 0);
  const model = sintaksModelData[modelIdx];
  if(!model) return;
  const kelasAsal = document.getElementById('sintaksKelas').value || currentKelas();
  const hariAsal = document.getElementById('sintaksHari').value;
  const sumberState = (sintaksAktifState[modelIdx] && sintaksAktifState[modelIdx][kelasAsal] && sintaksAktifState[modelIdx][kelasAsal][hariKey(hariAsal)]) || {};

  const targetKelas = Array.from(document.querySelectorAll('.salinKelasChk:checked')).map(c => c.value);
  const targetHari = Array.from(document.querySelectorAll('.salinHariChk:checked')).map(c => c.value);

  if(!targetKelas.length || !targetHari.length){
    alert('Pilih minimal satu kelas dan satu hari tujuan.');
    return;
  }

  targetKelas.forEach(kelas => {
    targetHari.forEach(hari => {
      const hKey = hariKey(hari);
      if(kelas === kelasAsal && hKey === hariKey(hariAsal)) return; // lewati sumber itu sendiri
      if(!sintaksAktifState[modelIdx]) sintaksAktifState[modelIdx] = {};
      if(!sintaksAktifState[modelIdx][kelas]) sintaksAktifState[modelIdx][kelas] = {};
      sintaksAktifState[modelIdx][kelas][hKey] = {};
      model.langkah.forEach((_, i) => {
        const src = sumberState[i] || { mulai:'', selesai:'', aktif:false };
        sintaksAktifState[modelIdx][kelas][hKey][i] = { mulai: src.mulai, selesai: src.selesai, aktif: src.aktif };
        saveSintaksWaktu(modelIdx, kelas, hari, i);
      });
      if(!sintaksHariState[modelIdx]) sintaksHariState[modelIdx] = {};
      sintaksHariState[modelIdx][kelas] = hari;
      saveSintaksStatus(modelIdx, kelas);
    });
  });

  const msg = document.getElementById('salinJadwalMsg');
  if(msg){ msg.style.display = 'inline'; setTimeout(() => { msg.style.display = 'none'; }, 2200); }
  renderSintaks();
}

export function renderSintaks(){
  const sel = document.getElementById('sintaksModel');
  if(!sel) return;
  const modelIdx = Number(sel.value || 0);
  const model = sintaksModelData[modelIdx];
  if(!model) return;
  const errBanner = document.getElementById('sintaksLoadErrBanner');
  if(errBanner){
    if(appState.sintaksLoadError){
      errBanner.style.display = 'block';
      errBanner.textContent = `⚠ Data jadwal sintaks yang tersimpan gagal dimuat dari server (${appState.sintaksLoadError}). Yang tampil di bawah bisa jadi belum lengkap — coba muat ulang halaman.`;
    } else {
      errBanner.style.display = 'none';
    }
  }
  const kelas = document.getElementById('sintaksKelas').value || currentKelas();
  const hari = document.getElementById('sintaksHari').value;
  const hKey = hariKey(hari);
  const state = (sintaksAktifState[modelIdx] && sintaksAktifState[modelIdx][kelas] && sintaksAktifState[modelIdx][kelas][hKey]) || {};
  document.getElementById('sintaksTitle').textContent = hari ? `${model.nama} · ${kelas} · ${hari}` : `${model.nama} · ${kelas}`;
  document.getElementById('sintaksBadge').textContent = `${model.langkah.length} langkah`;
  const semuaBtn = document.getElementById('sintaksAktifkanSemuaBtn');
  if(semuaBtn){
    const semuaAktif = model.langkah.every((_, i) => state[i] && state[i].aktif);
    semuaBtn.textContent = semuaAktif ? '✕ Nonaktifkan Semua' : 'Aktifkan Semua';
    semuaBtn.classList.toggle('primary', !semuaAktif);
  }
  const salinPanel = document.getElementById('sintaksSalinPanel');
  if(salinPanel && salinPanel.style.display !== 'none') renderSalinJadwalPanel();
  const lihatPanel = document.getElementById('sintaksLihatPanel');
  if(lihatPanel && lihatPanel.style.display !== 'none') renderLihatJadwalPanel();
  document.getElementById('sintaksWrap').innerHTML = `
    <ol style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:10px;">
      ${model.langkah.map((l, i) => {
        const step = state[i] || { mulai:'', selesai:'', aktif:false };
        const terisi = step.mulai || step.selesai;
        const isAktifSekarang = !!step.aktif;
        const border = isAktifSekarang ? 'var(--green)' : (terisi ? 'var(--cyan-dark)' : 'var(--line-soft)');
        const bg = isAktifSekarang ? 'background:rgba(34,197,94,.08);' : (terisi ? 'background:var(--cyan-bg);' : '');
        return `
        <li id="sintaksStep${i}" style="padding:10px 12px;border:1.5px solid ${border};border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;${bg}">
          <div style="flex:1;min-width:200px;"><b>Langkah ${i + 1}:</b> ${l}</div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <input type="time" value="${step.mulai || ''}" onchange="updateSintaksJam(${modelIdx}, '${kelas}', '${hari}', ${i}, 'mulai', this.value)" style="height:30px;border-radius:8px;border:1px solid var(--line);padding:0 6px;font-size:12px;width:100px;">
            <button type="button" title="Isi jam sekarang" onclick="setSintaksSekarang(${modelIdx}, '${kelas}', '${hari}', ${i}, 'mulai')" style="border:none;background:none;cursor:pointer;font-size:14px;padding:2px;">🕐</button>
            <span style="color:var(--ink-faint);">-</span>
            <input type="time" value="${step.selesai || ''}" onchange="updateSintaksJam(${modelIdx}, '${kelas}', '${hari}', ${i}, 'selesai', this.value)" style="height:30px;border-radius:8px;border:1px solid var(--line);padding:0 6px;font-size:12px;width:100px;">
            <button type="button" title="Isi jam sekarang" onclick="setSintaksSekarang(${modelIdx}, '${kelas}', '${hari}', ${i}, 'selesai')" style="border:none;background:none;cursor:pointer;font-size:14px;padding:2px;">🕐</button>
          </div>
        </li>
      `;}).join('')}
    </ol>
  `;
  if(typeof renderSintaksMindmap === 'function') renderSintaksMindmap(model, state, modelIdx, kelas, hari);
}

/* ============================================================
   Mindmap Sintaks Pembelajaran (SVG murni, cabang muncul satu per satu)
   ============================================================ */
(function(){
  'use strict';
  var PALET = ['var(--cyan)', 'var(--blue)', 'var(--green)', 'var(--amber)', 'var(--red)', '#6D4AE0', 'var(--cyan-dark)'];
  var VW = 1120, NW = 330, GAP_Y = 16, PAD_Y = 26, LINE_H = 17, CHAR_MAX = 34;
  var lastModel = null;

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function wrap(text, max){
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function(w){
      while(w.length > max){ if(cur){ lines.push(cur); cur = ''; } lines.push(w.slice(0, max - 1) + '-'); w = w.slice(max - 1); }
      if(!cur) cur = w; else if((cur + ' ' + w).length <= max) cur += ' ' + w; else { lines.push(cur); cur = w; }
    });
    if(cur) lines.push(cur);
    return lines;
  }

  function build(model, state, kelas, hari, play){
    var n = model.langkah.length;
    var kR = Math.ceil(n / 2);
    // sisi kanan: langkah 1..kR (atas ke bawah); sisi kiri: langkah n..kR+1 (atas ke bawah) -> alur searah jarum jam
    var right = [], left = [], i;
    for(i = 0; i < kR; i++) right.push(i);
    for(i = n - 1; i >= kR; i--) left.push(i);

    function info(idx){
      var st = state[idx] || {}, lines = wrap(model.langkah[idx], CHAR_MAX);
      var terisi = !!(st.mulai || st.selesai), aktif = !!st.aktif;
      var time = terisi ? ((st.mulai || '--:--') + ' \u2013 ' + (st.selesai || '--:--')) : '';
      var extra = (aktif || time) ? 1 : 0;
      return { idx: idx, lines: lines, aktif: aktif, terisi: terisi, time: time,
        h: Math.max(54, 20 + lines.length * LINE_H + (extra ? 20 : 0)) };
    }
    var R = right.map(info), L = left.map(info);
    function colH(c){ return c.reduce(function(a, x){ return a + x.h; }, 0) + Math.max(0, c.length - 1) * GAP_Y; }
    var VH = Math.max(colH(R), colH(L), 170) + PAD_Y * 2;

    // node pusat
    var cLines = wrap(model.nama, 22), cH = Math.max(92, 56 + cLines.length * 21), cW = 250;
    var cx = VW / 2 - cW / 2, cy = VH / 2 - cH / 2;
    var subt = n + ' langkah \u00b7 ' + kelas + (hari ? ' \u00b7 ' + hari : '');

    var paths = '', nodes = '';
    function place(col, side){
      var y = (VH - colH(col)) / 2;
      col.forEach(function(it){
        var x = side === 'r' ? VW - 20 - NW : 20;
        var color = PALET[it.idx % PALET.length];
        var d = it.idx; // urutan animasi = urutan langkah
        var ex = side === 'r' ? x : x + NW, ey = y + it.h / 2;          // titik tempel cabang
        var sx = side === 'r' ? cx + cW : cx, sy = cy + cH / 2;
        var dx = (ex - sx) * 0.5;
        paths += '<path class="smm-p" pathLength="1" style="--d:' + d + ';stroke:' + color + ';" d="M' + sx + ',' + sy +
                 ' C' + (sx + dx) + ',' + sy + ' ' + (ex - dx) + ',' + ey + ' ' + ex + ',' + ey + '"/>';
        var fill = it.aktif ? 'rgba(47,174,102,.10)' : (it.terisi ? 'rgba(26,175,192,.08)' : '#FFFFFF');
        var stroke = it.aktif ? 'var(--green)' : color;
        var g = '<g class="smm-n' + (play ? ' play' : '') + '" data-i="' + it.idx + '" style="--d:' + d + ';--s:' + (side === 'r' ? 1 : -1) +
                ';" transform="translate(' + x + ',' + y + ')" onclick="smmFocus(' + it.idx + ')">' +
                '<rect class="smm-box" width="' + NW + '" height="' + it.h + '" rx="13" style="fill:' + fill + ';stroke:' + stroke + ';"/>' +
                '<circle cx="26" cy="' + it.h / 2 + '" r="14" style="fill:' + color + ';"/>' +
                '<text x="26" y="' + (it.h / 2 + 4.5) + '" text-anchor="middle" class="smm-no">' + (it.idx + 1) + '</text>';
        var ty = (it.h - (it.lines.length * LINE_H + ((it.aktif || it.time) ? 20 : 0))) / 2 + 13;
        it.lines.forEach(function(ln, li){
          g += '<text x="50" y="' + (ty + li * LINE_H) + '" class="smm-t">' + esc(ln) + '</text>';
        });
        if(it.aktif || it.time){
          g += '<text x="50" y="' + (ty + it.lines.length * LINE_H + 3) + '" class="smm-j">' +
               (it.aktif ? '<tspan style="fill:var(--green);font-weight:700;">\u25cf Aktif</tspan>' + (it.time ? '  \u00b7  ' : '') : '') + esc(it.time) + '</text>';
        }
        g += '</g>';
        nodes += g;
        y += it.h + GAP_Y;
      });
    }
    place(R, 'r'); place(L, 'l');

    var center = '<g class="smm-c' + (play ? ' play' : '') + '">' +
      '<rect x="' + cx + '" y="' + cy + '" width="' + cW + '" height="' + cH + '" rx="22" fill="url(#smmGrad)"/>';
    var ty0 = cy + cH / 2 - ((cLines.length - 1) * 21) / 2 - 4;
    cLines.forEach(function(ln, li){ center += '<text x="' + (VW / 2) + '" y="' + (ty0 + li * 21) + '" text-anchor="middle" class="smm-ct">' + esc(ln) + '</text>'; });
    center += '<text x="' + (VW / 2) + '" y="' + (cy + cH - 16) + '" text-anchor="middle" class="smm-cs">' + esc(subt) + '</text></g>';

    return '<svg id="smmSvg" viewBox="0 0 ' + VW + ' ' + VH + '" width="100%" role="img" aria-label="Mindmap sintaks ' + esc(model.nama) + '" style="display:block;">' +
      '<defs><linearGradient id="smmGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--cyan-dark)"/><stop offset="1" style="stop-color:var(--cyan)"/></linearGradient></defs>' +
      '<g class="smm-paths' + (play ? ' play' : '') + '">' + paths + '</g>' + center + nodes + '</svg>';
  }

  window.renderSintaksMindmap = function(model, state, modelIdx, kelas, hari){
    var host = document.getElementById('sintaksMindmap');
    if(!host) return;
    var play = lastModel !== modelIdx;      // animasi hanya saat ganti model / pertama kali
    lastModel = modelIdx;
    host.innerHTML = build(model, state || {}, kelas, hari, play);
    var b = document.getElementById('smmBadge');
    if(b) b.textContent = model.langkah.length + ' cabang';
  };
  window.smmReplay = function(){
    var svg = document.getElementById('smmSvg'); if(!svg) return;
    var els = svg.querySelectorAll('.smm-paths, .smm-c, .smm-n');
    els.forEach(function(e){ e.classList.remove('play'); });
    void svg.getBoundingClientRect();
    els.forEach(function(e){ e.classList.add('play'); });
  };
  window.smmToggle = function(){
    var body = document.getElementById('smmBody'), btn = document.getElementById('smmToggleBtn');
    var hide = body.style.display !== 'none';
    body.style.display = hide ? 'none' : '';
    btn.textContent = hide ? '\u25b8 Tampilkan' : '\u25be Sembunyikan';
    try{ localStorage.setItem('gm_smm_hidden', hide ? '1' : '0'); }catch(e){}
  };
  window.smmFocus = function(i){
    document.querySelectorAll('#smmSvg .smm-n').forEach(function(g){ g.classList.toggle('focus', Number(g.getAttribute('data-i')) === i); });
    var li = document.getElementById('sintaksStep' + i);
    if(!li) return;
    li.scrollIntoView({ behavior: 'smooth', block: 'center' });
    li.style.transition = 'box-shadow .3s';
    li.style.boxShadow = '0 0 0 3px var(--cyan)';
    setTimeout(function(){ li.style.boxShadow = ''; }, 1600);
  };
  // status sembunyi/tampil tersimpan
  try{
    if(localStorage.getItem('gm_smm_hidden') === '1'){
      var body = document.getElementById('smmBody'), btn = document.getElementById('smmToggleBtn');
      if(body && btn){ body.style.display = 'none'; btn.textContent = '\u25b8 Tampilkan'; }
    }
  }catch(e){}
})();

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  sintaksModelData, sintaksAktifState, sintaksHariState
});
