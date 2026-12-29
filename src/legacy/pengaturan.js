// File: 02-versi-react-src/src/legacy/pengaturan.js
// Pengaturan: data master (kelas, wali, bulan, tahun, mapel), data siswa, modal siswa, impor file.

import { appState, currentKelas } from './state.js';
import { bulanFull, currentBulanName, genderLabel, guruName, initials } from './utils.js';
import { showPengTab } from './navigasi.js';
import { renameKelasDiSupabase, saveMasterToSupabase, sb } from './supabase.js';
import { renderTable } from './kehadiran.js';
import { populateSintaksKelasSelect } from './sintaks.js';
import { jwAutoFillAbsensi } from './jurnal.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  populateKelasSelects, setFBulanToCurrentMonth, populateFilterSelects, applyKelasWali,
  renderPengaturan, removeStudent, renderMasterBulan, renderMasterTahun, renderMasterMapel,
  renderMasterAll, openModal, closeModal
});

export function populateKelasSelects(){
  const fKelas = document.getElementById('fKelas');
  if(fKelas){
    fKelas.innerHTML = appState.kelasList.map((k, i) => `<option value="${i}"${i===appState.activeKelasIdx?' selected':''}>${k}</option>`).join('');
  }
  const rekapKelas = document.getElementById('rekapKelas');
  if(rekapKelas){
    const keep = rekapKelas.value !== '' ? parseInt(rekapKelas.value, 10) : appState.activeKelasIdx;
    rekapKelas.innerHTML = appState.kelasList.map((k, i) => `<option value="${i}"${i===keep?' selected':''}>${k}</option>`).join('');
  }
  const pengKelas = document.getElementById('pengKelasSelect');
  if(pengKelas){
    pengKelas.innerHTML = appState.kelasList.map((k, i) => `<option value="${i}"${i===appState.activeKelasIdx?' selected':''}>${k}</option>`).join('');
  }
  const sumatifKelas = document.getElementById('sumatifKelasSelect');
  if(sumatifKelas){
    sumatifKelas.innerHTML = appState.kelasList.map((k, i) => `<option value="${i}"${i===appState.activeKelasIdx?' selected':''}>${k}</option>`).join('');
  }
  const formatifKelas = document.getElementById('formatifKelasSelect');
  if(formatifKelas){
    formatifKelas.innerHTML = appState.kelasList.map((k, i) => `<option value="${i}"${i===appState.activeKelasIdx?' selected':''}>${k}</option>`).join('');
  }
  const nilaiAkhirKelas = document.getElementById('nilaiAkhirKelasSelect');
  if(nilaiAkhirKelas){
    nilaiAkhirKelas.innerHTML = appState.kelasList.map((k, i) => `<option value="${i}"${i===appState.activeKelasIdx?' selected':''}>${k}</option>`).join('');
  }
  ['sumatifSemesterSelect','formatifSemesterSelect','nilaiAkhirSemesterSelect'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.value = appState.semesterAktif;
  });
  const jwKelas = document.getElementById('jwKelas');
  if(jwKelas){
    const prev = jwKelas.value;
    jwKelas.innerHTML = '<option value="">Pilih kelas...</option>' + appState.kelasList.map(k => `<option value="${k}">${k}</option>`).join('');
    if(appState.kelasList.includes(prev)) jwKelas.value = prev;
    else jwKelas.value = currentKelas();
    jwAutoFillAbsensi();
  }
  populateSintaksKelasSelect();
}

export function setFBulanToCurrentMonth(){
  const fBulan = document.getElementById('fBulan');
  if(!fBulan) return;
  const curMonth = currentBulanName();
  if(appState.bulanActive.includes(curMonth)){
    fBulan.value = curMonth;
  }
  const fTahun = document.getElementById('fTahun');
  if(fTahun){
    const curYear = String(new Date().getFullYear());
    if(appState.tahunList.map(String).includes(curYear)){
      fTahun.value = curYear;
    }
  }
}

export function populateFilterSelects(){
  const fBulan = document.getElementById('fBulan');
  const curBulan = fBulan.value;
  fBulan.innerHTML = appState.bulanActive.map(b => `<option${b===curBulan?' selected':''}>${b}</option>`).join('');
  if(!appState.bulanActive.includes(fBulan.value) && appState.bulanActive.length){
    const curMonth = currentBulanName();
    fBulan.value = appState.bulanActive.includes(curMonth) ? curMonth : appState.bulanActive[0];
  }

  const fTahun = document.getElementById('fTahun');
  const curTahun = fTahun.value;
  fTahun.innerHTML = appState.tahunList.map(t => `<option${t===curTahun?' selected':''}>${t}</option>`).join('');
  if(!appState.tahunList.includes(fTahun.value) && appState.tahunList.length) fTahun.value = appState.tahunList[0];

  const lapBulan = document.getElementById('lapBulan');
  if(lapBulan){
    const curLapBulan = lapBulan.value;
    lapBulan.innerHTML = appState.bulanActive.map(b => `<option${b===curLapBulan?' selected':''}>${b}</option>`).join('');
    if(!appState.bulanActive.includes(lapBulan.value) && appState.bulanActive.length){
      const curMonth = currentBulanName();
      lapBulan.value = appState.bulanActive.includes(curMonth) ? curMonth : appState.bulanActive[0];
    }
  }

  const lapTahun = document.getElementById('lapTahun');
  if(lapTahun){
    const curLapTahun = lapTahun.value;
    lapTahun.innerHTML = appState.tahunList.map(t => `<option${t===curLapTahun?' selected':''}>${t}</option>`).join('');
    if(!appState.tahunList.includes(lapTahun.value) && appState.tahunList.length) lapTahun.value = appState.tahunList[0];
  }

  const fMapel = document.getElementById('fMapel');
  const curMapel = fMapel.value;
  fMapel.innerHTML = '<option value="all">Semua Mapel</option>' +
    appState.mapelList.map(m => `<option value="${m.code}"${m.code===curMapel?' selected':''}>${m.label}</option>`).join('');

  const inputMapelSel = document.getElementById('inputMapel');
  if(inputMapelSel){
    const curInputMapel = inputMapelSel.value;
    inputMapelSel.innerHTML = appState.mapelList.map(m => `<option value="${m.code}"${m.code===curInputMapel?' selected':''}>${m.label}</option>`).join('');
  }
}

export function applyKelasWali(){
  document.getElementById('whoLabel').textContent = 'Guru Teknik Elektronika';
  document.getElementById('whoKelas').textContent = guruName;
  document.getElementById('labelKelas1').textContent = currentKelas();
  document.getElementById('chipName').textContent = guruName;
  const init = (guruName.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()) || 'GA';
  document.getElementById('whoAvatar').textContent = init;
  document.getElementById('chipAvatar').textContent = init;
  const lk2 = document.getElementById('labelKelas2');
  if(lk2) lk2.textContent = currentKelas();
}

export function renderPengaturan(){
  const body = document.getElementById('pengBody');
  body.innerHTML = students.map((s, idx) => `<tr>
      <td class="no-col">${idx+1}</td>
      <td class="name-col"><div class="stu"><div class="av">${initials(s.name)}</div><div class="meta"><div class="n">${s.name}</div></div></div></td>
      <td class="induk-col">${s.id}</td>
      <td class="jk-col">${genderLabel(s.gender)}</td>
      <td style="text-align:right;padding-right:20px;">
        <button class="btn" style="padding:6px 12px;color:#A63A2C;" onclick="removeStudent('${s.id}')">Hapus</button>
      </td>
    </tr>`).join('');
  document.getElementById('pengCount').textContent = students.length + ' data';
}

export async function removeStudent(id){
  if(!confirm('Hapus siswa ini dari daftar?')) return;
  const { error } = await sb.from('students').delete().eq('nis', id).eq('kelas', currentKelas());
  if(error){ alert('Gagal hapus dari database: ' + error.message); return; }
  const idx = students.findIndex(s => s.id === id);
  if(idx > -1) students.splice(idx, 1);
  renderPengaturan();
}

export function renderMasterBulan(){
  const wrap = document.getElementById('masterBulanList');
  wrap.innerHTML = Object.keys(bulanFull).map(name => {
    const checked = appState.bulanActive.includes(name) ? 'checked' : '';
    return `<label style="display:flex;align-items:center;gap:6px;font-size:13px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;cursor:pointer;">
      <input type="checkbox" data-bulan="${name}" ${checked} style="width:14px;height:14px;">${name}
    </label>`;
  }).join('');
  wrap.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', ()=>{
      const name = cb.dataset.bulan;
      if(cb.checked){
        if(!appState.bulanActive.includes(name)) appState.bulanActive.push(name);
        appState.bulanActive.sort((a,b)=>bulanFull[a]-bulanFull[b]);
      } else {
        appState.bulanActive = appState.bulanActive.filter(b => b !== name);
      }
      populateFilterSelects();
    });
  });
}

export function renderMasterTahun(){
  const wrap = document.getElementById('masterTahunList');
  wrap.innerHTML = appState.tahunList.map(t => `<span class="badge count" style="display:inline-flex;align-items:center;gap:7px;">${t}<span style="cursor:pointer;font-weight:700;" data-remove-tahun="${t}">&times;</span></span>`).join('');
  wrap.querySelectorAll('[data-remove-tahun]').forEach(x => {
    x.addEventListener('click', ()=>{
      appState.tahunList = appState.tahunList.filter(t => t !== x.dataset.removeTahun);
      renderMasterTahun();
      populateFilterSelects();
    });
  });
}

export function renderMasterMapel(){
  const wrap = document.getElementById('masterMapelList');
  wrap.innerHTML = appState.mapelList.map(m => `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border:1px solid var(--line-soft);border-radius:8px;">
      <div><span class="mapel-tag">${m.code}</span> <span style="margin-left:8px;font-size:13px;">${m.label}</span></div>
      <button class="btn" style="padding:4px 10px;color:#A63A2C;" data-remove-mapel="${m.code}">Hapus</button>
    </div>`).join('');
  wrap.querySelectorAll('[data-remove-mapel]').forEach(btn => {
    btn.addEventListener('click', ()=>{
      appState.mapelList = appState.mapelList.filter(m => m.code !== btn.dataset.removeMapel);
      renderMasterMapel();
      populateFilterSelects();
    });
  });
}

export function renderMasterAll(){
  renderMasterBulan();
  renderMasterTahun();
  renderMasterMapel();
}

export const modalOverlay = document.getElementById('modalOverlay');

export const inputNama = document.getElementById('inputNama');

export const inputNis = document.getElementById('inputNis');

export const inputGender = document.getElementById('inputGender');

export const inputMapel = document.getElementById('inputMapel');

export const modalError = document.getElementById('modalError');

export function openModal(){
  inputNama.value = '';
  inputNis.value = '';
  inputGender.value = 'L';
  inputMapel.value = 'BING';
  modalError.textContent = '';
  modalOverlay.classList.add('open');
  inputNama.focus();
}

export function closeModal(){
  modalOverlay.classList.remove('open');
}

document.getElementById('btnAddSiswa').addEventListener('click', openModal);

document.getElementById('modalClose').addEventListener('click', closeModal);

document.getElementById('modalCancel').addEventListener('click', closeModal);

modalOverlay.addEventListener('click', (e)=>{ if(e.target === modalOverlay) closeModal(); });

document.getElementById('modalSave').addEventListener('click', async ()=>{
  const nama = inputNama.value.trim();
  const nis = inputNis.value.trim();
  const gender = inputGender.value;
  const mapel = inputMapel.value;

  if(!nama || !nis){
    modalError.textContent = 'Nama dan NIS wajib diisi.';
    return;
  }
  if(students.some(s => s.id === nis)){
    modalError.textContent = 'NIS sudah terdaftar.';
    return;
  }

  const { error } = await sb.from('students').insert({
    nama: nama, nis: nis, gender: gender, mapel: mapel, kelas: currentKelas()
  });
  if(error){ modalError.textContent = 'Gagal simpan ke database: ' + error.message; return; }

  students.push({id: nis, name: nama, mapel: mapel, gender: gender});
  closeModal();
  renderPengaturan();
});

export const importFile = document.getElementById('importFile');

document.getElementById('btnImportSiswa').addEventListener('click', ()=> importFile.click());

importFile.addEventListener('change', (e)=>{
  const file = e.target.files[0];
  if(!file) return;

  const reader = new FileReader();
  reader.onload = (ev)=>{
    const text = ev.target.result;
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);

    let added = 0, skipped = 0;
    lines.forEach(line => {
      const cols = line.split(/[,;\t]/).map(c => c.trim().replace(/^"|"$/g,''));
      const [nama, nis, mapel, jk] = cols;

      if(!nama) return;
      if(/^nama$/i.test(nama) || /^nis$/i.test(nis || '')) return; // skip header row

      if(!nis || students.some(s => s.id === nis)){
        skipped++;
        return;
      }
      const gender = (jk || '').trim().toUpperCase() === 'P' ? 'P' : 'L';
      students.push({id: nis, name: nama, mapel: (mapel || 'BING').toUpperCase(), gender: gender});
      added++;
    });

    renderPengaturan();
    alert(`Import selesai.\nBerhasil ditambahkan: ${added}\nDilewati (duplikat/tidak lengkap): ${skipped}`);
    importFile.value = '';
  };
  reader.readAsText(file);
});

document.getElementById('btnAddTahun').addEventListener('click', ()=>{
  const val = document.getElementById('inputTahunBaru').value.trim();
  if(!val) return;
  if(appState.tahunList.includes(val)){ alert('Tahun sudah ada.'); return; }
  appState.tahunList.unshift(val);
  document.getElementById('inputTahunBaru').value = '';
  renderMasterTahun();
  populateFilterSelects();
});

document.getElementById('btnAddMapel').addEventListener('click', ()=>{
  const kode = document.getElementById('inputMapelKode').value.trim().toUpperCase();
  const nama = document.getElementById('inputMapelNama').value.trim();
  if(!kode || !nama){ alert('Kode dan nama mapel wajib diisi.'); return; }
  if(appState.mapelList.some(m => m.code === kode)){ alert('Kode mapel sudah ada.'); return; }
  appState.mapelList.push({code: kode, label: nama});
  document.getElementById('inputMapelKode').value = '';
  document.getElementById('inputMapelNama').value = '';
  renderMasterMapel();
  populateFilterSelects();
});

document.getElementById('btnSaveMaster').addEventListener('click', async ()=>{
  if(!appState.mapelList.length){ alert('Minimal harus ada 1 Mata Pelajaran.'); return; }
  if(!appState.bulanActive.length){ alert('Minimal harus ada 1 Bulan Aktif yang dicentang.'); return; }
  if(!appState.tahunList.length){ alert('Minimal harus ada 1 Tahun.'); return; }
  populateFilterSelects();
  const btn = document.getElementById('btnSaveMaster');
  const saved = document.getElementById('masterSaved');
  btn.disabled = true;
  const ok = await saveMasterToSupabase();
  btn.disabled = false;
  if(ok){
    saved.style.display = 'inline';
    setTimeout(()=>{ saved.style.display = 'none'; }, 2000);
  }
});

document.getElementById('btnSaveKelas').addEventListener('click', async ()=>{
  const k1 = document.getElementById('inputKelas1').value.trim();
  const k2 = document.getElementById('inputKelas2').value.trim();
  const k3 = document.getElementById('inputKelas3').value.trim();
  const w1 = document.getElementById('inputWaliKelas1').value.trim();
  const w2 = document.getElementById('inputWaliKelas2').value.trim();
  const w3 = document.getElementById('inputWaliKelas3').value.trim();
  const n1 = document.getElementById('inputNipWaliKelas1').value.trim();
  const n2 = document.getElementById('inputNipWaliKelas2').value.trim();
  const n3 = document.getElementById('inputNipWaliKelas3').value.trim();
  const newKelasList = [k1, k2, k3];
  const newWaliKelasList = [w1, w2, w3];
  const newWaliKelasNipList = [n1, n2, n3];

  if(!k1 || !k2 || !k3 || !w1 || !w2 || !w3){ alert('Nama kelas dan nama wali kelas untuk ketiga kelas wajib diisi.'); return; }
  const uniqueCheck = new Set(newKelasList);
  if(uniqueCheck.size !== 3){ alert('Nama kelas tidak boleh sama satu sama lain.'); return; }

  const oldKelasList = appState.kelasList.slice();
  const btn = document.getElementById('btnSaveKelas');
  btn.disabled = true;

  // Ganti nama kelas di semua tabel Supabase yang sudah tersambung, untuk kelas yang namanya berubah
  for(let i = 0; i < 3; i++){
    if(oldKelasList[i] !== newKelasList[i]){
      const ok = await renameKelasDiSupabase(oldKelasList[i], newKelasList[i]);
      if(!ok){ btn.disabled = false; return; }
    }
  }

  // Pindahkan data siswa & kehadiran (di memori) mengikuti nama kelas yang baru
  const newStudentsByKelas = {};
  const newAttendanceByKelas = {};
  oldKelasList.forEach((oldName, i) => {
    const newName = newKelasList[i];
    newStudentsByKelas[newName] = appState.studentsByKelas[oldName] || [];
    newAttendanceByKelas[newName] = appState.attendanceByKelas[oldName] || {};
  });
  appState.studentsByKelas = newStudentsByKelas;
  appState.attendanceByKelas = newAttendanceByKelas;
  appState.kelasList = newKelasList;
  appState.waliKelasList = newWaliKelasList;
  appState.waliKelasNipList = newWaliKelasNipList;

  const ok = await saveMasterToSupabase();
  btn.disabled = false;
  if(!ok) return;

  populateKelasSelects();
  applyKelasWali();
  renderTable();

  const saved = document.getElementById('kelasSaved');
  saved.style.display = 'inline';
  setTimeout(()=>{ saved.style.display = 'none'; }, 2000);
});

document.getElementById('fKelas').addEventListener('change', function(){
  appState.activeKelasIdx = parseInt(this.value, 10) || 0;
  const rk = document.getElementById('rekapKelas'); if(rk) rk.value = String(appState.activeKelasIdx);
  renderTable();
});

document.getElementById('pengKelasSelect').addEventListener('change', function(){
  appState.activeKelasIdx = parseInt(this.value, 10) || 0;
  populateKelasSelects();
  applyKelasWali();
  showPengTab('siswa');
  renderPengaturan();
});

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  modalOverlay, inputNama, inputNis, inputGender, inputMapel, modalError, importFile
});
