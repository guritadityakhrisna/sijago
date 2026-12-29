// File: 02-versi-react-src/src/legacy/perencanaan.js
// Perencanaan: CP-TP-ATP, Prota, Prosem (kalender minggu), cache lokal.

import { appState, currentKelas } from './state.js';
import { fmtTglSingkat, KELAS_SEMUA_LABEL } from './utils.js';
import {
  loadCptpatpFromSupabase, loadProsemConfigFromSupabase, loadProsemJadwalFromSupabase, sb
} from './supabase.js';
import { hydrateSintaksFromCache } from './sintaks.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  planCacheRead, planCacheWrite, hydratePlanFromCache, populateCptpatpSelects,
  resetCptpatpForm, toggleCptpatpForm, editCptpatpEntry, saveCptpatpEntry, deleteCptpatpEntry,
  renderCptpatpList, getProsemConfig, getProsemJadwal, computeProsemWeeks, ketKalender,
  computeMingguSekarang, prosemKelasOptionsHtml, prosemItemMatchesKelas, populateProsemSelects,
  populateProtaSelects, onProsemFilterChange, saveProsemConfig, toggleProsemMingguEditor,
  saveProsemJadwalRow, renderProsemList, buildProsemRoadmapTable, renderProsemRoadmap,
  renderProta
});

// Cache localStorage untuk data perencanaan (CP-TP-ATP, Prota, Prosem)
export const PLAN_CACHE_KEYS = { cptpatp:'gm_cache_cptpatp', prosemConfig:'gm_cache_prosem_config', prosemJadwal:'gm_cache_prosem_jadwal',
  media:'gm_cache_media', sintaksWaktu:'gm_cache_sintaks_waktu', sintaksStatus:'gm_cache_sintaks_status', link:'gm_cache_link' };

export function planCacheRead(key){
  try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return Array.isArray(v) ? v : null; } catch(e){ return null; }
}

export function planCacheWrite(key, arr){
  try { localStorage.setItem(key, JSON.stringify(arr || [])); return true; } catch(e){ return false; }
}

// Pulihkan state dari cache secara sinkron (sebelum jaringan selesai)
export function hydratePlanFromCache(){
  const a = planCacheRead(PLAN_CACHE_KEYS.cptpatp); if(a) appState.cptpatpList = a;
  const b = planCacheRead(PLAN_CACHE_KEYS.prosemConfig); if(b) appState.prosemConfigList = b;
  const c = planCacheRead(PLAN_CACHE_KEYS.prosemJadwal); if(c) appState.prosemJadwalList = c;
  const m = planCacheRead(PLAN_CACHE_KEYS.media); if(m) appState.mediaList = m;
  const l = planCacheRead(PLAN_CACHE_KEYS.link); if(l) appState.linkList = l;
  hydrateSintaksFromCache();
}

export function populateCptpatpSelects(){
  const kSel = document.getElementById('cptpatpKelas');
  const mSel = document.getElementById('cptpatpMapel');
  if(kSel) kSel.innerHTML = `<option value="Semua Kelas XI TAV">Semua Kelas XI TAV</option>` + appState.kelasList.map(k => `<option value="${k}">${k}</option>`).join('');
  if(mSel) mSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
}

export function resetCptpatpForm(){
  appState.cptpatpEditId = null;
  document.getElementById('cptpatpFormTitle').textContent = 'Tambah CP-TP-ATP';
  populateCptpatpSelects();
  document.getElementById('cptpatpFase').value = '';
  document.getElementById('cptpatpCp').value = '';
  document.getElementById('cptpatpTp').value = '';
  document.getElementById('cptpatpAtp').value = '';
}

export function toggleCptpatpForm(){
  const el = document.getElementById('cptpatpFormWrap');
  if(!el) return;
  const show = el.style.display === 'none';
  if(show) resetCptpatpForm();
  el.style.display = show ? 'block' : 'none';
}

export function editCptpatpEntry(id){
  const item = appState.cptpatpList.find(x => x.id === id);
  if(!item) return;
  appState.cptpatpEditId = id;
  populateCptpatpSelects();
  document.getElementById('cptpatpFormTitle').textContent = 'Edit CP-TP-ATP';
  document.getElementById('cptpatpKelas').value = item.kelas || currentKelas();
  document.getElementById('cptpatpMapel').value = item.mapel || (appState.mapelList[0] && appState.mapelList[0].code) || '';
  document.getElementById('cptpatpFase').value = item.fase || '';
  document.getElementById('cptpatpCp').value = item.cp || '';
  document.getElementById('cptpatpTp').value = item.tp || '';
  document.getElementById('cptpatpAtp').value = item.atp || '';
  document.getElementById('cptpatpFormWrap').style.display = 'block';
  document.getElementById('cptpatpFormWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export async function saveCptpatpEntry(){
  const kelas = document.getElementById('cptpatpKelas').value;
  const mapel = document.getElementById('cptpatpMapel').value;
  const fase = document.getElementById('cptpatpFase').value.trim();
  const cp = document.getElementById('cptpatpCp').value.trim();
  const tp = document.getElementById('cptpatpTp').value.trim();
  const atp = document.getElementById('cptpatpAtp').value.trim();

  if(!cp && !tp && !atp){
    alert('Isi minimal salah satu dari CP, TP, atau ATP.');
    return;
  }

  const payload = { kelas, mapel, fase, cp, tp, atp };

  if(appState.cptpatpEditId){
    const { error } = await sb.from('cptpatp').update(payload).eq('id', appState.cptpatpEditId);
    if(error){ console.error('Gagal update CP-TP-ATP:', error); alert('Gagal menyimpan perubahan.'); return; }
  } else {
    const { error } = await sb.from('cptpatp').insert({ ...payload, tanggal: new Date().toISOString() });
    if(error){ console.error('Gagal simpan CP-TP-ATP:', error); alert('Gagal menyimpan data.'); return; }
  }

  await loadCptpatpFromSupabase();
  renderCptpatpList();
  const msg = document.getElementById('cptpatpSavedMsg');
  if(msg){ msg.style.display = 'inline'; setTimeout(() => { msg.style.display = 'none'; }, 2000); }
  document.getElementById('cptpatpFormWrap').style.display = 'none';
}

export async function deleteCptpatpEntry(id){
  if(!confirm('Hapus data CP-TP-ATP ini?')) return;
  const { error } = await sb.from('cptpatp').delete().eq('id', id);
  if(error){ console.error('Gagal hapus CP-TP-ATP:', error); alert('Gagal menghapus data.'); return; }
  await loadCptpatpFromSupabase();
  renderCptpatpList();
}

export function renderCptpatpList(){
  const wrap = document.getElementById('cptpatpListWrap');
  const count = document.getElementById('cptpatpCount');
  if(count) count.textContent = `${appState.cptpatpList.length} data`;
  if(!wrap) return;
  if(!appState.cptpatpList.length){
    wrap.innerHTML = `<div style="padding:24px 0;text-align:center;color:var(--ink-faint);font-size:13px;">Belum ada data CP-TP-ATP.</div>`;
    return;
  }
  const mapelLabel = code => (appState.mapelList.find(m => m.code === code) || {}).label || code || '';
  const th = 'text-align:center;padding:10px 14px;font-size:12px;font-weight:700;color:#fff;background:var(--blue);border:1px solid var(--blue);white-space:nowrap;';
  const td = 'padding:10px 14px;font-size:12.5px;color:var(--ink);border:1px solid var(--line);vertical-align:top;';
  const tdJustify = td + 'text-align:justify;';
  const rows = appState.cptpatpList.map((item, idx) => `
    <tr style="background:${idx % 2 === 0 ? 'var(--panel)' : 'var(--blue-bg)'};">
      <td style="${td}min-width:150px;">
        <div style="font-weight:700;">${mapelLabel(item.mapel) || '-'}</div>
        <div style="font-size:11px;color:var(--ink-faint);font-weight:500;margin-top:3px;">${item.kelas || '-'}${item.fase ? ' &middot; Fase ' + item.fase : ''}</div>
      </td>
      <td style="${tdJustify}min-width:200px;color:var(--blue);">${item.cp || '-'}</td>
      <td style="${tdJustify}min-width:200px;color:var(--blue);">${item.tp || '-'}</td>
      <td style="${tdJustify}min-width:220px;color:var(--blue);">${item.atp || '-'}</td>
      <td style="${td}text-align:center;white-space:nowrap;">
        <button type="button" class="btn" style="padding:0 10px;height:28px;font-size:11.5px;" onclick="editCptpatpEntry(${item.id})">✏️</button>
        <button type="button" class="btn" style="padding:0 10px;height:28px;font-size:11.5px;color:#A63A2C;" onclick="deleteCptpatpEntry(${item.id})">🗑️</button>
      </td>
    </tr>
  `).join('');
  wrap.innerHTML = `
    <div style="overflow-x:auto;border:1px solid var(--line);border-radius:10px;">
      <table style="width:100%;border-collapse:collapse;">
        <thead>
          <tr>
            <th style="${th}">Elemen</th>
            <th style="${th}">CP</th>
            <th style="${th}">Tujuan Pembelajaran</th>
            <th style="${th}">Alur Tujuan Pembelajaran</th>
            <th style="${th}">Aksi</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

export const prosemOpenRows = new Set();

export function getProsemConfig(kelas, semester){
  return appState.prosemConfigList.find(c => c.kelas === kelas && c.semester === semester) || null;
}

export function getProsemJadwal(cptpatpId, semester){
  return appState.prosemJadwalList.find(j => j.cptpatp_id === cptpatpId && j.semester === semester) || null;
}

// Menghitung rentang tanggal tiap minggu berdasarkan konfigurasi kalender.
// Jika tidak ada tanggal_mulai, tetap kembalikan daftar minggu tanpa tanggal.
export function computeProsemWeeks(config){
  const jumlah = (config && config.jumlah_minggu) ? parseInt(config.jumlah_minggu) : 18;
  const weeks = [];
  const mulai = config && config.tanggal_mulai ? new Date(config.tanggal_mulai + 'T00:00:00') : null;
  for(let i = 0; i < jumlah; i++){
    let start = null, end = null;
    if(mulai){
      start = new Date(mulai); start.setDate(start.getDate() + i * 7);
      end = new Date(start); end.setDate(end.getDate() + 6);
    }
    weeks.push({ no: i + 1, start, end });
  }
  return weeks;
}

// Menentukan minggu ke berapa yang sedang berjalan hari ini (real-time).
// Mengembalikan null jika kalender belum diatur atau hari ini di luar rentang semester.
// menjelaskan mengapa minggu berjalan tidak muncul
export function ketKalender(weeks, semester){
  const awal = weeks[0] && weeks[0].start, akhir = weeks.length && weeks[weeks.length - 1].end;
  if(!awal) return `Tanggal mulai ${semester} belum diisi`;
  const tgl = d => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  return new Date() < awal ? `${semester} baru mulai ${tgl(awal)}` : `${weeks.length} minggu ${semester} berakhir ${tgl(akhir)}`;
}

export function computeMingguSekarang(weeks){
  const today = new Date(); today.setHours(0,0,0,0);
  for(const w of weeks){
    if(!w.start || !w.end) continue;
    if(today >= w.start && today <= w.end) return w.no;
  }
  return null;
}

export function prosemKelasOptionsHtml(){
  return `<option value="${KELAS_SEMUA_LABEL}">${KELAS_SEMUA_LABEL}</option>` + appState.kelasList.map(k => `<option value="${k}">${k}</option>`).join('');
}

// Item CP-TP-ATP dianggap berlaku untuk kelas yang dipilih jika kelasnya
// sama persis, atau item tersebut ditandai berlaku untuk "Semua Kelas".
export function prosemItemMatchesKelas(item, kelas){
  if(item.kelas === kelas) return true;
  if(item.kelas === KELAS_SEMUA_LABEL && kelas !== KELAS_SEMUA_LABEL) return true;
  return false;
}

export function populateProsemSelects(){
  const kSel = document.getElementById('prosemKelas');
  const mSel = document.getElementById('prosemMapel');
  if(kSel && !kSel.dataset.filled){
    kSel.innerHTML = prosemKelasOptionsHtml();
    kSel.value = currentKelas();
    kSel.dataset.filled = '1';
  }
  if(mSel){
    mSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
  }
}

export function populateProtaSelects(){
  const kSel = document.getElementById('protaKelas');
  const mSel = document.getElementById('protaMapel');
  if(kSel && !kSel.dataset.filled){
    kSel.innerHTML = prosemKelasOptionsHtml();
    kSel.value = currentKelas();
    kSel.dataset.filled = '1';
  }
  if(mSel){
    mSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
  }
}

export function onProsemFilterChange(){
  const kelas = document.getElementById('prosemKelas').value;
  const semester = document.getElementById('prosemSemester').value;
  const config = getProsemConfig(kelas, semester);
  document.getElementById('prosemTglMulai').value = config && config.tanggal_mulai ? config.tanggal_mulai : '';
  document.getElementById('prosemTglSelesai').value = config && config.tanggal_selesai ? config.tanggal_selesai : '';
  document.getElementById('prosemJumlahMinggu').value = config && config.jumlah_minggu ? config.jumlah_minggu : 18;
  prosemOpenRows.clear();
  renderProsemList();
  renderProsemRoadmap();
}

export async function saveProsemConfig(){
  const kelas = document.getElementById('prosemKelas').value;
  const semester = document.getElementById('prosemSemester').value;
  const tanggal_mulai = document.getElementById('prosemTglMulai').value || null;
  const tanggal_selesai = document.getElementById('prosemTglSelesai').value || null;
  const jumlah_minggu = parseInt(document.getElementById('prosemJumlahMinggu').value) || 18;
  const { error } = await sb.from('prosem_config').upsert(
    { kelas, semester, tanggal_mulai, tanggal_selesai, jumlah_minggu },
    { onConflict: 'kelas,semester' }
  );
  if(error){ console.error('Gagal simpan kalender Prosem:', error); alert('Gagal menyimpan kalender semester.'); return; }
  await loadProsemConfigFromSupabase();
  const msg = document.getElementById('prosemConfigSavedMsg');
  if(msg){ msg.style.display = 'inline'; setTimeout(() => { msg.style.display = 'none'; }, 2000); }
  renderProsemRoadmap();
}

export function toggleProsemMingguEditor(cptpatpId){
  if(prosemOpenRows.has(cptpatpId)) prosemOpenRows.delete(cptpatpId);
  else prosemOpenRows.add(cptpatpId);
  renderProsemList();
}

export async function saveProsemJadwalRow(cptpatpId){
  const item = appState.cptpatpList.find(x => x.id === cptpatpId);
  const kelas = item ? item.kelas : document.getElementById('prosemKelas').value;
  const mapel = item ? item.mapel : document.getElementById('prosemMapel').value;
  const semester = document.getElementById('prosemSemester').value;
  const alokasiInput = document.getElementById('prosemAlokasi_' + cptpatpId);
  const alokasi_waktu = alokasiInput ? (parseInt(alokasiInput.value) || 0) : 0;
  const checkboxes = document.querySelectorAll('.prosemMingguChk_' + cptpatpId + ':checked');
  const minggu = Array.from(checkboxes).map(c => parseInt(c.value));

  const { error } = await sb.from('prosem_jadwal').upsert(
    { cptpatp_id: cptpatpId, kelas, mapel, semester, alokasi_waktu, minggu },
    { onConflict: 'cptpatp_id,semester' }
  );
  if(error){ console.error('Gagal simpan jadwal Prosem:', error); alert('Gagal menyimpan alokasi & jadwal minggu.'); return; }
  await loadProsemJadwalFromSupabase();
  prosemOpenRows.delete(cptpatpId);
  renderProsemList();
  renderProsemRoadmap();
}

export function renderProsemList(){
  const wrap = document.getElementById('prosemListWrap');
  const count = document.getElementById('prosemCount');
  if(!wrap) return;
  const kelas = document.getElementById('prosemKelas').value;
  const mapel = document.getElementById('prosemMapel').value;
  const semester = document.getElementById('prosemSemester').value;
  const config = getProsemConfig(kelas, semester);
  const weeks = computeProsemWeeks(config);
  const items = appState.cptpatpList.filter(x => prosemItemMatchesKelas(x, kelas) && x.mapel === mapel);
  if(count) count.textContent = `${items.length} data`;
  if(!items.length){
    wrap.innerHTML = `<div style="padding:24px 0;text-align:center;color:var(--ink-faint);font-size:13px;">Belum ada data CP-TP-ATP untuk kelas &amp; mapel ini. Tambahkan dulu di menu CP-TP-ATP.</div>`;
    return;
  }
  wrap.innerHTML = items.map(item => {
    const jadwal = getProsemJadwal(item.id, semester);
    const alokasi = jadwal ? jadwal.alokasi_waktu : '';
    const mingguSet = new Set(jadwal ? (jadwal.minggu || []) : []);
    const open = prosemOpenRows.has(item.id);
    const chkGrid = weeks.map(w => `
      <label style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 4px;border:1px solid var(--line);border-radius:6px;font-size:10.5px;color:var(--ink-soft);cursor:pointer;min-width:40px;" title="${fmtTglSingkat(w.start)}${w.end ? ' - ' + fmtTglSingkat(w.end) : ''}">
        <input type="checkbox" class="prosemMingguChk_${item.id}" value="${w.no}" ${mingguSet.has(w.no) ? 'checked' : ''} style="margin:0;">
        Mgu ${w.no}
      </label>
    `).join('');
    return `
      <div style="border:1px solid var(--line);border-radius:10px;padding:14px 16px;margin-bottom:12px;">
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;justify-content:space-between;">
          <div style="flex:1;min-width:220px;">
            <div style="font-size:11px;color:var(--ink-faint);">${item.fase ? 'Fase ' + item.fase : ''}</div>
            <div style="font-size:13px;font-weight:600;color:var(--ink);margin-top:2px;">${item.tp || item.cp || '(TP belum diisi)'}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <label style="font-size:11px;color:var(--ink-faint);">Alokasi Waktu (JP)</label>
            <input type="number" min="0" id="prosemAlokasi_${item.id}" value="${alokasi}" style="width:70px;height:32px;border-radius:8px;border:1px solid var(--line);padding:0 8px;font-size:13px;">
            <button type="button" class="btn" style="padding:0 12px;height:32px;font-size:12px;" onclick="toggleProsemMingguEditor(${item.id})">📅 Atur Minggu ${mingguSet.size ? '(' + mingguSet.size + ')' : ''}</button>
          </div>
        </div>
        <div style="display:${open ? 'block' : 'none'};margin-top:12px;padding-top:12px;border-top:1px dashed var(--line);">
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">${chkGrid}</div>
          <button type="button" class="btn primary" style="padding:0 14px;height:32px;font-size:12px;" onclick="saveProsemJadwalRow(${item.id})">💾 Simpan Alokasi &amp; Minggu</button>
        </div>
      </div>
    `;
  }).join('');
}

// Membangun tabel peta jalan (roadmap) mingguan. Dipakai bersama oleh Prosem
// (bisa berisi input) dan Prota (khusus tampilan/read-only).
export function buildProsemRoadmapTable(items, semester, config){
  const weeks = computeProsemWeeks(config);
  const mingguSekarang = computeMingguSekarang(weeks);
  const rows = items.map((item, idx) => {
    const jadwal = getProsemJadwal(item.id, semester);
    const mingguSet = new Set(jadwal ? (jadwal.minggu || []) : []);
    const cells = weeks.map(w => {
      const active = mingguSet.has(w.no);
      const isNow = mingguSekarang === w.no;
      let bg = idx % 2 === 0 ? 'var(--panel)' : 'var(--blue-bg)';
      if(isNow && !active) bg = 'var(--tosca-glow)';
      if(active) bg = isNow ? 'var(--cyan-dark)' : 'var(--cyan)';
      let border = isNow ? 'border-left:2px solid var(--cyan-dark);border-right:2px solid var(--cyan-dark);' : '';
      let ring = isNow ? 'outline:1.5px solid var(--cyan-dark);outline-offset:-1.5px;' : '';
      return `<td style="text-align:center;padding:6px 2px;font-size:11px;background:${bg};color:${active || isNow ? '#fff' : 'var(--ink-faint)'};font-weight:${isNow ? '700' : '400'};${border}${ring}min-width:34px;">${active ? '●' : ''}</td>`;
    }).join('');
    return `
      <tr>
        <td style="padding:8px 12px;font-size:12px;color:var(--ink);border-right:1px solid var(--line);position:sticky;left:0;background:${idx % 2 === 0 ? 'var(--panel)' : 'var(--blue-bg)'};min-width:220px;max-width:280px;">
          <div style="font-weight:600;text-align:justify;">${item.tp || item.cp || '(TP belum diisi)'}</div>
          <div style="font-size:10.5px;color:var(--ink-faint);margin-top:2px;">${jadwal && jadwal.alokasi_waktu ? jadwal.alokasi_waktu + ' JP' : 'Alokasi belum diisi'}</div>
        </td>
        ${cells}
      </tr>
    `;
  }).join('');
  const headCells = weeks.map(w => {
    const isNow = mingguSekarang === w.no;
    return `<th style="text-align:center;padding:6px 2px;font-size:10.5px;font-weight:700;color:${isNow ? '#fff' : 'var(--ink-soft)'};background:${isNow ? 'var(--cyan-dark)' : 'var(--blue-bg)'};min-width:34px;white-space:nowrap;" title="${fmtTglSingkat(w.start)}${w.end ? ' - ' + fmtTglSingkat(w.end) : ''}">${w.no}</th>`;
  }).join('');
  return `
    <table style="border-collapse:collapse;width:max-content;min-width:100%;">
      <thead>
        <tr>
          <th style="padding:6px 12px;font-size:10.5px;color:var(--ink-soft);background:var(--blue-bg);position:sticky;left:0;">Minggu ke &rarr;</th>
          ${headCells}
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

export function renderProsemRoadmap(){
  const wrap = document.getElementById('prosemRoadmapWrap');
  const badge = document.getElementById('prosemMingguSekarangBadge');
  if(!wrap) return;
  const kelas = document.getElementById('prosemKelas').value;
  const mapel = document.getElementById('prosemMapel').value;
  const semester = document.getElementById('prosemSemester').value;
  const config = getProsemConfig(kelas, semester);
  const items = appState.cptpatpList.filter(x => prosemItemMatchesKelas(x, kelas) && x.mapel === mapel);
  const weeks = computeProsemWeeks(config);
  const mingguSekarang = computeMingguSekarang(weeks);
  if(badge) badge.textContent = mingguSekarang ? `Sedang di Minggu ke-${mingguSekarang}` : ketKalender(weeks, semester);
  const info = document.getElementById('prosemMingguInfo');
  if(info) info.textContent = mingguSekarang ? `Hari ini masuk Minggu ke-${mingguSekarang}` : '';
  if(!items.length){
    wrap.innerHTML = `<div style="padding:24px 0;text-align:center;color:var(--ink-faint);font-size:13px;">Belum ada data untuk ditampilkan.</div>`;
    return;
  }
  wrap.innerHTML = buildProsemRoadmapTable(items, semester, config);
}

export function renderProta(){
  const kelas = document.getElementById('protaKelas').value;
  const mapel = document.getElementById('protaMapel').value;
  const items = appState.cptpatpList.filter(x => prosemItemMatchesKelas(x, kelas) && x.mapel === mapel);
  const summaryWrap = document.getElementById('protaSummaryWrap');
  const count = document.getElementById('protaCount');
  if(count) count.textContent = `${items.length} data`;

  const configGanjil = getProsemConfig(kelas, 'Ganjil');
  const configGenap = getProsemConfig(kelas, 'Genap');
  const weeksGanjil = computeProsemWeeks(configGanjil);
  const weeksGenap = computeProsemWeeks(configGenap);
  const mgSekarangGanjil = computeMingguSekarang(weeksGanjil);
  const mgSekarangGenap = computeMingguSekarang(weeksGenap);
  const info = document.getElementById('protaMingguInfo');
  if(info){
    if(mgSekarangGanjil) info.textContent = `Sedang berjalan: Semester Ganjil, Minggu ke-${mgSekarangGanjil}`;
    else if(mgSekarangGenap) info.textContent = `Sedang berjalan: Semester Genap, Minggu ke-${mgSekarangGenap}`;
    else info.textContent = 'Kalender semester belum diatur (atur di menu Prosem)';
  }

  if(!items.length){
    if(summaryWrap) summaryWrap.innerHTML = `<div style="padding:24px 0;text-align:center;color:var(--ink-faint);font-size:13px;">Belum ada data CP-TP-ATP untuk kelas &amp; mapel ini.</div>`;
    document.getElementById('protaRoadmapGanjil').innerHTML = '';
    document.getElementById('protaRoadmapGenap').innerHTML = '';
    return;
  }

  const th = 'text-align:center;padding:10px 14px;font-size:12px;font-weight:700;color:#fff;background:var(--blue);border:1px solid var(--blue);white-space:nowrap;';
  const td = 'padding:10px 14px;font-size:12.5px;color:var(--ink);border:1px solid var(--line);vertical-align:top;';
  const rows = items.map((item, idx) => {
    const jG = getProsemJadwal(item.id, 'Ganjil');
    const jN = getProsemJadwal(item.id, 'Genap');
    const aG = jG && jG.alokasi_waktu ? parseInt(jG.alokasi_waktu) : 0;
    const aN = jN && jN.alokasi_waktu ? parseInt(jN.alokasi_waktu) : 0;
    return `
      <tr style="background:${idx % 2 === 0 ? 'var(--panel)' : 'var(--blue-bg)'};">
        <td style="${td}min-width:220px;text-align:justify;">${item.tp || item.cp || '-'}</td>
        <td style="${td}text-align:center;">${aG || '-'}</td>
        <td style="${td}text-align:center;">${aN || '-'}</td>
        <td style="${td}text-align:center;font-weight:700;">${(aG + aN) || '-'}</td>
      </tr>
    `;
  }).join('');
  if(summaryWrap){
    summaryWrap.innerHTML = `
      <div style="overflow-x:auto;border:1px solid var(--line);border-radius:10px;">
        <table style="width:100%;border-collapse:collapse;">
          <thead><tr>
            <th style="${th}">Tujuan Pembelajaran</th>
            <th style="${th}">Ganjil (JP)</th>
            <th style="${th}">Genap (JP)</th>
            <th style="${th}">Total (JP)</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  document.getElementById('protaRoadmapGanjil').innerHTML = buildProsemRoadmapTable(items, 'Ganjil', configGanjil);
  document.getElementById('protaRoadmapGenap').innerHTML = buildProsemRoadmapTable(items, 'Genap', configGenap);
}

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  PLAN_CACHE_KEYS, prosemOpenRows
});
