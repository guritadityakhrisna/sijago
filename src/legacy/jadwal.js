// File: 02-versi-react-src/src/legacy/jadwal.js
// Jadwal Mengajar: tambah/hapus/tampilkan jadwal.

import { appState } from './state.js';
import { mapelLabelFor } from './utils.js';
import { sb } from './supabase.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  populateJadwalSelects, toggleJadwalForm, addJadwal, removeJadwal, renderJadwal
});

// ===== Jadwal Mengajar =====
export const hariOrder = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];

export function populateJadwalSelects(){
  const kSel = document.getElementById('jadwalKelas');
  const mSel = document.getElementById('jadwalMapel');
  if(kSel) kSel.innerHTML = appState.kelasList.map(k => `<option value="${k}">${k}</option>`).join('');
  if(mSel) mSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}">${m.label}</option>`).join('');
}

export function toggleJadwalForm(){
  const el = document.getElementById('jadwalFormWrap');
  if(!el) return;
  populateJadwalSelects();
  el.style.display = el.style.display === 'none' ? 'flex' : 'none';
}

export async function addJadwal(){
  const hari = document.getElementById('jadwalHari').value;
  const jam = document.getElementById('jadwalJam').value.trim();
  const kelas = document.getElementById('jadwalKelas').value;
  const mapel = document.getElementById('jadwalMapel').value;
  const ruang = document.getElementById('jadwalRuang').value.trim();
  if(!jam){ alert('Jam pelajaran wajib diisi.'); return; }

  const localId = Date.now();
  const { data: inserted, error } = await sb.from('jadwal').insert({
    local_id: localId, hari, jam, kelas, mapel, ruang
  }).select().single();
  if(error){ console.error('Gagal simpan jadwal ke Supabase:', error); alert('Gagal menyimpan jadwal ke server.'); return; }

  appState.jadwalList.push({ id: localId, dbId: inserted.id, hari, jam, kelas, mapel, ruang });
  document.getElementById('jadwalJam').value = '';
  document.getElementById('jadwalRuang').value = '';
  document.getElementById('jadwalFormWrap').style.display = 'none';
  renderJadwal();
}

export async function removeJadwal(id){
  const j = appState.jadwalList.find(x => x.id === id);
  if(j && j.dbId){
    const { error } = await sb.from('jadwal').delete().eq('id', j.dbId);
    if(error){ console.error('Gagal hapus jadwal dari Supabase:', error); alert('Gagal menghapus jadwal di server.'); return; }
  }
  appState.jadwalList = appState.jadwalList.filter(x => x.id !== id);
  renderJadwal();
}

export function renderJadwal(){
  const wrap = document.getElementById('jadwalWrap');
  const countEl = document.getElementById('jadwalCount');
  if(!wrap) return;
  if(countEl) countEl.textContent = appState.jadwalList.length + ' sesi';

  if(appState.jadwalList.length === 0){
    wrap.innerHTML = `<div class="jw-empty" style="padding:24px 4px;"><div class="ico">🗓️</div><h3>Belum ada jadwal</h3><p>Klik "Tambah Jadwal" untuk menambahkan sesi mengajar</p></div>`;
    return;
  }

  const sorted = [...appState.jadwalList]
    .sort((a, b) => hariOrder.indexOf(a.hari) - hariOrder.indexOf(b.hari) || a.jam.localeCompare(b.jam));

  const byHari = {};
  sorted.forEach(j => { (byHari[j.hari] = byHari[j.hari] || []).push(j); });

  wrap.innerHTML = hariOrder.filter(h => byHari[h]).map(hari => `
    <div style="margin-bottom:14px;">
      <div style="font-size:11.5px;font-weight:700;letter-spacing:.04em;color:var(--ink-faint);text-transform:uppercase;margin:10px 0 6px;">${hari}</div>
      ${byHari[hari].map(j => `
        <div style="display:flex;align-items:center;gap:14px;padding:10px 12px;border:1px solid var(--line-soft);border-radius:10px;margin-bottom:6px;">
          <div style="min-width:110px;font-family:'JetBrains Mono',ui-monospace,'Cascadia Code','Roboto Mono',monospace;font-size:12px;color:var(--ink-soft);">${j.jam}</div>
          <span class="mapel-tag">${j.mapel || '-'}</span>
          <div style="font-size:13px;font-weight:600;color:var(--ink);flex:1;">${mapelLabelFor(j.mapel)} &middot; ${j.kelas || '-'}</div>
          <div style="font-size:12px;color:var(--ink-faint);">${j.ruang || ''}</div>
          <button class="btn" style="margin-left:auto;padding:4px 10px;color:#A63A2C;" onclick="removeJadwal(${j.id})">Hapus</button>
        </div>
      `).join('')}
    </div>
  `).join('');
}

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  hariOrder
});
