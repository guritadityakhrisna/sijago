// File: 02-versi-react-src/src/legacy/referensi.js
// Halaman referensi: Pembelajaran Mendalam, Konsep Penilaian, Sistem Berfikir, Link.

import { appState } from './state.js';
import { loadLinkFromSupabase, sb } from './supabase.js';

// Fungsi ditempelkan ke window agar atribut inline (onclick="...") di HTML tetap bekerja.
Object.assign(window, {
  mendalamCardHtml, renderMendalam, konsepListHtml, renderKonsepPenilaian, sbfSkillSelect,
  renderSbfSkill, renderSistemBerfikir, resetLinkForm, toggleLinkForm, editLinkEntry,
  saveLinkEntry, deleteLinkEntry, renderLinkList
});

// ===== Pembelajaran Mendalam (Deep Learning) =====
export const mendalamDimensiData = [
  { ic: '🙏', warna: 'cyan', judul: 'Beriman & Bertakwa', teks: 'Memiliki keimanan kepada Tuhan Yang Maha Esa dan berakhlak mulia.' },
  { ic: '🇮🇩', warna: 'blue', judul: 'Kewargaan', teks: 'Menjadi warga negara yang bertanggung jawab, demokratis, dan cinta tanah air.' },
  { ic: '🧠', warna: 'green', judul: 'Penalaran Kritis', teks: 'Mampu berpikir logis, menganalisis data, dan memecahkan masalah secara objektif.' },
  { ic: '💡', warna: 'amber', judul: 'Kreativitas', teks: 'Mampu menghasilkan gagasan, karya, dan tindakan yang orisinal serta inovatif.' },
  { ic: '🧭', warna: 'red', judul: 'Kemandirian', teks: 'Memiliki kesadaran akan diri sendiri dan situasi yang dihadapi serta regulasi diri yang baik.' },
  { ic: '🤝', warna: 'cyan', judul: 'Kolaborasi', teks: 'Mampu bekerja sama dan bergotong royong secara sinergis dengan orang lain.' },
  { ic: '🗣️', warna: 'blue', judul: 'Komunikasi', teks: 'Mampu menyampaikan ide dan informasi secara efektif, santun, dan jelas.' },
  { ic: '❤️', warna: 'green', judul: 'Kesehatan', teks: 'Menjaga kesejahteraan fisik, mental, dan emosional secara seimbang.' }
];

export const mendalamPrinsipData = [
  { ic: '🧘', warna: 'cyan', judul: 'Berkesadaran (Mindful)', teks: 'Siswa fokus penuh, sadar akan tujuan belajar, dan memahami relevansi materi dengan kehidupan mereka.' },
  { ic: '🔗', warna: 'amber', judul: 'Bermakna (Meaningful)', teks: 'Mengaitkan materi baru dengan pengalaman nyata dan pengetahuan yang sudah dimiliki siswa sebelumnya.' },
  { ic: '😊', warna: 'green', judul: 'Menggembirakan (Joyful)', teks: 'Menciptakan suasana belajar yang positif, menantang namun aman, sehingga siswa menikmati prosesnya.' }
];

export const mendalamPengalamanData = [
  { ic: '📖', warna: 'cyan', judul: 'Memahami', teks: 'Menginternalisasi informasi, konsep, dan ide utama, bukan sekadar menghafal.' },
  { ic: '⚙️', warna: 'blue', judul: 'Mengaplikasikan', teks: 'Menggunakan konsep yang telah dipahami untuk menyelesaikan masalah di situasi dunia nyata.' },
  { ic: '🔄', warna: 'amber', judul: 'Merefleksikan', teks: 'Meninjau kembali proses belajar untuk menarik makna dan mengevaluasi pemahaman diri.' }
];

export const mendalamKerangkaData = [
  { ic: '🧑‍🏫', warna: 'cyan', judul: 'Praktik Pedagogik', teks: 'Metode mengajar aktif yang mendorong diskusi, eksplorasi, dan dialog terbuka.' },
  { ic: '🤝', warna: 'blue', judul: 'Kemitraan Pembelajaran', teks: 'Kolaborasi erat antara guru, siswa, orang tua, dan komunitas masyarakat sekitar.' },
  { ic: '🏫', warna: 'green', judul: 'Lingkungan Belajar', teks: 'Ruang kelas dan kultur sekolah yang aman, inklusif, merangsang rasa ingin tahu, dan suportif.' },
  { ic: '💻', warna: 'amber', judul: 'Pemanfaatan Digital', teks: 'Penggunaan teknologi dan media digital secara bijak untuk memperluas akses informasi dan kolaborasi.' }
];

export function mendalamCardHtml(item){
  return `
    <div style="padding:16px 18px;border:1px solid var(--line);border-left:3px solid var(--${item.warna});border-radius:12px;background:var(--panel);box-shadow:var(--shadow);display:flex;gap:12px;align-items:flex-start;">
      <div style="width:38px;height:38px;flex-shrink:0;border-radius:10px;background:var(--${item.warna}-bg);display:flex;align-items:center;justify-content:center;font-size:18px;">${item.ic}</div>
      <div>
        <div style="font-family:'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-weight:700;font-size:13.5px;color:var(--ink);margin-bottom:3px;">${item.judul}</div>
        <div style="font-size:12.5px;color:var(--ink-soft);line-height:1.5;">${item.teks}</div>
      </div>
    </div>
  `;
}

export function renderMendalam(){
  const dimensiEl = document.getElementById('mendalamDimensiGrid');
  if(dimensiEl) dimensiEl.innerHTML = mendalamDimensiData.map(mendalamCardHtml).join('');
  const prinsipEl = document.getElementById('mendalamPrinsipGrid');
  if(prinsipEl) prinsipEl.innerHTML = mendalamPrinsipData.map(mendalamCardHtml).join('');
  const pengalamanEl = document.getElementById('mendalamPengalamanGrid');
  if(pengalamanEl) pengalamanEl.innerHTML = mendalamPengalamanData.map(mendalamCardHtml).join('');
  const kerangkaEl = document.getElementById('mendalamKerangkaGrid');
  if(kerangkaEl) kerangkaEl.innerHTML = mendalamKerangkaData.map(mendalamCardHtml).join('');
}

// ===== Konsep Penilaian (Referensi Teori Asesmen) =====
export const konsepPrinsipData = [
  { ic:'✅', warna:'cyan', judul:'Sahih (Valid)', teks:'Penilaian didasarkan pada data yang mencerminkan kemampuan yang diukur.' },
  { ic:'⚖️', warna:'blue', judul:'Objektif', teks:'Didasarkan pada prosedur dan kriteria yang jelas, tidak dipengaruhi subjektivitas penilai (rubrik penilaian).' },
  { ic:'🤝', warna:'green', judul:'Adil', teks:'Tidak menguntungkan/merugikan peserta didik karena kebutuhan khusus, agama, suku, budaya, status ekonomi, atau gender.' },
  { ic:'🔗', warna:'amber', judul:'Terpadu', teks:'Merupakan komponen tak terpisahkan dari kegiatan pembelajaran.' },
  { ic:'🔓', warna:'red', judul:'Terbuka (Transparan)', teks:'Prosedur dan dasar pengambilan keputusan penilaian diketahui pihak berkepentingan, disampaikan lebih dulu kepada peserta didik.' },
  { ic:'🧩', warna:'cyan', judul:'Menyeluruh & Berkesinambungan', teks:'Mencakup semua aspek kompetensi (afektif, kognitif, psikomotor) dengan berbagai teknik, termasuk tes tulis dan praktik.' },
  { ic:'📅', warna:'blue', judul:'Sistematis', teks:'Dilakukan secara berencana dan bertahap mengikuti langkah-langkah baku, dilakukan berkali-kali.' },
  { ic:'🎯', warna:'green', judul:'Beracuan Kriteria', teks:'Didasarkan pada ukuran pencapaian kompetensi yang ditetapkan, sesuai KKM.' },
  { ic:'📋', warna:'amber', judul:'Akuntabel', teks:'Dapat dipertanggungjawabkan dari segi teknik, prosedur, maupun hasilnya.' },
  { ic:'💰', warna:'red', judul:'Ekonomis', teks:'Efisien dan efektif dalam perencanaan, pelaksanaan, dan pelaporannya.' },
  { ic:'🌱', warna:'cyan', judul:'Edukatif (Mendidik)', teks:'Mendidik dan memotivasi peserta didik serta guru untuk menjadi lebih baik dari sebelumnya.' },
  { ic:'💡', warna:'blue', judul:'Bermakna', teks:'Memiliki manfaat yang dapat ditindaklanjuti oleh pendidik, peserta didik, orang tua, dan masyarakat.' }
];

export const konsepFungsiData = [
  'Menggambarkan sejauh mana peserta didik telah menguasai kompetensi.',
  'Mengevaluasi hasil belajar untuk membantu peserta didik memahami kemampuan dirinya dan mengambil keputusan langkah berikutnya (bimbingan pemilihan program/penjurusan).',
  'Menemukan kesulitan belajar dan potensi prestasi sebagai alat diagnosis untuk menentukan remedial atau pengayaan.',
  'Sebagai kontrol bagi pendidik dan satuan pendidikan atas kemajuan perkembangan peserta didik.'
];

export const konsepTujuanData = [
  'Mengetahui tingkat penguasaan kompetensi sikap, pengetahuan, dan keterampilan untuk program remedial dan pengayaan.',
  'Menetapkan ketuntasan penguasaan kompetensi belajar dalam kurun waktu tertentu (harian, tengah semester, satu semester, satu tahun).',
  'Menetapkan program perbaikan atau pengayaan berdasarkan tingkat penguasaan kompetensi peserta didik yang lambat atau cepat belajar.',
  'Memperbaiki proses pembelajaran pada pertemuan/semester berikutnya.'
];

export const konsepJenisTujuanData = [
  { ic:'🔍', warna:'cyan', judul:'Diagnostik', teks:'Menelaah kelemahan-kelemahan peserta didik beserta faktor penyebabnya.' },
  { ic:'🎯', warna:'blue', judul:'Selektif', teks:'Memilih peserta didik yang paling tepat sesuai kriteria program kegiatan tertentu.' },
  { ic:'📍', warna:'green', judul:'Penempatan', teks:'Menempatkan peserta didik dalam program pendidikan yang sesuai karakteristiknya.' },
  { ic:'🔄', warna:'amber', judul:'Formatif', teks:'Dilaksanakan untuk memperbaiki dan meningkatkan proses belajar mengajar.' },
  { ic:'🏁', warna:'red', judul:'Sumatif', teks:'Dilakukan untuk menentukan hasil kemajuan belajar peserta didik.' }
];

export const konsepJenisSasaranData = [
  { ic:'📜', warna:'cyan', judul:'Penilaian Konteks', teks:'Mengukur konteks program: rasional tujuan, latar belakang, dan kebutuhan dalam perencanaan.' },
  { ic:'📥', warna:'blue', judul:'Penilaian Input', teks:'Mengetahui input berupa sumber daya maupun strategi yang digunakan untuk mencapai tujuan.' },
  { ic:'⚙️', warna:'green', judul:'Penilaian Proses', teks:'Melihat kelancaran proses, kesesuaian dengan rencana, serta faktor pendukung dan penghambat.' },
  { ic:'🎓', warna:'amber', judul:'Penilaian Outcome', teks:'Melihat hasil belajar lebih lanjut, atau penilaian setelah peserta didik lulus dan terjun ke masyarakat.' }
];

export function konsepListHtml(arr){
  return arr.map(function(t){ return '<li style="margin-bottom:6px;">'+t+'</li>'; }).join('');
}

export function renderKonsepPenilaian(){
  const prinsipEl = document.getElementById('konsepPrinsipGrid');
  if(prinsipEl) prinsipEl.innerHTML = konsepPrinsipData.map(mendalamCardHtml).join('');
  const fungsiEl = document.getElementById('konsepFungsiList');
  if(fungsiEl) fungsiEl.innerHTML = konsepListHtml(konsepFungsiData);
  const tujuanEl = document.getElementById('konsepTujuanList');
  if(tujuanEl) tujuanEl.innerHTML = konsepListHtml(konsepTujuanData);
  const jenisTujuanEl = document.getElementById('konsepJenisTujuanGrid');
  if(jenisTujuanEl) jenisTujuanEl.innerHTML = konsepJenisTujuanData.map(mendalamCardHtml).join('');
  const jenisSasaranEl = document.getElementById('konsepJenisSasaranGrid');
  if(jenisSasaranEl) jenisSasaranEl.innerHTML = konsepJenisSasaranData.map(mendalamCardHtml).join('');
}

// ===== Sistem Berfikir =====
export const sbfKahnemanData = [
  { ic: '🐇', warna: 'amber', judul: 'Sistem 1 (Fast Thinking)', teks: 'Otomatis, instan, intuitif, emosional, tanpa usaha mental — menggunakan pintasan pikiran (heuristik). Rentan terhadap bias dan kesalahan pengambilan kesimpulan.' },
  { ic: '🐢', warna: 'blue', judul: 'Sistem 2 (Slow Thinking)', teks: 'Sadar, lambat, logis, analitis — membutuhkan konsentrasi penuh dan energi mental besar. Berfungsi mengoreksi kesalahan Sistem 1.' }
];

export const sbfSkillData = [
  { n: 4, ic: '🛠️', warna: 'amber', judul: 'Specialized skills', sub: 'Skill teknis per bidang',
    teks: 'Keahlian khusus pada satu bidang, dibangun di atas tiga lapisan di bawahnya.',
    contoh: 'Contoh: merakit dan memprogram sistem IoT, mikrokontroler, sistem digital.' },
  { n: 3, ic: '🧩', warna: 'blue', judul: 'Higher-order cognitive', sub: 'Problem solving, analisis',
    teks: 'Menguraikan masalah, menimbang bukti, lalu menentukan solusi yang tepat.',
    contoh: 'Contoh: troubleshooting rangkaian atau debugging program.' },
  { n: 2, ic: '🤝', warna: 'green', judul: 'Socio-emotional', sub: 'Ngelola emosi dan relasi',
    teks: 'Mengatur emosi, bekerja sama, dan berkomunikasi dengan orang lain.',
    contoh: 'Contoh: kerja kelompok proyek, menerima umpan balik saat praktik.' },
  { n: 1, ic: '🧱', warna: 'cyan', judul: 'Fundamental skills', sub: 'Literasi dan numerasi', fondasi: true,
    teks: 'Lapisan paling dasar. Tanpa kemampuan membaca-memahami dan berhitung yang kuat, lapisan skill di atasnya sulit berkembang.',
    contoh: 'Contoh: membaca datasheet dan soal cerita, menghitung tegangan, arus, dan resistansi.' }
];

export function sbfSkillSelect(n){
  const panel = document.getElementById('sbfSkillPanel');
  if(!panel) return;
  const item = sbfSkillData.find(x => x.n === n);
  if(!item) return;
  panel.classList.add('has-active');
  panel.querySelectorAll('.sbf-layer, .sbf-badge, .sbf-row').forEach(el => {
    el.classList.toggle('on', Number(el.getAttribute('data-i')) === n);
  });
  const det = document.getElementById('sbfSkillDetail');
  if(det){
    det.style.setProperty('--c', `var(--${item.warna})`);
    det.style.setProperty('--cbg', `var(--${item.warna}-bg)`);
    det.innerHTML = `
      <div class="sbf-dic">${item.ic}</div>
      <div>
        <div class="sbf-dt">Lapisan ${item.n} &middot; ${item.judul}</div>
        <div class="sbf-dd">${item.sub}. ${item.teks}</div>
        <div class="sbf-dc">${item.contoh}</div>
      </div>`;
  }
}

export function renderSbfSkill(){
  const lg = document.getElementById('sbfSkillLegend');
  if(!lg) return;
  lg.innerHTML = sbfSkillData.map(x => `
    <button type="button" class="sbf-row" data-i="${x.n}" style="--c:var(--${x.warna});--cbg:var(--${x.warna}-bg);"
            onclick="sbfSkillSelect(${x.n})" onmouseenter="sbfSkillSelect(${x.n})">
      <span class="sbf-no">${x.n}</span>
      <span><div class="sbf-rt">${x.judul}</div><div class="sbf-rs">${x.sub}</div></span>
      ${x.fondasi ? '<span class="sbf-foot">FONDASI</span>' : ''}
    </button>`).join('');
  sbfSkillSelect(1);
}

export const sbfMetodeData = [
  { ic: '🌍', warna: 'cyan', judul: 'Systems Thinking', teks: 'Melihat dunia secara makro dan menyeluruh (helicopter view). Fokus pada hubungan sebab-akibat yang melingkar (feedback loops), bukan linier sepotong-sepotong.' },
  { ic: '🎨', warna: 'amber', judul: 'Design Thinking', teks: 'Pendekatan human-centered untuk menciptakan inovasi produk/layanan. Non-linear & iteratif: Empathize → Define → Ideate → Prototype → Test.' },
  { ic: '🔍', warna: 'red', judul: 'Critical Thinking', teks: 'Mengevaluasi, menyaring, dan menguji kebenaran informasi secara objektif. Skeptis logis, mencari bukti kuat, mendeteksi bias dan kesalahan logika (logical fallacies).' },
  { ic: '🧩', warna: 'blue', judul: 'Analytical Thinking', teks: 'Memecah masalah besar menjadi bagian kecil yang lebih sederhana. Pola vertikal/linear, fokus pada data kuantitatif, klasifikasi, dan pencarian pola.' },
  { ic: '💻', warna: 'green', judul: 'Computational Thinking', teks: 'Mengadopsi cara kerja ilmuwan komputer — 4 pilar: Decomposition, Pattern Recognition, Abstraction, Algorithm Design.' },
  { ic: '💡', warna: 'cyan', judul: 'Lateral Thinking', teks: 'Teknik Edward de Bono — mengacak pola berpikir kaku secara sengaja untuk memicu ide radikal non-konvensional (berpikir "di luar kotak").' }
];

export const sbfSyaratData = [
  { ic: '🧭', warna: 'cyan', judul: 'Kesadaran Celah Pengetahuan', teks: '(Intellectual Humility) Menyadari dengan jujur batas kemampuan diri sendiri — tahu persis apa yang sudah dikuasai dan area mana yang belum dipahami.' },
  { ic: '⏱️', warna: 'blue', judul: 'Pemantauan Proses Belajar', teks: '(Process Monitoring) Secara sadar mengatur kecepatan (pacing) berpikir — tahu kapan harus melambat saat membaca data rumit dan mendeteksi titik bingung untuk mengevaluasi ulang arah berpikirnya.' },
  { ic: '🔄', warna: 'amber', judul: 'Koreksi Mandiri secara Aktif', teks: '(Self-Correction) Memvalidasi keputusan dan argumen sendiri menggunakan Sistem 2 sebelum dikeluarkan — memotong asumsi/bias Sistem 1 begitu mendeteksi kesalahan logika.' },
  { ic: '📝', warna: 'green', judul: 'Pertanggungjawaban Strategi', teks: '(Strategic Justification) Mampu menjelaskan alasan, rute berpikir, kelebihan, kekurangan, serta alternatif metode yang sempat dibuang saat memilih solusi tertentu.' }
];

export const sbfBloomData = [
  { ic: '📥', warna: 'cyan', judul: 'C1–C2 · Mengingat & Memahami', teks: 'Mengambil informasi dari memori dan menangkap maknanya.' },
  { ic: '⚙️', warna: 'blue', judul: 'C3 · Menerapkan', teks: 'Menggunakan rumus/prosedur pada situasi baru.' },
  { ic: '🔬', warna: 'green', judul: 'C4 · Menganalisis', teks: 'Memecah informasi dan melihat hubungannya — akar dari Berpikir Analitis & Komputasional.' },
  { ic: '⚖️', warna: 'amber', judul: 'C5 · Mengevaluasi', teks: 'Menilai berdasarkan standar/kriteria — Berpikir Kritis dominan di sini.' },
  { ic: '✨', warna: 'red', judul: 'C6 · Menciptakan', teks: 'Menyatukan elemen menjadi sesuatu baru — Design Thinking & Lateral Thinking bermuara di sini.' }
];

export const sbfMarzanoData = [
  { ic: '🧮', warna: 'cyan', judul: 'Sistem Kognitif', teks: 'Memproses data: Pengambilan Kembali → Pemahaman → Analisis → Pemanfaatan Pengetahuan.' },
  { ic: '🪞', warna: 'amber', judul: 'Sistem Metakognitif', teks: 'Memantau, mengevaluasi, dan mengoreksi (self-correction) proses berpikir diri sendiri secara sadar — tanda utama pendalaman berpikir.' },
  { ic: '💗', warna: 'green', judul: 'Sistem Diri', teks: 'Motivasi, emosi, dan keyakinan akan pentingnya mempelajari sesuatu.' }
];

export const sbfSoloData = [
  { ic: '❌', warna: 'red', judul: 'Pre-structural', teks: 'Jawaban tidak relevan/salah, hubungan sebab-akibat nol.' },
  { ic: '1️⃣', warna: 'amber', judul: 'Uni-structural', teks: 'Hanya fokus pada satu variabel/sebab linier yang paling jelas terlihat.' },
  { ic: '📋', warna: 'cyan', judul: 'Multi-structural', teks: 'Menyebutkan banyak faktor, tetapi masih terpisah-pisah seperti daftar hafalan.' },
  { ic: '🔗', warna: 'blue', judul: 'Relational', teks: 'Menghubungkan semua faktor menjadi satu kesatuan argumen sebab-akibat yang utuh.' },
  { ic: '🚀', warna: 'green', judul: 'Extended Abstract', teks: 'Mengambil prinsip sebab-akibat, lalu membuat generalisasi, prediksi, atau menerapkannya pada situasi baru.' }
];

export function renderSistemBerfikir(){
  const kahnemanEl = document.getElementById('sbfKahnemanGrid');
  if(kahnemanEl) kahnemanEl.innerHTML = sbfKahnemanData.map(mendalamCardHtml).join('');
  const metodeEl = document.getElementById('sbfMetodeGrid');
  if(metodeEl) metodeEl.innerHTML = sbfMetodeData.map(mendalamCardHtml).join('');
  const syaratEl = document.getElementById('sbfSyaratGrid');
  if(syaratEl) syaratEl.innerHTML = sbfSyaratData.map(mendalamCardHtml).join('');
  const bloomEl = document.getElementById('sbfBloomGrid');
  if(bloomEl) bloomEl.innerHTML = sbfBloomData.map(mendalamCardHtml).join('');
  const marzanoEl = document.getElementById('sbfMarzanoGrid');
  if(marzanoEl) marzanoEl.innerHTML = sbfMarzanoData.map(mendalamCardHtml).join('');
  renderSbfSkill();
  const soloEl = document.getElementById('sbfSoloGrid');
  if(soloEl) soloEl.innerHTML = sbfSoloData.map(mendalamCardHtml).join('');
}

export function resetLinkForm(){
  appState.linkEditId = null;
  document.getElementById('linkFormTitle').textContent = 'Tambah Link';
  document.getElementById('linkJudul').value = '';
  document.getElementById('linkUrl').value = '';
}

export function toggleLinkForm(){
  const el = document.getElementById('linkFormWrap');
  if(!el) return;
  const show = el.style.display === 'none';
  if(show) resetLinkForm();
  el.style.display = show ? 'block' : 'none';
}

export function editLinkEntry(id){
  const item = appState.linkList.find(x => x.id === id);
  if(!item) return;
  appState.linkEditId = id;
  document.getElementById('linkFormTitle').textContent = 'Edit Link';
  document.getElementById('linkJudul').value = item.judul || '';
  document.getElementById('linkUrl').value = item.url || '';
  document.getElementById('linkFormWrap').style.display = 'block';
  document.getElementById('linkFormWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export async function saveLinkEntry(){
  const judul = document.getElementById('linkJudul').value.trim();
  const url = document.getElementById('linkUrl').value.trim();

  if(!judul || !url){
    alert('Judul dan URL wajib diisi.');
    return;
  }

  const payload = { judul, url };

  if(appState.linkEditId){
    const { error } = await sb.from('links').update(payload).eq('id', appState.linkEditId);
    if(error){ console.error('Gagal update Link:', error); alert('Gagal menyimpan perubahan.'); return; }
  } else {
    const { error } = await sb.from('links').insert({ ...payload, created_at: new Date().toISOString() });
    if(error){ console.error('Gagal simpan Link:', error); alert('Gagal menyimpan data.'); return; }
  }

  await loadLinkFromSupabase();
  renderLinkList();
  const msg = document.getElementById('linkSavedMsg');
  if(msg){ msg.style.display = 'inline'; setTimeout(() => { msg.style.display = 'none'; }, 2000); }
  document.getElementById('linkFormWrap').style.display = 'none';
}

export async function deleteLinkEntry(id){
  if(!confirm('Hapus link ini?')) return;
  const { error } = await sb.from('links').delete().eq('id', id);
  if(error){ console.error('Gagal hapus Link:', error); alert('Gagal menghapus data.'); return; }
  await loadLinkFromSupabase();
  renderLinkList();
}

export function renderLinkList(){
  const wrap = document.getElementById('linkListWrap');
  const count = document.getElementById('linkCount');
  if(count) count.textContent = `${appState.linkList.length} data`;
  if(!wrap) return;
  if(!appState.linkList.length){
    wrap.innerHTML = `<div style="padding:24px 0;text-align:center;color:var(--ink-faint);font-size:13px;">Belum ada link.</div>`;
    return;
  }
  wrap.innerHTML = appState.linkList.map(item => `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border:1px solid var(--line);border-radius:10px;margin-bottom:10px;background:var(--panel);">
      <div style="min-width:0;">
        <div style="font-weight:700;font-size:13px;color:var(--ink);">${item.judul || '-'}</div>
        <a href="${item.url}" target="_blank" rel="noopener" style="font-size:12px;color:var(--blue);text-decoration:none;word-break:break-all;">${item.url}</a>
      </div>
      <div style="display:flex;gap:6px;flex-shrink:0;">
        <button type="button" class="btn" style="padding:0 10px;height:28px;font-size:11.5px;" onclick="editLinkEntry(${item.id})">✏️ Edit</button>
        <button type="button" class="btn" style="padding:0 10px;height:28px;font-size:11.5px;color:#A63A2C;" onclick="deleteLinkEntry(${item.id})">🗑️ Hapus</button>
      </div>
    </div>
  `).join('');
}

// Konstanta modul juga ditempelkan ke window (agar bisa diperiksa lewat console, sama seperti skrip asli).
Object.assign(window, {
  mendalamDimensiData, mendalamPrinsipData, mendalamPengalamanData, mendalamKerangkaData,
  konsepPrinsipData, konsepFungsiData, konsepTujuanData, konsepJenisTujuanData,
  konsepJenisSasaranData, sbfKahnemanData, sbfSkillData, sbfMetodeData, sbfSyaratData,
  sbfBloomData, sbfMarzanoData, sbfSoloData
});
